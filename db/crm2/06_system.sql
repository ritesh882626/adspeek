-- Part 6: everything works as one system. Services, meetings, message templates, older clients, project links, leads from outside.
create function pg_temp.patch(p_fn text, p_old text, p_new text) returns void language plpgsql as $$ declare d text; o oid; begin
  select oid into strict o from pg_proc where pronamespace='crm'::regnamespace and proname=p_fn; d:=pg_get_functiondef(o);
  if position(p_old in d)=0 then raise exception 'patch: text not found in %: %',p_fn,left(p_old,60); end if; execute replace(d,p_old,p_new); end $$;

-- 1. price list: every item sits in a group inside its service
update crm.price_items set section=case
  when service='Shopify store' then case
    when name ~ '(Launch|Growth|Scale) plan' then 'Ready plans'
    when name ~* 'store design|homepage section|designed page|simple page|revision round|blog|mega menu' then 'Design and pages'
    when name ~* '^products|^collection|filters|related products|recently viewed|quick view|size chart|personalis|wishlist|badges|reviews' then 'Products and browsing'
    when name ~* 'cart|countdown|bundles|discounts|gift card|pre-orders|upsell|loyalty|referral|subscription|back-in-stock|newsletter|free-shipping' then 'Sell more'
    when name ~* 'checkout|cod |shiprocket|order tracking|returns|pincode|pos |gst invoic|zoho|erp|booking' then 'Checkout, shipping and accounts'
    when name ~* 'whatsapp|klaviyo|abandoned|chat|freshdesk|interakt|automations|make ' then 'Messages and support'
    when name ~* 'tracking|clarity|looker|speed|sales channel' then 'Tracking and speed'
    when name ~* 'multi-|b2b' then 'Big store features' else 'Other' end
  when service in ('Meta Ads','Google Ads') and position(' · ' in name)>0 then split_part(name,' · ',2)
  when service='Automations' then case when name ~* 'bundle' then 'Ready bundles' when name ~* 'lead|appointment' then 'Leads and sales' when name ~* 'whatsapp order|checkout|stock' then 'Store' else 'Office work' end
  when service='Website' then case when name ~* '^extra|tracking' then 'Extras' else 'Website type' end
  when service='Web & mobile apps' and position(' · ' in name)>0 then split_part(name,' · ',1)
  else coalesce(section,'Other') end;

-- 2. what each service needs, so a project never starts with the wrong list
create table crm.work_steps (id int generated always as identity primary key, service text not null, kind text not null check (kind in ('Content','Launch','Task')), owner text not null default 'Us' check (owner in ('Us','Client')), name text not null, sort int not null);
alter table crm.work_steps enable row level security; create policy see on crm.work_steps for select to crm_app using ((select crm.me()) is not null); grant select on crm.work_steps to crm_app;
insert into crm.work_steps(service,kind,owner,name,sort) values
 ('Shopify store','Content','Client','Business details, GST number and registered address',1),('Shopify store','Content','Client','Logo, brand colours and photos',2),('Shopify store','Content','Client','Product list with names, prices, stock and photos',3),('Shopify store','Content','Client','Policy answers: returns, delivery, COD',4),
 ('Shopify store','Launch','Client','Payment gateway account made and papers sent',5),('Shopify store','Launch','Us','Store tested on phone and computer',6),('Shopify store','Launch','Us','One real test order paid and refunded',7),('Shopify store','Launch','Us','Domain connected',8),
 ('Shopify store','Task','Us','Design the main pages',1),('Shopify store','Task','Us','Build the store',2),('Shopify store','Task','Us','Add the products',3),
 ('Website','Content','Client','Logo, brand colours and photos',2),('Website','Content','Client','Text for every page',3),('Website','Content','Client','Domain and hosting: invite us to the account',4),
 ('Website','Launch','Us','Website tested on phone and computer',5),('Website','Launch','Us','Contact form sends to the right email',6),('Website','Launch','Us','Domain connected',7),
 ('Website','Task','Us','Design the pages',1),('Website','Task','Us','Build the pages',2),
 ('Web & mobile apps','Content','Client','Feature list read and agreed',1),('Web & mobile apps','Content','Client','Logo, brand colours and photos',2),('Web & mobile apps','Content','Client','Access to the systems it connects to',3),
 ('Web & mobile apps','Launch','Us','Every feature tested with real examples',4),('Web & mobile apps','Launch','Us','Backups and error alerts are on',5),('Web & mobile apps','Launch','Client','App store accounts are ready (mobile apps only)',6),
 ('Web & mobile apps','Task','Us','Design the screens',1),('Web & mobile apps','Task','Us','Build the first version',2),('Web & mobile apps','Task','Us','Test with the client',3),
 ('Meta Ads','Content','Client','Access to the ad account, page and pixel',1),('Meta Ads','Content','Client','Offer, prices and what to promote',2),('Meta Ads','Content','Client','Photos and videos for the ads',3),('Meta Ads','Content','Client','Daily ad budget agreed',4),
 ('Meta Ads','Launch','Us','Pixel and lead tracking tested',5),('Meta Ads','Launch','Client','Ads approved',6),('Meta Ads','Task','Us','Plan the campaign',1),('Meta Ads','Task','Us','Make the ads',2),
 ('Automations','Content','Client','The process written step by step',1),('Automations','Content','Client','Access to the tools it connects',2),('Automations','Launch','Us','Tested with real examples',3),('Automations','Launch','Us','Error alerts are on',4),('Automations','Launch','Us','Team shown how it works',5),('Automations','Task','Us','Build the automation',1);
