-- AdsPeek CRM, part 4: emails, client login codes, extra work, reminders and the nightly sheet copy
create table crm.login_codes (id uuid primary key default gen_random_uuid(), email text not null, code_hash text not null, tries int not null default 0, used_at timestamptz, created_at timestamptz not null default now());
create index on crm.login_codes (email, created_at desc);
alter table crm.login_codes enable row level security;
create table crm.templates (key text primary key, kind text not null, name text not null, subject text not null, body text not null, sort int not null default 0);
alter table crm.templates enable row level security;
create policy see on crm.templates for select to crm_app using ((select crm.me()) is not null);
create policy change on crm.templates for update to crm_app using ((select crm.has_role('super_admin'))) with check ((select crm.has_role('super_admin')));
grant select, update (name,subject,body) on crm.templates to crm_app;
insert into crm.templates values
 ('first','Outreach','First email','A better online store for [company]','Hello [name],

I looked at [company] online. We are AdsPeek, a Shopify and ads team in Gurugram, India. We build stores that are fast and easy to buy from.

Can I send you two ideas for your store? A short yes is enough.

If this is not for you, reply "no" and I will not write again.

AdsPeek',1),
 ('follow','Outreach','Follow up','About my last email to [company]','Hello [name],

I wrote to you a few days ago about the [company] store. Is this something you want to look at this month, or later?

If this is not for you, reply "no" and I will not write again.

AdsPeek',2),
 ('quote','Quote','Quote','Your quote from AdsPeek','Hello [name],

Your quote is ready. You can read it and accept it here:
[link]

It is valid until [date]. Reply to this email if you want to change something.

AdsPeek',3),
 ('invoice','Invoice','Invoice','Invoice [number] from AdsPeek','Hello [name],

Thank you, we received [amount] on [date]. Your invoice [number] is in your client page:
[link]

AdsPeek',4),
 ('due','Reminder','Payment is coming','Payment for [work], due on [date]','Hello [name],

[amount] for [work] is due on [date]. If you already paid, open your client page and press "I have paid":
[link]

AdsPeek',5),
 ('late','Reminder','Payment is late','Payment for [work] was due on [date]','Hello [name],

[amount] for [work] was due on [date]. Work waits until this payment is in. If you already paid, tell us here:
[link]

AdsPeek',6),
 ('friday','Friday update','Friday update','Your store this week','Hello [name],

[note]

You can see everything here:
[link]

AdsPeek',7);
insert into crm.settings values ('sales_goal_month','150000'),('research_goal_day','15'),('company_email','"work@adspeek.in"'),('test_email','null'),('site_url','"https://www.adspeek.in"'),('client_path','"/portal/client/"'),('reminders_on','false'),('friday_on','false') on conflict do nothing;
create function crm.setting_text(k text) returns text language sql stable security definer set search_path=crm,pg_temp as $$ select nullif(value#>>'{}','') from settings where key=k $$;
create function crm.rupees(n numeric) returns text language sql immutable set search_path=pg_catalog as $$ select '₹'||case when length(trunc(n)::text)<=3 then trunc(n)::text else regexp_replace(left(trunc(n)::text,-3),'(\d)(?=(\d\d)+$)','\1,','g')||','||right(trunc(n)::text,3) end $$;
create function crm.fill(t text, v jsonb) returns text language plpgsql immutable set search_path=pg_catalog as $$ declare k text; x text; begin for k,x in select * from jsonb_each_text(v) loop t:=replace(t,'['||k||']',coalesce(x,'')); end loop; return t; end $$;
create function crm.nice_date(d date) returns text language sql immutable set search_path=pg_catalog as $$ select to_char(d,'FMDD FMMonth YYYY') $$;

-- one small number that grows with every change. Pages ask for it every 15 seconds and reload only when it is new.
create function crm.pulse() returns bigint language sql stable security definer set search_path=crm,pg_temp as $$ select case when crm.me() is null then 0 else coalesce(max(id),0) end from history $$;

-- client login: a 6-number code by email, 10 minutes, 5 tries, 3 codes in 15 minutes. The answer never tells if the email exists.
create function crm.client_code(p_email text, p_code text, p_hash text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare e text:=lower(trim(p_email)); begin
  perform pg_advisory_xact_lock(hashtext('code:'||e));
  if (select count(*) from login_codes where email=e and created_at>now()-interval '15 minutes')>=3 then return; end if;
  if not exists(select 1 from client_users u join clients c on c.id=u.client_id and c.deleted_at is null where lower(u.email)=e and u.status='Active' and u.deleted_at is null) then return; end if;
  insert into login_codes(email,code_hash) values (e,p_hash);
  perform crm.queue_email('Login code',e,'Your AdsPeek sign-in code','Your code is '||p_code||'. It works for 10 minutes. If you did not ask for it, ignore this email.',null,null,null,0); end $$;
create function crm.client_code_check(p_email text, p_hash text) returns boolean language plpgsql security definer set search_path=crm,pg_temp as $$ declare c login_codes; begin
  select * into c from login_codes where email=lower(trim(p_email)) and used_at is null and created_at>now()-interval '10 minutes' order by created_at desc limit 1 for update;
  if c.id is null or c.tries>=5 then return false; end if;
  if c.code_hash<>p_hash then update login_codes set tries=tries+1 where id=c.id; return false; end if;
  update login_codes set used_at=now() where id=c.id; return true; end $$;

-- email to many people. People without email and "do not contact" people are left out and counted.
create function crm.send_outreach(p_req uuid, p_people uuid[], p_subject text, p_body text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; p people; v jsonb; n int:=0; ne int:=0; dn int:=0; begin
  if not (crm.has_role('sales') or crm.has_role('super_admin')) then raise exception 'NOT_ALLOWED: your role cannot send emails' using errcode='42501'; end if;
  r:=crm.replay(p_req,'send_outreach'); if r is not null then return r; end if;
  if coalesce(array_length(p_people,1),0) not between 1 and 200 then raise exception 'TOO_MANY: choose 1 to 200 people'; end if;
  if nullif(trim(p_subject),'') is null or nullif(trim(p_body),'') is null then raise exception 'EMPTY: write a subject and a message'; end if;
  for p in select * from people where id=any(p_people) and deleted_at is null order by created_at loop
    if not (crm.scope('leads','edit')='all' or p.owner_id=crm.me() or p.created_by=crm.me()) then raise exception 'NOT_ALLOWED: % belongs to someone else',p.name using errcode='42501'; end if;
    if p.do_not_contact then dn:=dn+1; continue; end if; if p.email is null then ne:=ne+1; continue; end if;
    v:=jsonb_build_object('name',split_part(p.name,' ',1),'company',coalesce((select name from companies where id=p.company_id),'your store'));
    perform crm.queue_email('Outreach',p.email,crm.fill(p_subject,v),crm.fill(p_body,v),'out:'||p_req||':'||p.id,null,p.id,7);
    insert into activities(person_id,kind,body,created_by) values (p.id,'Email',crm.fill(p_subject,v),crm.me());
    update people set last_contacted_on=crm.today(), stage=case when stage in ('New','Ready') then 'Contacted' else stage end where id=p.id; n:=n+1; end loop;
  return crm.done(p_req,jsonb_build_object('queued',n,'no_email',ne,'do_not_contact',dn)); end $$;
create function crm.emails_today() returns jsonb language sql stable security definer set search_path=crm,pg_temp as $$ select case when crm.me() is null then null else jsonb_build_object('sent',count(*) filter (where status='Sent' and sent_at>=(crm.today()::timestamp at time zone 'Asia/Kolkata')),'waiting',count(*) filter (where status in ('Waiting','Sending')),'failed',count(*) filter (where status='Failed' and created_at>now()-interval '7 days'),'limit',crm.setting_num('emails_per_day')) end from outbox $$;

-- sending a quote without a subject only makes the private link, no email
create or replace function crm.send_quote(p_req uuid, p_id uuid, p_seen int, p_link_hash text, p_subject text, p_body text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; q quotes; mail text; begin
  perform crm.need('quotes','edit'); r:=crm.replay(p_req,'send_quote'); if r is not null then return r; end if;
  select * into q from quotes where id=p_id and deleted_at is null for update;
  if q.id is null or not (crm.scope('quotes','edit')='all' or q.owner_id=crm.me() or q.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this is not your quote' using errcode='42501'; end if;
  perform crm.check_version(q.version,p_seen);
  if q.status='Needs approval' then raise exception 'NEEDS_APPROVAL: the discount must be approved first'; end if;
  if q.status not in ('Draft','Sent','Seen') then raise exception 'LOCKED: this quote is %',lower(q.status); end if;
  if length(coalesce(p_link_hash,''))<32 then raise exception 'LINK: the private link is missing'; end if;
  select coalesce(p.email,c.email) into mail from (select 1) z left join people p on p.id=q.person_id left join clients c on c.id=q.client_id;
  if mail is null and p_subject is not null then raise exception 'NO_EMAIL: add an email first'; end if;
  update quotes set status='Sent', sent_at=now(), valid_until=crm.today()+crm.setting_num('quote_valid_days')::int, link_hash=p_link_hash where id=q.id;
  update people set stage='Quote sent', last_contacted_on=crm.today() where id=q.person_id and stage not in ('Won','Quote sent');
  if p_subject is not null then perform crm.queue_email('Quote',mail,p_subject,p_body,'quote:'||p_req,q.client_id,q.person_id,1); end if;
  return crm.done(p_req,jsonb_build_object('valid_until',crm.today()+crm.setting_num('quote_valid_days')::int)); end $$;

-- quotes: the client asks for a change on the private link; the team marks a quote as lost
create function crm.quote_change(p_hash text, p_text text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare q quotes; begin
  select * into q from quotes where link_hash=p_hash and deleted_at is null for update; if q.id is null or q.status not in ('Sent','Seen') then raise exception 'CLOSED: this quote is not open any more'; end if;
  if nullif(trim(p_text),'') is null then raise exception 'EMPTY: write what to change'; end if;
  perform set_config('crm.client_name',coalesce((select name from people where id=q.person_id),'Client'),true);
  update quotes set status='Wants a change', notes=concat_ws(E'\n',notes,'Client: '||left(trim(p_text),1000)) where id=q.id; end $$;
create function crm.quote_lost(p_req uuid, p_id uuid, p_reason text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; q quotes; begin
  perform crm.need('quotes','edit'); r:=crm.replay(p_req,'quote_lost'); if r is not null then return r; end if;
  if nullif(trim(p_reason),'') is null then raise exception 'REASON: write why'; end if;
  select * into q from quotes where id=p_id and deleted_at is null for update;
  if q.id is null or not (crm.scope('quotes','edit')='all' or q.owner_id=crm.me() or q.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this is not your quote' using errcode='42501'; end if;
  if q.status in ('Accepted','Replaced') then raise exception 'LOCKED: this quote is already %',lower(q.status); end if;
  update quotes set status='Lost', notes=concat_ws(E'\n',notes,'Lost: '||trim(p_reason)) where id=q.id; return crm.done(p_req,'{"ok":true}'); end $$;

-- invoices, extra work, monthly work, projects made by hand, messages to the client
create function crm.client_link() returns text language sql stable security definer set search_path=crm,pg_temp as $$ select crm.setting_text('site_url')||crm.setting_text('client_path') $$;
create function crm.send_invoice(p_req uuid, p_receipt uuid) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; no_ text; rc receipts; c clients; t templates; v jsonb; begin
  perform crm.need_money(); r:=crm.replay(p_req,'send_invoice'); if r is not null then return r; end if;
  no_:=crm.make_invoice(p_receipt,null); select * into rc from receipts where id=p_receipt; select * into c from clients where id=rc.client_id; select * into t from templates where key='invoice';
  if c.email is null then raise exception 'NO_EMAIL: add an email to this client first'; end if;
  v:=jsonb_build_object('name',split_part(c.person,' ',1),'amount',crm.rupees(rc.amount),'date',crm.nice_date(rc.received_on),'number',no_,'link',crm.client_link());
  perform crm.queue_email('Invoice',c.email,crm.fill(t.subject,v),crm.fill(t.body,v),'invoice:'||no_,c.id,null,2);
  update invoices set status='Sent', sent_at=coalesce(sent_at,now()) where receipt_id=p_receipt and status='Made'; return crm.done(p_req,jsonb_build_object('number',no_)); end $$;
create function crm.price_ask(p_req uuid, p_ask uuid, p_price numeric, p_reply text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'price_ask'); if r is not null then return r; end if;
  if p_price is null or p_price<0 or p_price<>round(p_price) then raise exception 'AMOUNT: write the price in whole rupees'; end if;
  update client_asks set price=nullif(p_price,0), status=case when p_price=0 then 'Included' else 'Price sent' end, reply=nullif(trim(p_reply),'') where id=p_ask and status in ('New','Price sent') and deleted_at is null; if not found then raise exception 'CLOSED: this ask is already decided'; end if;
  return crm.done(p_req,'{"ok":true}'); end $$;
create function crm.portal_ask_answer(p_ask uuid, p_ok boolean) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare u client_users:=crm.portal_user(); a client_asks; begin
  select k.* into a from client_asks k join projects p on p.id=k.project_id where k.id=p_ask and p.client_id=u.client_id and k.deleted_at is null for update of k; if a.id is null then raise exception 'NOT_ALLOWED: this is not yours' using errcode='42501'; end if;
  if a.status in ('Agreed','Refused') then return jsonb_build_object('status',a.status,'again',true); end if;
  if a.status<>'Price sent' then raise exception 'WAIT: we have not sent a price yet'; end if;
  if not u.main_approver then raise exception 'NOT_ALLOWED: only the main contact can decide' using errcode='42501'; end if;
  update client_asks set status=case when p_ok then 'Agreed' else 'Refused' end where id=a.id;
  if p_ok then insert into dues(client_id,project_id,name,amount,due_on) values (u.client_id,a.project_id,'Extra: '||left(a.body,60),a.price,crm.today()); end if;
  return jsonb_build_object('status',case when p_ok then 'Agreed' else 'Refused' end); end $$;
create function crm.set_plan(p_req uuid, p_plan uuid, p_lead uuid, p_stop boolean) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'set_plan'); if r is not null then return r; end if;
  update monthly_plans set lead_id=coalesce(p_lead,lead_id), stops_after=case when p_stop then (date_trunc('month',crm.today())+interval '1 month -1 day')::date when p_stop is false then null else stops_after end where id=p_plan; if not found then raise exception 'GONE: this plan is not there'; end if;
  return crm.done(p_req,'{"ok":true}'); end $$;
create function crm.add_project(p_req uuid, p_client uuid, p_name text, p_lead uuid, p_launch date) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; v uuid; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'add_project'); if r is not null then return r; end if;
  if nullif(trim(p_name),'') is null then raise exception 'EMPTY: write the work'; end if;
  insert into projects(client_id,name,lead_id,launch_on,first_launch_on,started_on,design_limit) values (p_client,trim(p_name),p_lead,p_launch,p_launch,crm.today(),crm.setting_num('design_rounds')::int) returning id into v; return crm.done(p_req,jsonb_build_object('id',v)); end $$;
create function crm.message_client(p_req uuid, p_project uuid, p_subject text, p_body text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; c clients; begin
  r:=crm.replay(p_req,'message_client'); if r is not null then return r; end if;
  select x.* into c from clients x join projects p on p.client_id=x.id where p.id=p_project and p.deleted_at is null;
  if c.id is null or not (crm.has_role('super_admin') or (crm.has_role('project_lead') and crm.my_project(p_project,'edit'))) then raise exception 'NOT_ALLOWED: this is not your project' using errcode='42501'; end if;
  if c.email is null then raise exception 'NO_EMAIL: add an email to this client first'; end if; if nullif(trim(p_body),'') is null or nullif(trim(p_subject),'') is null then raise exception 'EMPTY: write a subject and a message'; end if;
  perform crm.queue_email('Client message',c.email,trim(p_subject),trim(p_body),'msg:'||p_req,c.id,null,2); insert into activities(client_id,kind,body,created_by) values (c.id,'Email',trim(p_subject),crm.me()); return crm.done(p_req,'{"ok":true}'); end $$;

-- the team hears about it by email when a client does something
create function crm.tell_team() returns trigger language plpgsql security definer set search_path=crm,pg_temp as $$ declare who_ uuid; s text; k text; e text; begin
  if tg_table_name='quotes' then who_:=new.owner_id;
    if new.status='Accepted' and old.status<>'Accepted' then s:='Quote accepted: '||new.title||', '||new.number; elsif new.status='Wants a change' and old.status<>'Wants a change' then s:='Client wants a change: '||new.title||', '||new.number; elsif new.status='Seen' and old.status='Sent' then s:='Quote opened: '||new.title||', '||new.number; elsif new.status='Needs approval' and old.status<>'Needs approval' then who_:=null; s:='Discount needs your yes: '||new.title; end if;
  elsif tg_table_name='designs' then select lead_id into who_ from projects where id=new.project_id; if new.status<>old.status and new.status<>'Waiting' then s:='Client answered the design "'||new.name||'": '||new.status; end if;
  elsif tg_table_name='dues' then if new.client_says_paid_at is not null and old.client_says_paid_at is null then s:='Client says paid: '||new.name||'. Check the bank'; end if;
  elsif tg_table_name='client_asks' then select lead_id into who_ from projects where id=new.project_id; if tg_op='INSERT' then s:='New ask from a client: '||left(new.body,80); elsif new.status in ('Agreed','Refused') and new.status<>old.status then s:='Client '||lower(new.status)||' the price: '||left(new.body,60); end if; end if;
  if s is null then return null; end if; k:=tg_table_name||':'||new.id||':'||new.version;
  for e in select distinct m.email from members m join member_roles r on r.member_id=m.id where m.status='Active' and (m.id=who_ or r.role='super_admin' or (tg_table_name='dues' and r.role='accounts')) loop perform crm.queue_email('Team',e,s,s||E'\n\nOpen the CRM: '||crm.setting_text('site_url')||'/portal/',k||':'||e,null,null,4); end loop; return null; end $$;
create trigger tell_team after update on crm.quotes for each row execute function crm.tell_team();
create trigger tell_team after update on crm.designs for each row execute function crm.tell_team();
create trigger tell_team after update on crm.dues for each row execute function crm.tell_team();
create trigger tell_team after insert or update on crm.client_asks for each row execute function crm.tell_team();

-- timers: reminders each morning, client update on Friday. Both are off until the owner turns them on.
create function crm.timers() returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare d record; t templates; v jsonb; n int:=0; f int:=0; base jsonb; begin
  if crm.me() is not null then raise exception 'NOT_ALLOWED: only the timer does this' using errcode='42501'; end if; base:=crm.daily();
  if crm.setting_text('reminders_on')='true' then
    for d in select x.*, c.email mail, c.person from dues x join clients c on c.id=x.client_id and c.deleted_at is null and c.status='Active' where x.cancelled_at is null and x.paid<x.amount and x.client_says_paid_at is null and c.email is not null and x.due_on-crm.today() in (3,0,-3,-7) loop
      select * into t from templates where key=case when d.due_on<crm.today() then 'late' else 'due' end; v:=jsonb_build_object('name',split_part(d.person,' ',1),'amount',crm.rupees(d.amount-d.paid),'work',d.name,'date',crm.nice_date(d.due_on),'link',crm.client_link());
      perform crm.queue_email('Reminder',d.mail,crm.fill(t.subject,v),crm.fill(t.body,v),'remind:'||d.id||':'||crm.today(),d.client_id,null,3); n:=n+1; end loop; end if;
  if crm.setting_text('friday_on')='true' and extract(isodow from crm.today())=5 then select * into t from templates where key='friday';
    for d in select p.*, c.email mail, c.person from projects p join clients c on c.id=p.client_id where p.deleted_at is null and p.stage not in ('Closed','Cancelled') and not p.paused and nullif(trim(p.friday_note),'') is not null and c.email is not null loop
      v:=jsonb_build_object('name',split_part(d.person,' ',1),'note',d.friday_note,'link',crm.client_link());
      perform crm.queue_email('Friday update',d.mail,crm.fill(t.subject,v),crm.fill(t.body,v),'friday:'||d.id||':'||crm.today(),d.client_id,null,3); f:=f+1; end loop; end if;
  delete from login_codes where created_at<now()-interval '1 day'; return base||jsonb_build_object('reminders',n,'friday',f); end $$;

-- Test mode: every email goes to the test address, never to a client. No test address means nothing is sent.
create or replace function crm.take_emails(p_n int) returns setof crm.outbox language plpgsql security definer set search_path=crm,pg_temp as $$ declare room int; live boolean:=crm.setting_text('mode')='Live'; tst text:=crm.setting_text('test_email'); o outbox; begin
  if crm.me() is not null then raise exception 'NOT_ALLOWED: only the sender does this' using errcode='42501'; end if; perform pg_advisory_xact_lock(7201);
  update outbox set status=case when tries<3 then 'Waiting' else 'Failed' end where status='Sending' and send_after<now()-interval '15 minutes';
  update outbox x set status='Stopped', last_error='Do not contact' from people p where x.status='Waiting' and x.kind='Outreach' and p.id=x.person_id and p.do_not_contact;
  update outbox set status='Stopped', last_error='Too old' where status='Waiting' and kind='Login code' and created_at<now()-interval '10 minutes';
  if not live and tst is null then return; end if;
  select crm.setting_num('emails_per_day')-count(*) into room from outbox where status in ('Sent','Sending') and coalesce(sent_at,send_after)>=(crm.today()::timestamp at time zone 'Asia/Kolkata');
  for o in update outbox set status='Sending', tries=tries+1, send_after=now() where id in (select id from outbox where status='Waiting' and send_after<=now() order by priority,created_at limit greatest(0,least(p_n,room)) for update skip locked) returning * loop
    if not live then o.subject:='[TEST for '||o.to_email||'] '||o.subject; o.to_email:=tst; end if; return next o; end loop; end $$;
create or replace function crm.email_result(p_id uuid, p_ok boolean, p_error text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ begin
  if crm.me() is not null then raise exception 'NOT_ALLOWED: only the sender does this' using errcode='42501'; end if;
  update outbox set status=case when p_ok then 'Sent' when tries>=3 then 'Failed' else 'Waiting' end, sent_at=case when p_ok then now() end, last_error=left(p_error,300), send_after=case when p_ok then send_after else now()+interval '10 minutes'*tries end, body=case when p_ok and kind='Login code' then 'Removed' else body end where id=p_id and status='Sending'; end $$;

-- nightly copy to Google Sheets: only these lists, only for the timer
create function crm.sheet_copy(p_tab text) returns setof jsonb language plpgsql stable security definer set search_path=crm,pg_temp as $$ begin
  if crm.me() is not null then raise exception 'NOT_ALLOWED: only the timer does this' using errcode='42501'; end if;
  if p_tab='People' then return query select jsonb_build_object('Name',p.name,'Job',p.job,'Company',c.name,'Email',p.email,'Phone',p.phone,'Stage',p.stage,'Source',p.source,'Looked after by',m.name,'Next step',p.next_step,'Next date',p.next_on,'Added on',(p.created_at at time zone 'Asia/Kolkata')::date) from people p left join companies c on c.id=p.company_id left join members m on m.id=p.owner_id where p.deleted_at is null order by p.created_at;
  elsif p_tab='Companies' then return query select jsonb_build_object('Company',c.name,'Website',c.website,'Industry',c.industry,'City',c.city,'Country',c.country,'Size',c.size,'Source',c.source) from companies c where c.deleted_at is null order by c.created_at;
  elsif p_tab='Quotes' then return query select jsonb_build_object('Quote',q.number,'Version',q.revision,'For',q.title,'Person',p.name,'Status',q.status,'Total',q.total,'Each month',q.monthly,'Discount %',q.discount_pct,'Sent on',(q.sent_at at time zone 'Asia/Kolkata')::date,'Accepted on',(q.accepted_at at time zone 'Asia/Kolkata')::date) from quotes q left join people p on p.id=q.person_id where q.deleted_at is null order by q.created_at;
  elsif p_tab='Clients' then return query select jsonb_build_object('Client ID',c.code,'Business',c.business,'Person',c.person,'Email',c.email,'Phone',c.phone,'City',c.city,'GST number',c.gstin,'Status',c.status,'Since',c.since) from clients c where c.deleted_at is null order by c.created_at;
  elsif p_tab='Projects' then return query select jsonb_build_object('Client',c.business,'Work',p.name,'Stage',p.stage,'Waiting for',p.waiting_for,'Paused',p.paused,'Launch',p.launch_on,'Looked after by',m.name) from projects p join clients c on c.id=p.client_id left join members m on m.id=p.lead_id where p.deleted_at is null order by p.created_at;
  elsif p_tab='To collect' then return query select jsonb_build_object('Client',c.business,'For',d.name,'Amount',d.amount,'Paid',d.paid,'Left',d.amount-d.paid,'Due on',d.due_on,'Cancelled',d.cancelled_at is not null) from dues d join clients c on c.id=d.client_id order by d.created_at;
  elsif p_tab='Received' then return query select jsonb_build_object('Client',c.business,'Amount',r.amount,'Kept as advance',r.advance,'Received on',r.received_on,'How',r.method,'Reference',r.reference,'Invoice',i.number,'Cancelled',r.cancelled_at is not null) from receipts r join clients c on c.id=r.client_id left join invoices i on i.receipt_id=r.id and i.status<>'Cancelled' order by r.received_on;
  elsif p_tab='Expenses' then return query select jsonb_build_object('Paid on',e.spent_on,'For',e.category,'Details',e.details,'Amount',e.amount,'How',e.method) from expenses e where e.deleted_at is null order by e.spent_on;
  else raise exception 'GONE: no such list'; end if; end $$;
-- a due with a discount wait or a mistake: only the super admin may stop it
create function crm.cancel_due(p_req uuid, p_due uuid, p_reason text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'cancel_due'); if r is not null then return r; end if; if nullif(trim(p_reason),'') is null then raise exception 'REASON: write why'; end if;
  update dues set cancelled_at=now(), cancel_reason=trim(p_reason) where id=p_due and paid=0 and cancelled_at is null; if not found then raise exception 'NEVER: money is already received for this, or it is cancelled'; end if; return crm.done(p_req,'{"ok":true}'); end $$;

do $$ declare f record; begin for f in select oid::regprocedure s, proname from pg_proc where pronamespace='crm'::regnamespace and proname in ('setting_text','rupees','fill','nice_date','pulse','client_code','client_code_check','send_outreach','emails_today','quote_change','quote_lost','client_link','send_invoice','price_ask','portal_ask_answer','set_plan','add_project','message_client','tell_team','timers','take_emails','email_result','sheet_copy','cancel_due') loop
  execute format('revoke execute on function %s from public',f.s); if f.proname<>'tell_team' then execute format('grant execute on function %s to crm_app',f.s); end if; end loop; end $$;
