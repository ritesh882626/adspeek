-- Part 5: quotation, proposal, agreement and invoice as documents. Only adds things; nothing old is changed.
create table crm.quote_docs (quote_id uuid primary key references crm.quotes on delete cascade, kind text not null default 'Quotation' check (kind in ('Quotation','Proposal')), agreement boolean not null default false, asked text, deliver text, days int check (days between 1 and 365), ok_at timestamptz, ok_by text, ok_email text, updated_at timestamptz not null default now());
create table crm.agreements (id uuid primary key default gen_random_uuid(), number text not null unique, quote_id uuid not null unique references crm.quotes, client_id uuid not null references crm.clients, signed_name text not null, signed_email text not null, signed_at timestamptz not null default now(), fingerprint text not null, body jsonb not null);
create index on crm.agreements (client_id);
alter table crm.quote_docs enable row level security; alter table crm.agreements enable row level security;
create policy see on crm.quote_docs for select to crm_app using (exists(select 1 from crm.quotes q where q.id=quote_id));
create policy see on crm.agreements for select to crm_app using (exists(select 1 from crm.quotes q where q.id=quote_id));
grant select on crm.quote_docs, crm.agreements to crm_app;
-- a signed agreement can never be changed or deleted
create function crm.never_change() returns trigger language plpgsql set search_path=crm,pg_temp as $$ begin raise exception 'NEVER: a signed agreement cannot be changed'; end $$;
create trigger never_change before update or delete on crm.agreements for each row execute function crm.never_change();
insert into crm.settings values ('company_address','"Sector 22, Gurugram, Haryana, India"'),('company_phone','null'),('sign_name','null'),('upi_id','null'),('upi_name','null') on conflict do nothing;
insert into crm.templates values
 ('proposal','Quote','Proposal','Your proposal from AdsPeek','Hello [name],

Your proposal is ready. You can read it and accept it here:
[link]

It is valid until [date]. Reply to this email if you want to change something.

AdsPeek',3),
 ('agreement','Agreement','Signed agreement','Your signed agreement with AdsPeek','Hello [name],

Thank you for signing. You can read and save your agreement here:
[link]

The first payment starts the work. The amount is in the same page.

AdsPeek',3) on conflict do nothing;

create function crm.our_details() returns jsonb language sql stable security definer set search_path=crm,pg_temp as $$ select jsonb_build_object('address',crm.setting_text('company_address'),'phone',crm.setting_text('company_phone'),'email',crm.setting_text('company_email'),'gst_number',crm.setting_text('gst_number'),'sign_name',coalesce(crm.setting_text('sign_name'),(select m.name from members m join member_roles r on r.member_id=m.id where r.role='super_admin' and m.status='Active' order by m.created_at limit 1)),'upi_id',crm.setting_text('upi_id'),'upi_name',coalesce(crm.setting_text('upi_name'),'AdsPeek'),'fix_days',crm.setting_num('free_fix_days'),'rounds',crm.setting_num('design_rounds')) $$;
-- everything one quote needs to be printed. The people who call this are checked by the functions below.
create function crm.doc_data(p_id uuid) returns jsonb language sql stable security definer set search_path=crm,pg_temp as $$
  select jsonb_build_object('number',q.number,'revision',q.revision,'title',q.title,'status',q.status,'date',coalesce((q.sent_at at time zone 'Asia/Kolkata')::date,crm.today()),'valid_until',coalesce(q.valid_until,crm.today()+crm.setting_num('quote_valid_days')::int),'list_once',q.list_once,'discount_pct',q.discount_pct,'once',q.once,'gst_pct',q.gst_pct,'gst',q.gst,'total',q.total,'monthly',q.monthly,
    'items',(select coalesce(jsonb_agg(jsonb_build_object('name',i.name,'detail',pi.description,'billing',i.billing,'qty',i.qty,'amount',i.amount) order by i.sort),'[]') from quote_items i left join price_items pi on pi.id=i.price_item_id where i.quote_id=q.id),
    'parts',(select coalesce(jsonb_agg(jsonb_build_object('name',name,'share',share,'amount',amount,'gate',gate) order by seq),'[]') from quote_parts where quote_id=q.id),
    'to',jsonb_build_object('person',coalesce(p.name,c.person),'business',coalesce(c.business,co.name),'email',coalesce(p.email,c.email),'phone',coalesce(p.phone,c.phone),'address',nullif(concat_ws(', ',c.address,coalesce(c.city,co.city),c.state,coalesce(c.country,co.country)),''),'gstin',c.gstin),
    'us',crm.our_details(),
    'doc',(select jsonb_build_object('kind',d.kind,'agreement',d.agreement,'asked',d.asked,'deliver',d.deliver,'days',d.days,'ok_at',d.ok_at,'ok_by',d.ok_by,'ok_email',d.ok_email) from quote_docs d where d.quote_id=q.id),
    'next',case when q.status='Accepted' then (select jsonb_build_object('name',x.name,'amount',x.amount-x.paid) from dues x where x.quote_id=q.id and x.cancelled_at is null and x.paid<x.amount and x.due_on is not null and x.client_says_paid_at is null order by x.due_on, x.created_at limit 1) end,
    'signed',(select jsonb_build_object('number',a.number,'name',a.signed_name,'email',a.signed_email,'at',a.signed_at,'fingerprint',a.fingerprint,'body',a.body) from agreements a where a.quote_id=q.id))
  from quotes q left join people p on p.id=q.person_id left join companies co on co.id=q.company_id left join clients c on c.id=q.client_id where q.id=p_id and q.deleted_at is null $$;
create function crm.quote_doc(p_id uuid) returns jsonb language plpgsql stable security definer set search_path=crm,pg_temp as $$ begin
  if crm.me() is null or not exists(select 1 from quotes q where q.id=p_id and (crm.scope('quotes','see')='all' or (crm.scope('quotes','see')='own' and (q.owner_id=crm.me() or q.created_by=crm.me())))) then raise exception 'NOT_ALLOWED: this is not your quote' using errcode='42501'; end if;
  return crm.doc_data(p_id); end $$;
create function crm.set_quote_doc(p_req uuid, p_id uuid, d jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; q quotes; begin
  perform crm.need('quotes','edit'); r:=crm.replay(p_req,'set_quote_doc'); if r is not null then return r; end if;
  select * into q from quotes where id=p_id and deleted_at is null for update;
  if q.id is null or not (crm.scope('quotes','edit')='all' or q.owner_id=crm.me() or q.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this is not your quote' using errcode='42501'; end if;
  if q.status not in ('Draft','Needs approval','Sent','Seen') then raise exception 'LOCKED: this quote is %',lower(q.status); end if;
  insert into quote_docs(quote_id,kind,agreement,asked,deliver,days) values (q.id,d->>'kind',coalesce((d->>'agreement')::boolean,false),nullif(trim(d->>'asked'),''),nullif(trim(d->>'deliver'),''),(d->>'days')::int)
    on conflict (quote_id) do update set kind=excluded.kind, agreement=excluded.agreement, asked=excluded.asked, deliver=excluded.deliver, days=excluded.days, ok_at=null, ok_by=null, ok_email=null, updated_at=now()
    where (quote_docs.kind,quote_docs.agreement,quote_docs.asked,quote_docs.deliver,quote_docs.days) is distinct from (excluded.kind,excluded.agreement,excluded.asked,excluded.deliver,excluded.days);
  return crm.done(p_req,'{"ok":true}'); end $$;

-- the private link
create function crm.link_doc(p_hash text) returns jsonb language plpgsql stable security definer set search_path=crm,pg_temp as $$ declare q quotes; begin
  select * into q from quotes where link_hash=p_hash and deleted_at is null; if q.id is null or not (q.status='Accepted' or (q.status in ('Sent','Seen') and q.valid_until>=crm.today())) then return null; end if; return crm.doc_data(q.id); end $$;
create function crm.needs_sign(p_hash text) returns boolean language sql stable security definer set search_path=crm,pg_temp as $$ select coalesce((select d.agreement from quotes q join quote_docs d on d.quote_id=q.id where q.link_hash=p_hash and q.status<>'Accepted' and q.deleted_at is null),false) $$;
create function crm.tell_owner(p_owner uuid, p_text text, p_key text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare e text; begin
  for e in select distinct m.email from members m join member_roles r on r.member_id=m.id where m.status='Active' and (m.id=p_owner or r.role='super_admin') loop perform crm.queue_email('Team',e,p_text,p_text||E'\n\nOpen the portal: '||crm.setting_text('site_url')||'/portal/',p_key||':'||e,null,null,4); end loop; end $$;
create function crm.proposal_ok(p_hash text, p_name text, p_email text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare q quotes; d quote_docs; begin
  select * into q from quotes where link_hash=p_hash and deleted_at is null for update; if q.id is null then raise exception 'BAD_LINK: this link does not work'; end if;
  if q.status not in ('Sent','Seen') or q.valid_until<crm.today() then raise exception 'CLOSED: this proposal is not open any more'; end if;
  select * into d from quote_docs where quote_id=q.id for update; if d.quote_id is null or not d.agreement then raise exception 'CLOSED: this quote has no agreement'; end if;
  if length(trim(coalesce(p_name,'')))<2 then raise exception 'NAME: write your full name'; end if;
  if nullif(trim(p_email),'') is null then raise exception 'EMAIL: write your email'; end if;
  if d.ok_at is not null then return jsonb_build_object('ok',true,'again',true); end if;
  update quote_docs set ok_at=now(), ok_by=trim(p_name), ok_email=lower(trim(p_email)) where quote_id=q.id;
  perform crm.tell_owner(q.owner_id,'Proposal accepted, agreement not signed yet: '||q.title||', '||q.number,'propok:'||q.id);
  return '{"ok":true}'; end $$;
-- signing accepts the quote in the same step: the client, project and payments are made only when the agreement is signed
create function crm.sign_agreement(p_hash text, p_name text, p_email text, p_body jsonb, p_fingerprint text, p_link text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare q quotes; d quote_docs; a agreements; r jsonb; t templates; v jsonb; begin
  select * into q from quotes where link_hash=p_hash and deleted_at is null for update; if q.id is null then raise exception 'BAD_LINK: this link does not work'; end if;
  select * into a from agreements where quote_id=q.id; if a.id is not null then return jsonb_build_object('number',a.number,'again',true); end if;
  if q.status not in ('Sent','Seen') or q.valid_until<crm.today() then raise exception 'CLOSED: this proposal is not open any more'; end if;
  select * into d from quote_docs where quote_id=q.id for update; if d.quote_id is null or not d.agreement or d.ok_at is null then raise exception 'WAIT: accept the proposal first'; end if;
  if length(trim(coalesce(p_name,'')))<2 then raise exception 'NAME: write your full name'; end if;
  if nullif(trim(p_email),'') is null then raise exception 'EMAIL: write your email'; end if;
  if p_body is null or length(coalesce(p_fingerprint,''))<>64 then raise exception 'EMPTY: the agreement text is missing'; end if;
  r:=crm.accept_quote(p_hash,p_name,p_email); if r->>'client_id' is null then raise exception 'CLOSED: this proposal is not open any more'; end if;
  insert into agreements(number,quote_id,client_id,signed_name,signed_email,fingerprint,body) values ('AGR-'||q.number||case when q.revision>1 then '-'||q.revision else '' end,q.id,(r->>'client_id')::uuid,trim(p_name),lower(trim(p_email)),p_fingerprint,p_body) returning * into a;
  select * into t from templates where key='agreement'; v:=jsonb_build_object('name',split_part(trim(p_name),' ',1),'link',p_link);
  perform crm.queue_email('Agreement',a.signed_email,crm.fill(t.subject,v),crm.fill(t.body,v),'agree:'||a.id,a.client_id,null,1);
  return r||jsonb_build_object('number',a.number); end $$;

-- invoice as a document: for the team (money) or for the client it belongs to
create function crm.invoice_doc(p_number text) returns jsonb language plpgsql stable security definer set search_path=crm,pg_temp as $$ declare i invoices; r receipts; c clients; pj projects; ok boolean:=false; price numeric; paid numeric; nxt dues; begin
  select * into i from invoices where number=p_number and status<>'Cancelled'; if i.id is null then return null; end if;
  if crm.me() is not null then ok:=crm.scope('money','see')='all' or (crm.scope('money','see')='own' and crm.my_client(i.client_id,'see'));
  elsif nullif(current_setting('crm.client_user',true),'') is not null then ok:=(crm.portal_user()).client_id=i.client_id; end if;
  if not ok then raise exception 'NOT_ALLOWED: this invoice is not yours' using errcode='42501'; end if;
  select * into r from receipts where id=i.receipt_id; select * into c from clients where id=i.client_id;
  select p.* into pj from receipt_parts x join dues d on d.id=x.due_id join projects p on p.id=d.project_id where x.receipt_id=r.id order by d.created_at limit 1;
  if pj.id is not null then
    select coalesce(sum(amount),0) into price from dues where project_id=pj.id and cancelled_at is null;
    select coalesce(sum(x.amount),0) into paid from receipt_parts x join receipts y on y.id=x.receipt_id and y.cancelled_at is null join dues d on d.id=x.due_id where d.project_id=pj.id and d.cancelled_at is null and (y.received_on,y.recorded_at)<=(r.received_on,r.recorded_at);
    select * into nxt from dues d where d.project_id=pj.id and d.cancelled_at is null and d.paid<d.amount order by array_position(array['Start','Build','Support'],d.gate) nulls last, d.due_on nulls last, d.created_at limit 1; end if;
  return jsonb_build_object('number',i.number,'paid_on',i.paid_on,'amount',i.amount,'method',r.method,'reference',r.reference,'advance',r.advance,'work',pj.name,'price',price,'paid',paid,
    'quote',(select q.number from quotes q where q.id=pj.quote_id),
    'lines',(select coalesce(jsonb_agg(jsonb_build_object('name',d.name,'share',d.share,'amount',x.amount) order by d.created_at,d.name),'[]') from receipt_parts x join dues d on d.id=x.due_id where x.receipt_id=r.id),
    'next',case when nxt.id is not null then jsonb_build_object('name',nxt.name,'amount',nxt.amount-nxt.paid,'due_on',nxt.due_on) end,
    'to',jsonb_build_object('person',c.person,'business',c.business,'email',c.email,'address',nullif(concat_ws(', ',c.address,c.city,c.state,c.country),''),'gstin',c.gstin),'us',crm.our_details()); end $$;
-- signed agreements and pay details inside the client page
create function crm.portal_docs() returns jsonb language plpgsql stable security definer set search_path=crm,pg_temp as $$ declare u client_users:=crm.portal_user(); begin return jsonb_build_object('upi_id',crm.setting_text('upi_id'),'upi_name',crm.setting_text('upi_name'),
  'agreements',(select coalesce(jsonb_agg(jsonb_build_object('number',a.number,'name',a.signed_name,'email',a.signed_email,'at',a.signed_at,'fingerprint',a.fingerprint,'title',q.title,'body',a.body) order by a.signed_at desc),'[]') from agreements a join quotes q on q.id=a.quote_id where a.client_id=u.client_id)); end $$;

do $$ declare f record; begin for f in select oid::regprocedure s, proname from pg_proc where pronamespace='crm'::regnamespace and proname in ('never_change','our_details','doc_data','quote_doc','set_quote_doc','link_doc','needs_sign','tell_owner','proposal_ok','sign_agreement','invoice_doc','portal_docs') loop
  execute format('revoke execute on function %s from public',f.s); if f.proname not in ('never_change','our_details','doc_data','tell_owner') then execute format('grant execute on function %s to crm_app',f.s); end if; end loop; end $$;