alter table crm.projects add column service text, add column preview_url text, add column store_ok_at timestamptz, add column store_ok_by text, add column before_cancel text;
grant update (service,preview_url) on crm.projects to crm_app;
update crm.projects p set service=(select string_agg(distinct i.service,', ') from crm.quote_items x join crm.price_items i on i.id=x.price_item_id where x.quote_id=p.quote_id);
create function crm.default_lead() returns uuid language sql stable security definer set search_path=crm,pg_temp as $$ select case when count(*)=1 then (array_agg(m.id))[1] end from member_roles r join members m on m.id=r.member_id and m.status='Active' where r.role='project_lead' $$;
create function crm.start_work(p_project uuid, p_services text[]) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ begin
  update projects set service=coalesce(service,array_to_string(p_services,', ')), lead_id=coalesce(lead_id,crm.default_lead()) where id=p_project;
  insert into checklist(project_id,name,owner,step,sort) select p_project,name,(array_agg(owner))[1],kind,min(sort) from work_steps where service=any(p_services) and kind<>'Task' group by name,kind;
  insert into tasks(project_id,title,before_launch,sort) select p_project,name,true,min(sort) from work_steps where service=any(p_services) and kind='Task' group by name order by min(sort); end $$;
do $$ declare d text; a int; b int; begin select pg_get_functiondef('crm.accept_quote(text,text,text)'::regprocedure) into d; a:=position('    insert into checklist(project_id' in d); b:=position('x(n,o,s,i); end if;' in d); if a=0 or b=0 then raise exception 'patch accept_quote'; end if;
  execute left(d,a-1)||'    perform crm.start_work(pj,coalesce((select array_agg(distinct i.service) from quote_items x join price_items i on i.id=x.price_item_id where x.quote_id=q.id),array[''Shopify store''])); end if;'||substr(d,b+length('x(n,o,s,i); end if;')); end $$;
drop function crm.add_project(uuid,uuid,text,uuid,date);
create function crm.add_project(p_req uuid, p_client uuid, p_name text, p_lead uuid, p_launch date, p_service text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; v uuid; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'add_project'); if r is not null then return r; end if;
  if nullif(trim(p_name),'') is null then raise exception 'EMPTY: write the work'; end if;
  insert into projects(client_id,name,lead_id,launch_on,first_launch_on,started_on,design_limit) values (p_client,trim(p_name),p_lead,p_launch,p_launch,crm.today(),crm.setting_num('design_rounds')::int) returning id into v;
  if p_service is not null then perform crm.start_work(v,array[p_service]); end if;
  update clients set status='Active' where id=p_client and status<>'Active'; return crm.done(p_req,jsonb_build_object('id',v)); end $$;

-- 3. quotes: a sales person can edit a quote that has a special price or an own item from the owner, and keeps that price
select pg_temp.patch('save_quote','st text; begin','st text; was jsonb:=''[]''; w jsonb; begin');
select pg_temp.patch('save_quote','  select * into per from people where id=coalesce','  if q.id is not null then select coalesce(jsonb_agg(to_jsonb(x)),''[]'') into was from quote_items x where x.quote_id=q.id; end if;
  select * into per from people where id=coalesce');
select pg_temp.patch('save_quote','    if pr.id is null and not admin then','    w:=null; if not admin then select x into w from jsonb_array_elements(was) x where x->>''name''=it->>''name'' and x->>''price_item_id'' is not distinct from nullif(it->>''price_item_id'','''') limit 1; end if;
    if pr.id is null and not admin and w is null then');
select pg_temp.patch('save_quote','    if admin then price_:=','    if w is not null then price_:=(w->>''unit_price'')::numeric; bill_:=w->>''billing''; name_:=w->>''name''; end if;
    if admin then price_:=');
select pg_temp.patch('save_quote','bill_:=coalesce(bill_,it->>''billing'',''One-time'')','bill_:=coalesce(it->>''billing'',bill_,''One-time'')');
-- after sending: the end date the team chose, and a date to ask the lead again
create function crm.after_send(p_id uuid, p_until date) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare q quotes; begin
  select * into q from quotes where id=p_id; if q.id is null or not (crm.scope('quotes','edit')='all' or q.owner_id=crm.me() or q.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this is not your quote' using errcode='42501'; end if;
  if p_until is not null then if p_until<crm.today() then raise exception 'DATE: the end date is over'; end if; update quotes set valid_until=p_until where id=q.id and valid_until is distinct from p_until; end if;
  update people set next_on=crm.today()+2, next_step='Ask about quote '||q.number where id=q.person_id and stage not in ('Won','Lost') and (next_on is null or next_on<=crm.today()+1);
  if q.person_id is not null then insert into activities(person_id,kind,body,created_by) values (q.person_id,'Email','Quote '||q.number||' sent, '||crm.rupees(case when q.total>0 then q.total else q.monthly end),crm.me()); end if; end $$;

-- 4. meetings
create table crm.meetings (id uuid primary key default gen_random_uuid(), title text not null check (length(trim(title))>0), starts_at timestamptz not null, minutes int not null default 30 check (minutes between 5 and 600), place text not null default 'Google Meet' check (place in ('Google Meet','Phone','WhatsApp','In person')), link text, person_id uuid references crm.people, client_id uuid references crm.clients, project_id uuid references crm.projects, owner_id uuid references crm.members, agenda text, status text not null default 'Planned' check (status in ('Planned','Done','Missed','Cancelled')), notes text, remind_client boolean not null default true,
  created_at timestamptz not null default now(), created_by uuid references crm.members, updated_at timestamptz not null default now(), updated_by uuid references crm.members, version int not null default 1, deleted_at timestamptz, deleted_by uuid references crm.members, constraint meeting_with check (person_id is not null or client_id is not null));
create index on crm.meetings (starts_at); create index on crm.meetings (person_id); create index on crm.meetings (client_id); create index on crm.meetings (project_id); create index on crm.meetings (owner_id);
create trigger touch before insert or update on crm.meetings for each row execute function crm.touch(); create trigger log_it after insert or update on crm.meetings for each row execute function crm.log_it();
alter table crm.meetings enable row level security;
create policy see on crm.meetings for select to crm_app using ((select crm.has_role('super_admin')) or owner_id=(select crm.me()) or created_by=(select crm.me()) or (project_id is not null and crm.my_project(project_id,'see')) or (client_id is not null and crm.my_client(client_id,'see')));
grant select on crm.meetings to crm_app;
select pg_temp.patch('sees_row','''price_items''','''price_items'',''meetings''');
create function crm.can_meet(p_person uuid, p_client uuid, p_project uuid) returns boolean language sql stable security definer set search_path=crm,pg_temp as $$ select crm.has_role('super_admin') or (p_person is not null and exists(select 1 from people p where p.id=p_person and (crm.scope('leads','edit')='all' or (crm.scope('leads','edit')='own' and (p.owner_id=crm.me() or p.created_by=crm.me()))))) or (p_client is not null and crm.my_client(p_client,'see')) or (p_project is not null and crm.my_project(p_project,'edit')) $$;
create function crm.meeting_vars(m crm.meetings) returns jsonb language sql stable security definer set search_path=crm,pg_temp as $$ select jsonb_build_object('name',split_part(coalesce(p.name,c.person,'there'),' ',1),'business',coalesce(c.business,co.name,p.name,''),'title',m.title,'date',crm.nice_date((m.starts_at at time zone 'Asia/Kolkata')::date),'time',to_char(m.starts_at at time zone 'Asia/Kolkata','FMHH12:MI AM')||' India time','place',m.place||coalesce(': '||nullif(m.link,''),''),'mail',coalesce(p.email,c.email)) from (select 1) z left join people p on p.id=m.person_id left join companies co on co.id=p.company_id left join clients c on c.id=m.client_id $$;
create function crm.save_meeting(p_req uuid, p_id uuid, d jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; m meetings; o meetings; v jsonb; t templates; at_ timestamptz:=((d->>'day')||' '||(d->>'time'))::timestamp at time zone 'Asia/Kolkata'; mailed boolean:=false; begin
  r:=crm.replay(p_req,'save_meeting'); if r is not null then return r; end if;
  if p_id is not null then select * into o from meetings where id=p_id and deleted_at is null for update; if o.id is null or not (crm.has_role('super_admin') or o.owner_id=crm.me() or o.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this is not your meeting' using errcode='42501'; end if; if o.status<>'Planned' then raise exception 'LOCKED: this meeting is %',lower(o.status); end if;
    update meetings set title=trim(d->>'title'), starts_at=at_, minutes=coalesce((d->>'minutes')::int,30), place=d->>'place', link=nullif(trim(d->>'link'),''), agenda=nullif(trim(d->>'agenda'),''), owner_id=coalesce(nullif(d->>'owner_id','')::uuid,owner_id) where id=p_id returning * into m;
  else if not crm.can_meet(nullif(d->>'person_id','')::uuid,nullif(d->>'client_id','')::uuid,nullif(d->>'project_id','')::uuid) then raise exception 'NOT_ALLOWED: this lead or client is not yours' using errcode='42501'; end if;
    insert into meetings(title,starts_at,minutes,place,link,person_id,client_id,project_id,owner_id,agenda) values (trim(d->>'title'),at_,coalesce((d->>'minutes')::int,30),d->>'place',nullif(trim(d->>'link'),''),nullif(d->>'person_id','')::uuid,coalesce(nullif(d->>'client_id','')::uuid,(select client_id from projects where id=nullif(d->>'project_id','')::uuid)),nullif(d->>'project_id','')::uuid,coalesce(nullif(d->>'owner_id','')::uuid,crm.me()),nullif(trim(d->>'agenda'),'')) returning * into m; end if;
  if m.person_id is not null then update people set stage=case when stage in ('New','Ready','Contacted','Lost') then 'Meeting' else stage end, lost_reason=case when stage='Lost' then null else lost_reason end, next_on=(m.starts_at at time zone 'Asia/Kolkata')::date, next_step=m.title where id=m.person_id and stage<>'Won'; end if;
  if coalesce((d->>'invite')::boolean,false) then v:=crm.meeting_vars(m); if v->>'mail' is null then raise exception 'NO_EMAIL: add an email first, or save without the invite'; end if;
    select * into t from templates where key='meeting'; perform crm.queue_email('Meeting',v->>'mail',crm.fill(t.subject,v),crm.fill(t.body,v),'meet:'||m.id||':'||m.version,m.client_id,m.person_id,1); mailed:=true; end if;
  return crm.done(p_req,jsonb_build_object('id',m.id,'mailed',mailed)); end $$;
create function crm.end_meeting(p_req uuid, p_id uuid, p_status text, p_notes text, p_next date) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; m meetings; begin
  r:=crm.replay(p_req,'end_meeting'); if r is not null then return r; end if; select * into m from meetings where id=p_id and deleted_at is null for update;
  if m.id is null or not (crm.has_role('super_admin') or m.owner_id=crm.me() or m.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this is not your meeting' using errcode='42501'; end if;
  if p_status not in ('Done','Missed','Cancelled') then raise exception 'STATUS: choose what happened'; end if;
  update meetings set status=p_status, notes=nullif(trim(p_notes),'') where id=p_id;
  if p_status<>'Cancelled' then insert into activities(person_id,client_id,kind,body,created_by) values (m.person_id,case when m.person_id is null then m.client_id end,'Meeting',case when p_status='Done' then m.title else 'They did not come: '||m.title end||coalesce('. '||nullif(trim(p_notes),''),''),crm.me()); end if;
  if m.person_id is not null then update people set last_contacted_on=case when p_status='Done' then crm.today() else last_contacted_on end, next_on=p_next, next_step=case when p_next is null then null when p_status='Done' then 'After the meeting' else 'Plan the meeting again' end where id=m.person_id and stage<>'Won'; end if;
  return crm.done(p_req,'{"ok":true}'); end $$;

-- 5. message templates: more ready texts, own texts, and one way to send to a lead or a client
insert into crm.templates values
 ('lead_noanswer','Outreach','After a call with no answer','I tried to call you, [name]','Hello [name],

I tried to call you today about [company]. When is a good time to talk for 10 minutes? You can also reply to this email.

AdsPeek',11),
 ('lead_asked','Outreach','They asked for information','About your new project','Hello [name],

Thank you for writing to AdsPeek. To send you the right price, please tell us:

1. What do you sell, and about how many products or pages do you need?
2. Do you have a website or store now?
3. When do you want to start?

AdsPeek',12),
 ('lead_aftermeet','Outreach','After a meeting','Thank you for the call','Hello [name],

Thank you for your time today. I will send you the price and the plan for [company] next. If I missed something, reply to this email.

AdsPeek',13),
 ('lead_last','Outreach','Last message','Should I close this, [name]?','Hello [name],

I did not hear back, so I think this is not the right time for [company]. I will not write again unless you reply. If you want to start later, one line is enough.

AdsPeek',14),
 ('lead_thanks','Outreach','Not now, stay in touch','Thank you, [name]','Hello [name],

Thank you for telling me. If you need a store, a website or ads later, I am happy to help. I wish you and [company] a good year.

AdsPeek',15),
 ('cl_welcome','Client','Welcome','Welcome to AdsPeek, [name]','Hello [name],

Thank you for choosing us. This is your client page. You can see your project, send files and see payments here:
[link]

Sign in with this email address. We will write to you soon with the first steps.

AdsPeek',21),
 ('cl_content','Client','We need your content','What we need to start your work','Hello [name],

We are ready to start. We still need a few things from you. The list is on your client page:
[link]

The faster they come, the earlier we can finish.

AdsPeek',22),
 ('cl_wait','Client','We are waiting for you','We are waiting for your reply','Hello [name],

Your project waits for your answer. Please open your client page and look at what is open:
[link]

If something is not clear, reply to this email and I will call you.

AdsPeek',23),
 ('cl_review','Client','Ask for a review','A small favour, [name]','Hello [name],

Your work is live and I hope you like it. Would you write two lines about working with us? It helps other business owners find us. Reply to this email and I will send you the link.

AdsPeek',24),
 ('cl_more','Client','Offer the next step','An idea for [business]','Hello [name],

Your work with us is finished, and I have an idea to help [business] grow from here. Can we talk for 15 minutes this week?

AdsPeek',25),
 ('cl_back','Client','Write to an old client','How is [business] doing?','Hello [name],

It has been some time since we worked together. How is [business] doing? If something needs a change or a fresh look, I am happy to check it.

AdsPeek',26),
 ('meeting','Meeting','Meeting invite','Our meeting on [date], [time]','Hello [name],

We have a meeting: [title]

Date: [date]
Time: [time]
Where: [place]

If this time does not work, reply to this email.

AdsPeek',31),
 ('meeting_soon','Meeting','Meeting is today','Our meeting is today, [time]','Hello [name],

A short reminder of our meeting today: [title]

Time: [time]
Where: [place]

AdsPeek',32),
 ('quote_nudge','Quote','Quote, 3 days later','Did you see our quote, [name]?','Hello [name],

I sent you the quote for [work] a few days ago. Do you have a question, or do you want to change something? Reply to this email and I will help.

AdsPeek',33),
 ('quote_ending','Quote','Quote ends soon','Your quote ends on [date]','Hello [name],

The quote for [work] is valid until [date]. If you want to go ahead, open the link in our earlier email. If you need more time, reply and I will help.

AdsPeek',34),
 ('design','Project','A design is ready','A design is ready for you: [work]','Hello [name],

A new design is ready: [work]. Please look at it and tell us yes, or what to change:
[link]

AdsPeek',41),
 ('ask_price','Project','Price for extra work','Price for your request','Hello [name],

You asked us for: [work]

The price is [amount]. Please say yes or no on your client page:
[link]

AdsPeek',42),
 ('store_check','Project','Ready to check','Your project is ready to check','Hello [name],

[work] is ready. Please check it on your phone and computer. When all is good, press "Yes, it is good" on your client page:
[link]

AdsPeek',43),
 ('launched','Project','It is live','[work] is live','Hello [name],

[work] is live. Congratulations! If something is not right in the next [days] days, tell us and we fix our own mistakes free:
[link]

AdsPeek',44) on conflict do nothing;
insert into crm.settings values ('client_mails_on','true'),('team_mails_on','true'),('summary_on','true'),('quote_followups_on','false'),('lead_key_hash','null') on conflict do nothing;
create function crm.save_template(p_key text, p_kind text, p_name text, p_subject text, p_body text) returns text language plpgsql security definer set search_path=crm,pg_temp as $$ declare k text:=p_key; begin perform crm.need_admin();
  if p_kind not in ('Outreach','Client') then raise exception 'KIND: choose leads or clients'; end if; if nullif(trim(p_name),'') is null or nullif(trim(p_subject),'') is null or nullif(trim(p_body),'') is null then raise exception 'EMPTY: write a name, a subject and a message'; end if;
  k:=coalesce(k,'my_'||substr(md5(random()::text||now()::text),1,10)); insert into templates values (k,p_kind,trim(p_name),trim(p_subject),trim(p_body),900) on conflict (key) do update set name=excluded.name, subject=excluded.subject, body=excluded.body where templates.key like 'my\_%'; return k; end $$;
create function crm.drop_template(p_key text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ begin perform crm.need_admin(); delete from templates where key=p_key and key like 'my\_%'; if not found then raise exception 'NEVER: the portal uses this text, change it instead'; end if; end $$;
create function crm.send_mail(p_req uuid, p_person uuid, p_client uuid, p_subject text, p_body text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; p people; c clients; v jsonb; mail text; begin
  r:=crm.replay(p_req,'send_mail'); if r is not null then return r; end if; if nullif(trim(p_subject),'') is null or nullif(trim(p_body),'') is null then raise exception 'EMPTY: write a subject and a message'; end if;
  if p_client is not null then select * into c from clients where id=p_client and deleted_at is null; if c.id is null or not (crm.has_role('super_admin') or crm.has_role('accounts') or crm.my_client(c.id,'see')) then raise exception 'NOT_ALLOWED: this is not your client' using errcode='42501'; end if; mail:=c.email; v:=jsonb_build_object('name',split_part(c.person,' ',1),'business',c.business,'company',c.business,'link',crm.client_link());
  else select * into p from people where id=p_person and deleted_at is null; if p.id is null or not (crm.scope('leads','edit')='all' or p.owner_id=crm.me() or p.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this lead is not yours' using errcode='42501'; end if;
    if p.do_not_contact then raise exception 'STOP: this person asked us not to write'; end if; mail:=p.email; v:=jsonb_build_object('name',split_part(p.name,' ',1)); v:=v||jsonb_build_object('company',coalesce((select name from companies where id=p.company_id),'your business')); v:=v||jsonb_build_object('business',v->>'company'); end if;
  if mail is null then raise exception 'NO_EMAIL: add an email first'; end if;
  perform crm.queue_email(case when p_client is null then 'Outreach' else 'Client message' end,mail,crm.fill(trim(p_subject),v),crm.fill(trim(p_body),v),'mail:'||p_req,p_client,p_person,2);
  insert into activities(person_id,client_id,kind,body,created_by) values (p.id,c.id,'Email',crm.fill(trim(p_subject),v),crm.me());
  if p.id is not null then update people set last_contacted_on=crm.today(), stage=case when stage in ('New','Ready') then 'Contacted' else stage end where id=p.id; end if; return crm.done(p_req,'{"ok":true}'); end $$;
-- emails the portal writes to a client by itself
create function crm.client_mail(p_client uuid, p_key text, p_vars jsonb, p_once text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare c clients; t templates; v jsonb; begin
  if crm.setting_text('client_mails_on') is distinct from 'true' then return; end if; select * into c from clients where id=p_client; select * into t from templates where key=p_key; if c.email is null or t.key is null then return; end if;
  v:=jsonb_build_object('name',split_part(c.person,' ',1),'business',c.business,'link',crm.client_link())||p_vars; perform crm.queue_email(t.kind,c.email,crm.fill(t.subject,v),crm.fill(t.body,v),p_once,c.id,null,2); insert into activities(client_id,kind,body) values (c.id,'Email',crm.fill(t.subject,v)); end $$;

-- 6. projects: the missing links
select pg_temp.patch('move_project','  perform crm.check_version(p.version,p_seen); a:=','  if p.paused then raise exception ''WAIT: this project is paused. Start it again first''; end if;
  perform crm.check_version(p.version,p_seen); a:=');
select pg_temp.patch('move_project','    elsif p_to=''Launch'' and exists(select 1 from tasks','    elsif p_to=''Launch'' and p.store_ok_at is null then why:=''The client did not say yes to the finished work yet'';
    elsif p_to=''Launch'' and exists(select 1 from tasks');
select pg_temp.patch('move_project','update projects set stage=p_to,','update projects set store_ok_at=case when p_to in (''Content'',''Design'',''Build'') then null else store_ok_at end, store_ok_by=case when p_to in (''Content'',''Design'',''Build'') then null else store_ok_by end, stage=p_to,');
select pg_temp.patch('move_project','gate=case p_to when ''Design'' then ''Build'' when ''Launch'' then ''Support'' end and p_to=''Launch''','((gate=''Build'' and b>=3) or (gate=''Support'' and b>=5))');
create function crm.may_lead(p_project uuid) returns void language plpgsql stable security definer set search_path=crm,pg_temp as $$ begin if not (crm.has_role('super_admin') or crm.my_project(p_project,'edit')) then raise exception 'NOT_ALLOWED: this is not your project' using errcode='42501'; end if; end $$;
-- the client answered by phone or WhatsApp: the team writes it down, the same things happen as on the client page
create function crm.design_answer(p_req uuid, p_design uuid, p_ok boolean, p_comment text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; g designs; begin
  r:=crm.replay(p_req,'design_answer'); if r is not null then return r; end if; select * into g from designs where id=p_design and deleted_at is null for update; perform crm.may_lead(g.project_id);
  if g.status<>'Waiting' then raise exception 'DONE_ALREADY: this design is already answered'; end if; if not p_ok and nullif(trim(p_comment),'') is null then raise exception 'REASON: write what to change'; end if;
  update designs set status=case when p_ok then 'Approved' else 'Changes asked' end, comment=nullif(trim(p_comment),''), decided_at=now(), decided_by='Client, written down by '||crm.who() where id=g.id;
  update projects set waiting_for='Us', design_rounds=design_rounds+case when p_ok then 0 else 1 end where id=g.project_id;
  if p_ok then update dues set due_on=crm.today() where project_id=g.project_id and gate='Build' and due_on is null and cancelled_at is null; end if; return crm.done(p_req,'{"ok":true}'); end $$;
create function crm.work_answer(p_project uuid, p_ok boolean, p_comment text, p_by text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare p projects; begin
  select * into p from projects where id=p_project and deleted_at is null for update; if p.stage<>'Approve' then raise exception 'CLOSED: this work is not waiting for an answer'; end if;
  if p_ok then update projects set store_ok_at=now(), store_ok_by=p_by, waiting_for='Us' where id=p.id;
  else if nullif(trim(p_comment),'') is null then raise exception 'REASON: write what to change'; end if;
    insert into tasks(project_id,title,details,before_launch,due_on) values (p.id,'Client asks: '||left(trim(p_comment),150),trim(p_comment),true,crm.today()+2); update projects set waiting_for='Us', store_ok_at=null, store_ok_by=null where id=p.id; end if;
  perform crm.tell_owner(p.lead_id,case when p_ok then 'Client said yes to the finished work: ' else 'Client wants changes in the finished work: ' end||p.name,'work:'||p.id||':'||(p.version+1)); end $$;
create function crm.team_work_answer(p_req uuid, p_project uuid, p_ok boolean, p_comment text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; begin r:=crm.replay(p_req,'team_work_answer'); if r is not null then return r; end if; perform crm.may_lead(p_project); perform crm.work_answer(p_project,p_ok,p_comment,'Client, written down by '||crm.who()); return crm.done(p_req,'{"ok":true}'); end $$;
create function crm.portal_work(p_project uuid, p_ok boolean, p_comment text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare u client_users:=crm.portal_user(); p projects; begin
  select * into p from projects where id=p_project and client_id=u.client_id and deleted_at is null; if p.id is null then raise exception 'NOT_ALLOWED: this project is not yours' using errcode='42501'; end if;
  if p.store_ok_at is not null then return '{"ok":true,"again":true}'; end if; if not u.main_approver then raise exception 'NOT_ALLOWED: only the main contact can decide' using errcode='42501'; end if;
  perform crm.work_answer(p.id,p_ok,p_comment,u.name); return '{"ok":true}'; end $$;
select pg_temp.patch('portal_home','''support_ends'',p.support_ends','''support_ends'',p.support_ends,''drive_url'',p.drive_url,''preview_url'',p.preview_url,''store_ok_at'',p.store_ok_at');
select pg_temp.patch('cancel_project','update projects set stage=''Cancelled''','update projects set before_cancel=stage, stage=''Cancelled''');
create function crm.restore_project(p_req uuid, p_id uuid) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; p projects; begin perform crm.need_admin(); r:=crm.replay(p_req,'restore_project'); if r is not null then return r; end if;
  select * into p from projects where id=p_id and stage='Cancelled' for update; if p.id is null then raise exception 'DONE_ALREADY: this project is not cancelled'; end if;
  update dues set cancelled_at=null, cancel_reason=null where project_id=p.id and cancelled_at is not null and cancel_reason=p.pause_reason;
  update projects set stage=coalesce(before_cancel,'Content'), stage_since=crm.today(), pause_reason=null, before_cancel=null where id=p.id; return crm.done(p_req,'{"ok":true}'); end $$;
select pg_temp.patch('accept_quote','insert into monthly_plans(client_id,quote_id,name,amount,starts_on) values (c,q.id,q.title,q.monthly+round(q.monthly*q.gst_pct/100),crm.today())','insert into monthly_plans(client_id,quote_id,name,amount,starts_on,lead_id) values (c,q.id,q.title,q.monthly+round(q.monthly*q.gst_pct/100),crm.today(),crm.default_lead())');
-- the client hears it when something is ready, the team hears it when work moves
create function crm.tell_client() returns trigger language plpgsql security definer set search_path=crm,pg_temp as $$ declare c uuid; begin
  if tg_table_name='designs' then select client_id into c from projects where id=new.project_id; perform crm.client_mail(c,'design',jsonb_build_object('work',new.name),'design:'||new.id);
  elsif tg_table_name='client_asks' then if new.status='Price sent' and (old.status<>'Price sent' or old.price is distinct from new.price) then select client_id into c from projects where id=new.project_id; perform crm.client_mail(c,'ask_price',jsonb_build_object('work',left(new.body,120),'amount',crm.rupees(new.price)),'askp:'||new.id||':'||new.version); end if;
  elsif tg_op='INSERT' then if new.quote_id is not null then perform crm.client_mail(new.client_id,'cl_welcome','{}','welcome:'||new.id); end if;
  elsif new.stage<>old.stage and new.stage='Approve' then perform crm.client_mail(new.client_id,'store_check',jsonb_build_object('work',new.name),'check:'||new.id||':'||new.version);
  elsif new.stage<>old.stage and old.stage='Launch' and new.stage='Support' then perform crm.client_mail(new.client_id,'launched',jsonb_build_object('work',new.name,'days',crm.setting_text('free_fix_days')),'live:'||new.id); end if; return null; end $$;
create trigger tell_client after insert on crm.designs for each row execute function crm.tell_client();
create trigger tell_client after update on crm.client_asks for each row execute function crm.tell_client();
create trigger tell_client after insert or update of stage on crm.projects for each row execute function crm.tell_client();
create function crm.tell_worker() returns trigger language plpgsql security definer set search_path=crm,pg_temp as $$ declare to_ uuid; s text; w text; e text; begin
  if crm.setting_text('team_mails_on') is distinct from 'true' then return null; end if; select c.business into w from projects p join clients c on c.id=p.client_id where p.id=new.project_id;
  if new.assignee_id is not null and (tg_op='INSERT' or new.assignee_id is distinct from old.assignee_id) then to_:=new.assignee_id; s:='New task for you: '||new.title||', '||w||coalesce(', until '||crm.nice_date(new.due_on),'');
  elsif tg_op='UPDATE' and new.status<>old.status and new.status in ('Stuck','Ready to check') then select lead_id into to_ from projects where id=new.project_id; to_:=coalesce(to_,(select r.member_id from member_roles r join members m on m.id=r.member_id and m.status='Active' where r.role='super_admin' order by m.created_at limit 1)); s:=new.status||': '||new.title||', '||w||coalesce('. '||nullif(new.note,''),''); end if;
  if s is null or to_ is not distinct from crm.me() then return null; end if; select email into e from members where id=to_ and status='Active';
  if e is not null then perform crm.queue_email('Team',e,left(s,200),s||E'\n\nOpen the portal: '||crm.setting_text('site_url')||'/portal/projects/'||new.project_id||'/','task:'||new.id||':'||new.version,null,null,4); end if; return null; end $$;
create trigger tell_worker after insert or update on crm.tasks for each row execute function crm.tell_worker();

-- 7. an older client whose work and payments happened before the portal: one step, nothing is sent to him
alter table crm.receipts drop constraint receipts_invoice_choice_check; alter table crm.receipts add constraint receipts_invoice_choice_check check (invoice_choice in ('now','later','has','none'));
create function crm.add_old_work(p_req uuid, d jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; c uuid:=nullif(d->>'client_id','')::uuid; pj uuid; du uuid; x jsonb; n int:=0; price numeric:=(d->>'price')::numeric; got numeric; st text:=d->>'stage'; done_ date:=nullif(d->>'finished_on','')::date; code_ text; begin
  perform crm.need_money(); r:=crm.replay(p_req,'add_old_work'); if r is not null then return r; end if;
  if nullif(trim(d->>'work'),'') is null then raise exception 'EMPTY: write what you made'; end if; if price is null or price<=0 or price<>round(price) then raise exception 'AMOUNT: write the full price in whole rupees'; end if;
  if st not in ('Closed','Support','Content','Design','Build','Approve','Launch') then raise exception 'STAGE: choose where the work is'; end if; if done_>crm.today() then raise exception 'DATE: the date cannot be in the future'; end if;
  select coalesce(sum((z->>'amount')::numeric),0) into got from jsonb_array_elements(coalesce(d->'payments','[]')) z; if got>price then raise exception 'SPLIT: the payments are more than the price'; end if;
  if c is null then r:=crm.add_client(md5(p_req::text||':client')::uuid,(d->'client')||jsonb_build_object('status',case when st='Closed' then 'Past' else 'Active' end)); c:=(r->>'id')::uuid; code_:=r->>'code';
  else perform 1 from clients where id=c and deleted_at is null for update; if not found then raise exception 'NO_CLIENT: choose the client'; end if; if st<>'Closed' then update clients set status='Active' where id=c and status<>'Active'; end if; end if;
  insert into projects(client_id,name,stage,stage_since,started_on,launch_on,first_launch_on,support_ends,waiting_for,service,design_limit,lead_id) values (c,trim(d->>'work'),st,coalesce(case when st in ('Closed','Support') then done_ end,crm.today()),nullif(d->>'started_on','')::date,done_,done_,case when st='Support' then coalesce(done_,crm.today())+crm.setting_num('free_fix_days')::int end,case when st in ('Closed','Support') then 'Nobody' else 'Us' end,nullif(d->>'service',''),crm.setting_num('design_rounds')::int,case when st<>'Closed' then crm.default_lead() end) returning id into pj;
  if st in ('Content','Design','Build') and nullif(d->>'service','') is not null then perform crm.start_work(pj,array[d->>'service']); end if;
  insert into dues(client_id,project_id,name,amount,due_on) values (c,pj,trim(d->>'work'),price,coalesce(nullif(d->>'rest_on','')::date,case when got>=price then coalesce(done_,crm.today()) end)) returning id into du;
  for x in select * from jsonb_array_elements(coalesce(d->'payments','[]')) loop n:=n+1;
    perform crm.record_payment(md5(p_req::text||':pay'||n)::uuid,jsonb_build_object('client_id',c,'amount',x->'amount','received_on',x->>'on','method',x->>'method','reference',x->>'reference','sure',true,'invoice',case when nullif(trim(x->>'invoice'),'') is null then 'none' else 'has' end,'invoice_number',x->>'invoice','parts',jsonb_build_array(jsonb_build_object('due_id',du,'amount',x->'amount')))); end loop;
  return crm.done(p_req,jsonb_build_object('client_id',c,'project_id',pj,'code',code_,'left',price-got)); end $$;

-- 8. leads that come in from outside: the website form, Meta lead ads, n8n. No doubles, one mail to the person who should call.
create function crm.door_lead(d jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare p people; own uuid; co uuid; src text:=coalesce((select name from sources where name=d->>'source'),'Website'); nt text:=left(nullif(trim(d->>'note'),''),2000); again boolean:=false; em text:=nullif(lower(trim(d->>'email')),''); ph text:=nullif(trim(d->>'phone'),''); nm text:=left(coalesce(nullif(trim(d->>'name'),''),em,ph),120); begin
  if crm.me() is not null then raise exception 'NOT_ALLOWED: only the website does this' using errcode='42501'; end if; if em is null and ph is null then raise exception 'EMPTY: send an email or a phone'; end if;
  perform pg_advisory_xact_lock(hashtext('door:'||coalesce(em,ph))); p:=crm.find_person(em,ph);
  if p.id is not null then again:=true; if (select count(*) from activities where person_id=p.id and created_by is null and created_at>now()-interval '10 minutes')>0 then return jsonb_build_object('id',p.id,'again',true); end if;
    update people set next_on=crm.today(), next_step='They wrote again', email=coalesce(email,em), phone=coalesce(phone,ph), stage=case when stage='Lost' then 'Contacted' else stage end, lost_reason=case when stage='Lost' then null else lost_reason end where id=p.id returning * into p;
  else select case when count(*)=1 then (array_agg(m.id))[1] end into own from member_roles r join members m on m.id=r.member_id and m.status='Active' where r.role='sales'; own:=coalesce(own,(select m.id from member_roles r join members m on m.id=r.member_id and m.status='Active' where r.role='super_admin' order by m.created_at limit 1));
    if nullif(trim(d->>'company'),'') is not null then co:=crm.find_company(d->>'company',d->>'website'); if co is null then insert into companies(name,website,city,country,source,owner_id) values (left(trim(d->>'company'),160),nullif(trim(d->>'website'),''),nullif(d->>'city',''),nullif(d->>'country',''),src,own) returning id into co; end if; end if;
    insert into people(company_id,name,email,phone,stage,source,campaign,owner_id,needs,budget,next_step,next_on) values (co,nm,em,ph,'New',src,left(nullif(d->>'campaign',''),200),own,left(nullif(d->>'needs',''),300),left(nullif(d->>'budget',''),60),'Call the new lead',crm.today()) returning * into p; insert into person_sources(person_id,source) values (p.id,src); end if;
  insert into activities(person_id,kind,body) values (p.id,'Note',case when again then 'Wrote again, ' else 'Came in, ' end||src||coalesce(': '||nt,''));
  perform crm.tell_owner(p.owner_id,case when again then 'A lead wrote again: ' else 'New lead: ' end||p.name||', '||src||coalesce(', '||p.phone,''),'door:'||p.id||':'||p.version); return jsonb_build_object('id',p.id,'again',again); end $$;

-- 9. every morning: finished support closes, meetings are reminded, each person gets one mail with the work of the day
create function crm.morning() returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare m record; x record; v jsonb; t templates; b text; n int; closed int; mt int:=0; sm int:=0; fu int:=0; begin
  if crm.me() is not null then raise exception 'NOT_ALLOWED: only the timer does this' using errcode='42501'; end if;
  update projects p set stage='Closed', stage_since=crm.today(), waiting_for='Nobody' where stage='Support' and support_ends<crm.today() and not paused and deleted_at is null and not exists(select 1 from dues d where d.project_id=p.id and d.cancelled_at is null and d.paid<d.amount) and not exists(select 1 from tasks k where k.project_id=p.id and k.status<>'Done' and k.deleted_at is null); get diagnostics closed=row_count;
  select * into t from templates where key='meeting_soon';
  for m in select * from meetings where status='Planned' and remind_client and deleted_at is null and starts_at>now() and (starts_at at time zone 'Asia/Kolkata')::date=crm.today() loop v:=crm.meeting_vars((select z from meetings z where z.id=m.id)); if v->>'mail' is not null and exists(select 1 from outbox o where o.dedupe_key like 'meet:'||m.id||':%') then perform crm.queue_email('Meeting',v->>'mail',crm.fill(t.subject,v),crm.fill(t.body,v),'meetday:'||m.id||':'||crm.today(),m.client_id,m.person_id,1); mt:=mt+1; end if; end loop;
  if crm.setting_text('quote_followups_on')='true' then
    for x in select q.*, p.email mail, p.name pname from quotes q join people p on p.id=q.person_id and p.deleted_at is null and not p.do_not_contact and p.email is not null where q.deleted_at is null and q.status in ('Sent','Seen') and ((q.sent_at at time zone 'Asia/Kolkata')::date=crm.today()-3 or q.valid_until=crm.today()+2) loop
      select * into t from templates where key=case when x.valid_until=crm.today()+2 then 'quote_ending' else 'quote_nudge' end; v:=jsonb_build_object('name',split_part(x.pname,' ',1),'work',x.title,'date',crm.nice_date(x.valid_until)); perform crm.queue_email('Quote',x.mail,crm.fill(t.subject,v),crm.fill(t.body,v),'qf:'||x.id||':'||t.key,x.client_id,x.person_id,3); insert into activities(person_id,kind,body) values (x.person_id,'Email',crm.fill(t.subject,v)); fu:=fu+1; end loop; end if;
  if crm.setting_text('summary_on')='true' and extract(isodow from crm.today())<7 then
    for m in select * from members where status='Active' loop b:=''; n:=0;
      for x in select to_char(starts_at at time zone 'Asia/Kolkata','FMHH12:MI AM')||' '||title s from meetings where owner_id=m.id and status='Planned' and deleted_at is null and (starts_at at time zone 'Asia/Kolkata')::date=crm.today() order by starts_at loop b:=b||'Meeting: '||x.s||E'\n'; n:=n+1; end loop;
      for x in select name||coalesce(', '||next_step,'') s from people where owner_id=m.id and deleted_at is null and stage not in ('Won','Lost') and not do_not_contact and next_on<=crm.today() order by next_on limit 15 loop b:=b||'Follow up: '||x.s||E'\n'; n:=n+1; end loop;
      for x in select k.title||', '||c.business||case when k.due_on<crm.today() then ' (late)' else '' end s from tasks k join projects p on p.id=k.project_id and p.deleted_at is null and p.stage<>'Cancelled' join clients c on c.id=p.client_id where k.assignee_id=m.id and k.status not in ('Done','Ready to check') and k.deleted_at is null and k.due_on<=crm.today() order by k.due_on limit 15 loop b:=b||'Task: '||x.s||E'\n'; n:=n+1; end loop;
      if exists(select 1 from member_roles where member_id=m.id and role in ('super_admin','accounts')) then for x in select c.business||', '||crm.rupees(sum(d.amount-d.paid)) s from dues d join clients c on c.id=d.client_id where d.cancelled_at is null and d.paid<d.amount and d.due_on<=crm.today() group by c.business order by min(d.due_on) limit 10 loop b:=b||'Collect: '||x.s||E'\n'; n:=n+1; end loop; end if;
      if n>0 then perform crm.queue_email('Team',m.email,'Your day: '||n||case when n=1 then ' thing' else ' things' end||' to do','Good morning '||split_part(m.name,' ',1)||E',\n\n'||b||E'\nOpen the portal: '||crm.setting_text('site_url')||'/portal/','day:'||m.id||':'||crm.today(),null,null,5); sm:=sm+1; end if; end loop; end if;
  return jsonb_build_object('closed',closed,'meetings',mt,'quote_mails',fu,'summaries',sm); end $$;
select pg_temp.patch('timers','return base||','base:=base||crm.morning(); return base||');
-- 10. the longer search lists stay fast
create index if not exists companies_industry on crm.companies (industry) where deleted_at is null; create index if not exists companies_country on crm.companies (country) where deleted_at is null;

do $$ declare f record; r text; begin for f in select oid::regprocedure s, proname from pg_proc where pronamespace='crm'::regnamespace and proname in ('default_lead','start_work','add_project','after_send','can_meet','meeting_vars','save_meeting','end_meeting','save_template','drop_template','send_mail','client_mail','may_lead','design_answer','work_answer','team_work_answer','portal_work','restore_project','tell_client','tell_worker','add_old_work','door_lead','morning') loop
  execute format('revoke execute on function %s from public',f.s); if f.proname not in ('default_lead','start_work','meeting_vars','client_mail','may_lead','work_answer','tell_client','tell_worker','morning') then execute format('grant execute on function %s to crm_app',f.s); end if; end loop;
  foreach r in array array['anon','authenticated','service_role'] loop if exists(select 1 from pg_roles where rolname=r) then execute format('revoke all on all tables in schema crm from %I',r); execute format('revoke all on all functions in schema crm from %I',r); end if; end loop; end $$;
