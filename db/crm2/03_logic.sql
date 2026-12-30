-- AdsPeek CRM, part 3: the rules that must never go wrong. Money, quotes, uploads, stages and emails only change through these functions.
create table crm.upload_fills (upload_id uuid not null references crm.uploads, person_id uuid not null references crm.people, field text not null, value text not null, primary key (upload_id,person_id,field));
create index on crm.upload_fills (person_id);
alter table crm.upload_fills enable row level security;

create function crm.touch() returns trigger language plpgsql security definer set search_path=crm,pg_temp as $$ begin
  if tg_op='INSERT' then new.created_by:=crm.me(); new.created_at:=now(); new.version:=1; new.deleted_at:=null; new.deleted_by:=null;
  else new.created_by:=old.created_by; new.created_at:=old.created_at; new.version:=old.version+1;
    if new.deleted_at is not null and old.deleted_at is null then new.deleted_by:=crm.me(); elsif new.deleted_at is null then new.deleted_by:=null; end if; end if;
  new.updated_at:=now(); new.updated_by:=crm.me(); return new; end $$;
create function crm.who() returns text language sql stable security definer set search_path=crm,pg_temp as $$ select coalesce((select name from members where id=crm.me()),nullif(current_setting('crm.client_name',true),''),'System') $$;
create function crm.log_it() returns trigger language plpgsql security definer set search_path=crm,pg_temp as $$ declare d jsonb; o jsonb; n jsonb; act text; begin
  n:=to_jsonb(new);
  if tg_op='INSERT' then if n ? 'upload_id' and n->>'upload_id' is not null then return null; end if; act:='Added';
  else o:=to_jsonb(old);
    select jsonb_object_agg(k,jsonb_build_array(o->k,v)) into d from jsonb_each(n) e(k,v) where v is distinct from o->k and k not in ('version','updated_at','updated_by','deleted_at','deleted_by','phone_key','site_key','link_hash','seen_count');
    act:=case when o->>'deleted_at' is null and n->>'deleted_at' is not null then 'Deleted' when o->>'deleted_at' is not null and n->>'deleted_at' is null then 'Brought back' else 'Changed' end;
    if act='Changed' and d is null then return null; end if; end if;
  insert into history(member_id,who,tbl,row_id,action,changes) values (crm.me(),crm.who(),tg_table_name,(n->>'id')::uuid,act,d); return null; end $$;
do $$ declare t text; begin
  foreach t in array array['companies','people','clients','client_users','price_items','quotes','projects','tasks','checklist','designs','client_asks','monthly_plans','months','dues','expenses'] loop
    execute format('create trigger touch before insert or update on crm.%I for each row execute function crm.touch()',t);
    execute format('create trigger log_it after insert or update on crm.%I for each row execute function crm.log_it()',t); end loop;
  execute 'create trigger log_it after insert or update on crm.receipts for each row execute function crm.log_it()'; end $$;
create function crm.log_setting() returns trigger language plpgsql security definer set search_path=crm,pg_temp as $$ begin
  insert into history(member_id,who,tbl,row_id,action,changes) values (crm.me(),crm.who(),'settings',gen_random_uuid(),'Changed',jsonb_build_object(new.key,jsonb_build_array(old.value,new.value))); return null; end $$;
create trigger log_it after update on crm.settings for each row when (old.value is distinct from new.value) execute function crm.log_setting();

-- save once: the page sends one id per press; the same id gives the same answer and saves nothing twice
create function crm.replay(p_req uuid, p_action text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r requests; begin
  if p_req is null then raise exception 'NEEDS_ID: request id is missing'; end if;
  insert into requests(id,member_id,action) values (p_req,crm.me(),p_action) on conflict do nothing;
  if found then return null; end if;
  select * into r from requests where id=p_req;
  if r.action<>p_action or r.member_id is distinct from crm.me() then raise exception 'BAD_ID: this request id was used for something else'; end if;
  return coalesce(r.result,'{}'::jsonb); end $$;
create function crm.done(p_req uuid, p_result jsonb) returns jsonb language sql security definer set search_path=crm,pg_temp as $$ update requests set result=p_result where id=p_req; select p_result $$;
create function crm.setting_num(k text) returns numeric language sql stable security definer set search_path=crm,pg_temp as $$ select (value#>>'{}')::numeric from settings where key=k $$;
create function crm.next_no(p_kind text, p_year int) returns int language sql security definer set search_path=crm,pg_temp as $$ insert into counters values (p_kind,p_year,1) on conflict (kind,year) do update set last=counters.last+1 returning last $$;
create function crm.check_version(p_now int, p_seen int) returns void language plpgsql immutable set search_path=crm,pg_temp as $$ begin if p_seen is not null and p_now<>p_seen then raise exception 'CHANGED: someone else changed this. Open it again' using errcode='40001'; end if; end $$;
create function crm.queue_email(p_kind text, p_to text, p_subject text, p_body text, p_key text, p_client uuid default null, p_person uuid default null, p_priority int default 5) returns void language sql security definer set search_path=crm,pg_temp as $$
  insert into outbox(kind,to_email,subject,body,dedupe_key,client_id,person_id,priority,created_by) select p_kind,lower(trim(p_to)),p_subject,p_body,p_key,p_client,p_person,p_priority,crm.me() where nullif(trim(p_to),'') is not null on conflict (dedupe_key) do nothing $$;

-- people --------------------------------------------------------------
create function crm.find_person(p_email text, p_phone text) returns crm.people language sql stable security definer set search_path=crm,pg_temp as $$
  select p from people p where p.deleted_at is null and ((nullif(trim(p_email),'') is not null and lower(p.email)=lower(trim(p_email))) or (length(crm.phone_key(p_phone))=10 and p.phone_key=crm.phone_key(p_phone)))
  order by (lower(p.email)=lower(trim(p_email))) desc nulls last, p.created_at limit 1 $$;
create function crm.find_company(p_name text, p_site text) returns uuid language sql stable security definer set search_path=crm,pg_temp as $$
  select id from companies where deleted_at is null and ((crm.site_key(p_site) is not null and site_key=crm.site_key(p_site)) or (lower(name)=lower(trim(p_name)) and (crm.site_key(p_site) is null or site_key is null)))
  order by (site_key=crm.site_key(p_site)) desc nulls last, created_at limit 1 $$;
create function crm.add_person(p_req uuid, d jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$
declare r jsonb; old people; c uuid; own uuid; v_id uuid; src text; begin
  perform crm.need('leads','edit'); r:=crm.replay(p_req,'add_person'); if r is not null then return r; end if;
  src:=coalesce(nullif(d->>'source',''),'Website');
  own:=case when crm.scope('leads','edit')='all' then coalesce(nullif(d->>'owner_id','')::uuid,crm.me()) else crm.me() end;
  old:=crm.find_person(d->>'email',d->>'phone');
  if old.id is not null then raise exception 'ALREADY_THERE: % is already in the list, with %',old.name,coalesce((select name from members where id=old.owner_id),'nobody') using detail=old.id::text; end if;
  if nullif(trim(d->>'company'),'') is not null then c:=crm.find_company(d->>'company',d->>'website');
    if c is null then insert into companies(name,website,city,source,owner_id) values (trim(d->>'company'),nullif(trim(d->>'website'),''),nullif(d->>'city',''),src,own) returning id into c; end if; end if;
  insert into people(company_id,name,job,email,phone,linkedin,stage,source,campaign,owner_id,needs,budget,next_step,next_on) values (c,trim(d->>'name'),nullif(d->>'job',''),nullif(lower(trim(d->>'email')),''),nullif(trim(d->>'phone'),''),nullif(d->>'linkedin',''),coalesce(nullif(d->>'stage',''),'New'),src,nullif(d->>'campaign',''),own,nullif(d->>'needs',''),nullif(d->>'budget',''),nullif(d->>'next_step',''),nullif(d->>'next_on','')::date) returning id into v_id;
  insert into person_sources(person_id,source) values (v_id,src);
  if nullif(trim(d->>'note'),'') is not null then insert into activities(person_id,kind,body,created_by) values (v_id,'Note',trim(d->>'note'),crm.me()); end if;
  return crm.done(p_req,jsonb_build_object('id',v_id,'company_id',c)); end $$;
-- a big file comes in groups of 200 rows. Empty boxes are filled, existing text is never replaced.
create function crm.upload_people(p_req uuid, p_upload uuid, p_file text, p_source text, p_rows jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$
declare r jsonb; x jsonb; old people; c uuid; v uuid; u uploads; f text; a int:=0; fl int:=0; nc int:=0; co int:=0; bad jsonb:='[]'; hit boolean; i int:=0; val text; begin
  perform crm.need('leads','edit'); r:=crm.replay(p_req,'upload_people'); if r is not null then return r; end if;
  if jsonb_array_length(p_rows)>200 then raise exception 'TOO_MANY: send 200 rows at a time'; end if;
  insert into uploads(id,file_name,source,created_by) values (p_upload,p_file,p_source,crm.me()) on conflict (id) do nothing;
  select * into u from uploads where id=p_upload for update;
  if u.created_by is distinct from crm.me() or u.undone_at is not null then raise exception 'NOT_ALLOWED: this upload is closed' using errcode='42501'; end if;
  for x in select * from jsonb_array_elements(p_rows) loop i:=i+1;
    if nullif(trim(x->>'name'),'') is null then
      -- a company with no person yet
      if nullif(trim(x->>'company'),'') is null then bad:=bad||jsonb_build_object('row',i,'why','No name'); continue; end if;
      if crm.find_company(x->>'company',x->>'website') is null then insert into companies(name,website,industry,city,country,size,phone,maps_url,source,owner_id,upload_id) values (trim(x->>'company'),nullif(trim(x->>'website'),''),nullif(x->>'industry',''),nullif(x->>'city',''),nullif(x->>'country',''),nullif(x->>'size',''),nullif(x->>'phone',''),nullif(x->>'maps_url',''),p_source,crm.me(),p_upload); co:=co+1; end if; continue; end if;
    if nullif(trim(x->>'email'),'') is not null and trim(x->>'email') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then bad:=bad||jsonb_build_object('row',i,'why','Email looks wrong'); continue; end if;
    if exists(select 1 from people p where p.do_not_contact and (lower(p.email)=lower(trim(x->>'email')) or (length(crm.phone_key(x->>'phone'))=10 and p.phone_key=crm.phone_key(x->>'phone')))) then nc:=nc+1; continue; end if;
    old:=crm.find_person(x->>'email',x->>'phone'); c:=null;
    if nullif(trim(x->>'company'),'') is not null then c:=crm.find_company(x->>'company',x->>'website');
      if c is null then insert into companies(name,website,industry,city,country,size,source,owner_id,upload_id) values (trim(x->>'company'),nullif(trim(x->>'website'),''),nullif(x->>'industry',''),nullif(x->>'city',''),nullif(x->>'country',''),nullif(x->>'size',''),p_source,crm.me(),p_upload) returning id into c; co:=co+1; end if; end if;
    if old.id is null and c is not null and nullif(trim(x->>'email'),'') is null and nullif(trim(x->>'phone'),'') is null then select * into old from people p where p.deleted_at is null and p.company_id=c and lower(p.name)=lower(trim(x->>'name')) limit 1; end if;
    if old.id is null then
      insert into people(company_id,name,job,email,phone,linkedin,source,campaign,owner_id,needs,budget,upload_id) values (c,trim(x->>'name'),nullif(x->>'job',''),nullif(lower(trim(x->>'email')),''),nullif(trim(x->>'phone'),''),nullif(x->>'linkedin',''),p_source,nullif(x->>'campaign',''),crm.me(),nullif(x->>'needs',''),nullif(x->>'budget',''),p_upload) returning id into v; a:=a+1;
    else v:=old.id; hit:=false;
      foreach f in array array['job','email','phone','linkedin','campaign','needs','budget'] loop val:=nullif(trim(x->>f),''); if f='email' then val:=lower(val); end if;
        if val is not null and (to_jsonb(old)->>f) is null then execute format('update crm.people set %I=$1 where id=$2 and %I is null',f,f) using val,v; insert into upload_fills values (p_upload,v,f,val) on conflict do nothing; hit:=true; end if; end loop;
      if old.company_id is null and c is not null then update people set company_id=c where id=v; insert into upload_fills values (p_upload,v,'company_id',c::text) on conflict do nothing; hit:=true; end if;
      if hit then fl:=fl+1; end if; end if;
    insert into person_sources(person_id,source) values (v,p_source) on conflict do nothing;
  end loop;
  update uploads set rows=rows+jsonb_array_length(p_rows), added=added+a, filled=filled+fl, no_contact=no_contact+nc, companies=companies+co where id=p_upload;
  return crm.done(p_req,jsonb_build_object('added',a,'filled',fl,'no_contact',nc,'companies',co,'problems',bad)); end $$;
-- undo takes away only what nobody has worked on since
create function crm.undo_upload(p_req uuid, p_upload uuid) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$
declare r jsonb; u uploads; n int; f upload_fills; k int; begin
  perform crm.need('leads','edit'); r:=crm.replay(p_req,'undo_upload'); if r is not null then return r; end if;
  select * into u from uploads where id=p_upload for update;
  if u.id is null or not (u.created_by=crm.me() or crm.has_role('super_admin')) then raise exception 'NOT_ALLOWED: only the person who added this file can undo it' using errcode='42501'; end if;
  if u.undone_at is not null then raise exception 'DONE_ALREADY: this file was already undone'; end if;
  for f in select * from upload_fills where upload_id=p_upload loop execute format('update crm.people set %I=null where id=$1 and %I::text=$2',f.field,f.field) using f.person_id,f.value; end loop;
  update people p set deleted_at=now() where upload_id=p_upload and deleted_at is null and version=1 and not exists(select 1 from activities a where a.person_id=p.id) and not exists(select 1 from quotes q where q.person_id=p.id); get diagnostics n=row_count;
  update companies c set deleted_at=now() where upload_id=p_upload and deleted_at is null and version=1 and not exists(select 1 from people p where p.company_id=c.id and p.deleted_at is null);
  select count(*) into k from people where upload_id=p_upload and deleted_at is null;
  update uploads set undone_at=now(), undone_by=crm.me() where id=p_upload;
  return crm.done(p_req,jsonb_build_object('removed',n,'kept',k)); end $$;

-- quotes ----------------------------------------------------------------
create function crm.save_quote(p_req uuid, p_id uuid, p_seen int, d jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$
declare r jsonb; q quotes; qid uuid; it jsonb; pr price_items; admin boolean:=crm.has_role('super_admin'); dp numeric:=coalesce((d->>'discount_pct')::numeric,0); lst numeric:=0; onc numeric; g numeric; gp numeric; mon numeric:=0; left_ numeric; sh numeric:=0; n int; i int:=0; am numeric; no_ text; rev int:=1; per people; own uuid; price_ numeric; bill_ text; name_ text; qty_ int; st text; begin
  perform crm.need('quotes','edit'); r:=crm.replay(p_req,'save_quote'); if r is not null then return r; end if;
  if coalesce(jsonb_array_length(d->'items'),0)=0 then raise exception 'EMPTY: add at least one item'; end if;
  if p_id is not null then select * into q from quotes where id=p_id and deleted_at is null for update;
    if q.id is null or not (crm.scope('quotes','edit')='all' or q.owner_id=crm.me() or q.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this is not your quote' using errcode='42501'; end if;
    perform crm.check_version(q.version,p_seen);
    if q.status in ('Accepted','Replaced') then raise exception 'LOCKED: this quote is already %',lower(q.status); end if; end if;
  select * into per from people where id=coalesce(nullif(d->>'person_id','')::uuid,q.person_id) and deleted_at is null;
  if per.id is null and nullif(d->>'client_id','') is null and q.client_id is null then raise exception 'NO_PERSON: choose who the quote is for'; end if;
  if per.id is not null and not (crm.scope('leads','edit')='all' or per.owner_id=crm.me() or per.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this person belongs to someone else' using errcode='42501'; end if;
  if nullif(d->>'client_id','') is not null and not (crm.scope('clients','see')='all' or crm.my_client((d->>'client_id')::uuid,'see')) then raise exception 'NOT_ALLOWED: this client belongs to someone else' using errcode='42501'; end if;
  if dp<0 or dp>crm.setting_num('discount_max_pct') then raise exception 'DISCOUNT: the largest discount is %',crm.setting_num('discount_max_pct')||' percent'; end if;
  if dp>crm.setting_num('discount_free_pct') and nullif(trim(d->>'discount_reason'),'') is null then raise exception 'REASON: write why this discount is needed'; end if;
  st:=case when dp>crm.setting_num('discount_free_pct') and not admin then 'Needs approval' else 'Draft' end;
  gp:=crm.setting_num('gst_pct'); own:=coalesce(q.owner_id,crm.me());
  if p_id is null or q.status in ('Sent','Seen','Wants a change','Expired','Lost') then
    if p_id is null then no_:='ADS'||to_char(crm.today(),'DDMMYY')||lpad(crm.next_no('quote',0)::text,4,'0'); else no_:=q.number; select max(revision)+1 into rev from quotes where number=q.number; update quotes set status='Replaced' where id=q.id; end if;
    insert into quotes(number,revision,title,person_id,company_id,client_id,owner_id,status) values (no_,rev,coalesce(nullif(trim(d->>'title'),''),q.title,'Quote'),per.id,per.company_id,coalesce(nullif(d->>'client_id','')::uuid,q.client_id),own,st) returning id into qid;
  else qid:=q.id; no_:=q.number; rev:=q.revision; delete from quote_items where quote_id=qid; delete from quote_parts where quote_id=qid; end if;
  for it in select * from jsonb_array_elements(d->'items') loop i:=i+1; pr:=null; qty_:=coalesce((it->>'qty')::int,1);
    if nullif(it->>'price_item_id','') is not null then select * into pr from price_items where id=(it->>'price_item_id')::uuid and deleted_at is null; end if;
    if pr.id is null and not admin then raise exception 'PRICE_LIST: choose items from the price list'; end if;
    price_:=pr.price; bill_:=pr.billing; name_:=pr.name;
    if admin then price_:=coalesce(nullif(it->>'unit_price','')::numeric,price_); bill_:=coalesce(bill_,it->>'billing','One-time'); name_:=coalesce(nullif(trim(it->>'name'),''),name_); end if;
    if price_ is null or price_<0 or name_ is null then raise exception 'ITEM: item % needs a name and a price',i; end if;
    if nullif(it->>'unit_price','') is not null and (it->>'unit_price')::numeric<>price_ then raise exception 'PRICE_CHANGED: % now costs %',name_,price_; end if;
    insert into quote_items(quote_id,price_item_id,name,billing,qty,unit_price,sort) values (qid,pr.id,name_,bill_,qty_,price_,i);
    if bill_='Monthly' then mon:=mon+price_*qty_; else lst:=lst+price_*qty_; end if; end loop;
  onc:=lst-round(lst*dp/100); g:=round(onc*gp/100); left_:=onc+g;
  if left_>0 then
    if coalesce(jsonb_array_length(d->'parts'),0)=0 then d:=d||'{"parts":[{"name":"To start","share":25,"gate":"Start"},{"name":"Design approved","share":50,"gate":"Build"},{"name":"Before launch","share":25,"gate":"Support"}]}'; end if;
    n:=jsonb_array_length(d->'parts'); i:=0;
    for it in select * from jsonb_array_elements(d->'parts') loop i:=i+1; sh:=sh+(it->>'share')::numeric; if (it->>'share')::numeric<=0 or (it->>'gate') not in ('None','Start','Build','Support') then raise exception 'PARTS: check the payment parts'; end if;
      am:=case when i=n then left_ else round((onc+g)*(it->>'share')::numeric/100) end; left_:=left_-am;
      if am<=0 then raise exception 'PARTS: part % is too small',i; end if;
      insert into quote_parts values (qid,i,it->>'name',(it->>'share')::numeric,am,it->>'gate'); end loop;
    if sh<>100 then raise exception 'PARTS: the parts must add up to 100 percent, not %',sh; end if; end if;
  update quotes set title=coalesce(nullif(trim(d->>'title'),''),title), person_id=coalesce(per.id,person_id), company_id=coalesce(per.company_id,company_id), status=st, discount_pct=dp, discount_reason=nullif(trim(d->>'discount_reason'),''), discount_ok_by=case when admin and dp>0 then crm.me() end, gst_pct=gp, list_once=lst, once=onc, gst=g, total=onc+g, monthly=mon, notes=nullif(d->>'notes',''), plan=coalesce((select string_agg(trim_scale(share)::text,' / ' order by seq) from quote_parts where quote_id=qid),'Monthly') where id=qid returning * into q;
  return crm.done(p_req,jsonb_build_object('id',qid,'number',no_,'revision',rev,'status',q.status,'total',q.total,'monthly',mon,'version',q.version)); end $$;
create function crm.approve_quote(p_req uuid, p_id uuid) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'approve_quote'); if r is not null then return r; end if;
  update quotes set status='Draft', discount_ok_by=crm.me() where id=p_id and status='Needs approval'; if not found then raise exception 'NOT_WAITING: this quote is not waiting for approval'; end if;
  return crm.done(p_req,'{"ok":true}'); end $$;
create function crm.send_quote(p_req uuid, p_id uuid, p_seen int, p_link_hash text, p_subject text, p_body text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; q quotes; mail text; begin
  perform crm.need('quotes','edit'); r:=crm.replay(p_req,'send_quote'); if r is not null then return r; end if;
  select * into q from quotes where id=p_id and deleted_at is null for update;
  if q.id is null or not (crm.scope('quotes','edit')='all' or q.owner_id=crm.me() or q.created_by=crm.me()) then raise exception 'NOT_ALLOWED: this is not your quote' using errcode='42501'; end if;
  perform crm.check_version(q.version,p_seen);
  if q.status='Needs approval' then raise exception 'NEEDS_APPROVAL: the discount must be approved first'; end if;
  if q.status not in ('Draft','Sent','Seen') then raise exception 'LOCKED: this quote is %',lower(q.status); end if;
  if length(coalesce(p_link_hash,''))<32 then raise exception 'LINK: the private link is missing'; end if;
  select coalesce(p.email,c.email) into mail from (select 1) z left join people p on p.id=q.person_id left join clients c on c.id=q.client_id;
  if mail is null then raise exception 'NO_EMAIL: add an email first'; end if;
  update quotes set status='Sent', sent_at=now(), valid_until=crm.today()+crm.setting_num('quote_valid_days')::int, link_hash=p_link_hash where id=q.id;
  update people set stage='Quote sent', last_contacted_on=crm.today() where id=q.person_id and stage not in ('Won','Quote sent');
  perform crm.queue_email('Quote',mail,p_subject,p_body,'quote:'||p_req,q.client_id,q.person_id,1);
  return crm.done(p_req,jsonb_build_object('valid_until',crm.today()+crm.setting_num('quote_valid_days')::int)); end $$;
create function crm.open_quote_link(p_hash text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare q quotes; begin
  select * into q from quotes where link_hash=p_hash and deleted_at is null; if q.id is null then return null; end if;
  if q.status='Replaced' then return jsonb_build_object('state','replaced'); end if;
  if q.status in ('Sent','Seen') and q.valid_until<crm.today() then return jsonb_build_object('state','expired','number',q.number); end if;
  if q.status in ('Sent','Seen') then update quotes set status='Seen', seen_at=coalesce(seen_at,now()), seen_count=seen_count+1 where id=q.id returning * into q; end if;
  return jsonb_build_object('state',case when q.status='Accepted' then 'accepted' when q.status='Seen' then 'open' else 'closed' end,'number',q.number,'revision',q.revision,'title',q.title,'list_once',q.list_once,'discount_pct',q.discount_pct,'once',q.once,'gst_pct',q.gst_pct,'gst',q.gst,'total',q.total,'monthly',q.monthly,'valid_until',q.valid_until,
    'items',(select jsonb_agg(jsonb_build_object('name',name,'billing',billing,'qty',qty,'amount',amount) order by sort) from quote_items where quote_id=q.id),'parts',(select jsonb_agg(jsonb_build_object('name',name,'share',share,'amount',amount) order by seq) from quote_parts where quote_id=q.id)); end $$;
-- the client says yes: one step makes the client, project, payments and content list. Pressing twice changes nothing.
create function crm.accept_quote(p_hash text, p_name text, p_email text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare q quotes; per people; co companies; c uuid; pj uuid; mp uuid; begin
  select * into q from quotes where link_hash=p_hash and deleted_at is null for update;
  if q.id is null then raise exception 'BAD_LINK: this link does not work'; end if;
  if q.status='Accepted' then return jsonb_build_object('number',q.number,'again',true); end if;
  if q.status not in ('Sent','Seen') then raise exception 'CLOSED: this quote is not open any more'; end if;
  if q.valid_until<crm.today() then update quotes set status='Expired' where id=q.id; return jsonb_build_object('number',q.number,'expired',true); end if;
  if length(trim(coalesce(p_name,'')))<2 then raise exception 'NAME: write your full name'; end if;
  perform set_config('crm.client_name',trim(p_name),true);
  select * into per from people where id=q.person_id; select * into co from companies where id=q.company_id; c:=q.client_id;
  if c is null then select id into c from clients where person_id=per.id and deleted_at is null limit 1; end if;
  if c is null then insert into clients(code,business,person,email,phone,city,country,source,sold_by,person_id,company_id) values ('C'||lpad(crm.next_no('client',0)::text,4,'0'),coalesce(co.name,per.name),per.name,per.email,per.phone,co.city,coalesce(co.country,'India'),per.source,q.owner_id,per.id,co.id) returning id into c;
    if per.email is not null then insert into client_users(client_id,email,name,phone,main_approver) values (c,lower(per.email),per.name,per.phone,true); end if;
  else update clients set status='Active' where id=c; end if;
  update quotes set status='Accepted', accepted_at=now(), accepted_by=trim(p_name)||coalesce(' ('||nullif(trim(p_email),'')||')',''), client_id=c where id=q.id;
  update people set stage='Won', lost_reason=null where id=per.id;
  if q.total>0 then
    insert into projects(client_id,quote_id,name,design_limit) values (c,q.id,q.title,crm.setting_num('design_rounds')::int) returning id into pj;
    insert into dues(client_id,project_id,quote_id,name,share,amount,gate,due_on) select c,pj,q.id,name,share,amount,gate,case when gate='Start' then crm.today() end from quote_parts where quote_id=q.id order by seq;
    insert into checklist(project_id,name,owner,step,sort) select pj,x.n,x.o,x.s,x.i from (values ('Business details, GST number and registered address','Client','Content',1),('Logo, brand colours and photos','Client','Content',2),('Product list with names, prices, stock and photos','Client','Content',3),('Policy answers: returns, delivery, COD','Client','Content',4),('Payment gateway account made and papers sent','Client','Launch',5),('Store tested on phone and computer','Us','Launch',6),('One real test order paid and refunded','Us','Launch',7),('Domain connected','Us','Launch',8)) x(n,o,s,i); end if;
  if q.monthly>0 then insert into monthly_plans(client_id,quote_id,name,amount,starts_on) values (c,q.id,q.title,q.monthly+round(q.monthly*q.gst_pct/100),crm.today()) returning id into mp; end if;
  return jsonb_build_object('number',q.number,'client_id',c,'project_id',pj,'plan_id',mp); end $$;

-- money ------------------------------------------------------------------
create function crm.need_money() returns void language plpgsql stable set search_path=crm,pg_temp as $$ begin if crm.scope('money','edit')<>'all' then raise exception 'NOT_ALLOWED: your role cannot change payments' using errcode='42501'; end if; end $$;
create function crm.make_invoice(p_receipt uuid, p_number text) returns text language plpgsql security definer set search_path=crm,pg_temp as $$ declare r receipts; no_ text; y int:=extract(year from crm.today()); begin
  perform crm.need_money(); select * into r from receipts where id=p_receipt for update;
  if r.id is null or r.cancelled_at is not null then raise exception 'CANCELLED: this payment is cancelled'; end if;
  select number into no_ from invoices where receipt_id=r.id and status<>'Cancelled'; if no_ is not null then return no_; end if;
  if nullif(trim(p_number),'') is not null then no_:=trim(p_number); if exists(select 1 from invoices where number=no_) then raise exception 'NUMBER_USED: invoice % is already there',no_; end if;
  else loop no_:='INV-'||y||'-'||lpad(crm.next_no('invoice',y)::text,4,'0'); exit when not exists(select 1 from invoices where number=no_); end loop; end if;
  insert into invoices(number,receipt_id,client_id,paid_on,amount) values (no_,r.id,r.client_id,r.received_on,r.amount); return no_; end $$;
create function crm.add_due(p_req uuid, p_client uuid, p_project uuid, p_name text, p_amount numeric, p_due date) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; v uuid; begin
  perform crm.need_money(); r:=crm.replay(p_req,'add_due'); if r is not null then return r; end if;
  if p_project is not null and not exists(select 1 from projects where id=p_project and client_id=p_client) then raise exception 'WRONG_CLIENT: this project belongs to another client'; end if;
  insert into dues(client_id,project_id,name,amount,due_on) values (p_client,p_project,trim(p_name),p_amount,p_due) returning id into v; return crm.done(p_req,jsonb_build_object('id',v)); end $$;
create function crm.record_payment(p_req uuid, d jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$
declare r jsonb; x jsonb; du dues; rid uuid; tot numeric:=0; amt numeric:=(d->>'amount')::numeric; cl uuid:=(d->>'client_id')::uuid; dt date:=(d->>'received_on')::date; ref text:=nullif(trim(d->>'reference'),''); same receipts; inv text; ch text:=coalesce(d->>'invoice','now'); begin
  perform crm.need_money(); r:=crm.replay(p_req,'record_payment'); if r is not null then return r; end if;
  perform 1 from clients where id=cl and deleted_at is null for update; if not found then raise exception 'NO_CLIENT: choose the client'; end if;
  if amt is null or amt<=0 or amt<>round(amt) then raise exception 'AMOUNT: write the amount in whole rupees'; end if;
  if dt is null or dt>crm.today() then raise exception 'DATE: the date cannot be in the future'; end if;
  if not coalesce((d->>'sure')::boolean,false) then select * into same from receipts where client_id=cl and cancelled_at is null and ((ref is not null and lower(reference)=lower(ref)) or (amount=amt and abs(received_on-dt)<=3)) limit 1;
    if same.id is not null then raise exception 'MAYBE_TWICE: a payment of % on % is already saved',same.amount,to_char(same.received_on,'DD Mon YYYY') using detail=same.id::text; end if; end if;
  insert into receipts(client_id,amount,received_on,method,reference,invoice_choice,recorded_by) values (cl,amt,dt,d->>'method',ref,ch,crm.me()) returning id into rid;
  for x in select * from jsonb_array_elements(coalesce(d->'parts','[]')) loop
    select * into du from dues where id=(x->>'due_id')::uuid for update;
    if du.id is null or du.client_id<>cl or du.cancelled_at is not null then raise exception 'PART: this part does not belong to the client'; end if;
    if (x->>'amount')::numeric<=0 or (x->>'amount')::numeric>du.amount-du.paid then raise exception 'TOO_MUCH: only % is left for %',du.amount-du.paid,du.name; end if;
    update dues set paid=paid+(x->>'amount')::numeric, client_says_paid_at=null where id=du.id; insert into receipt_parts values (rid,du.id,(x->>'amount')::numeric); tot:=tot+(x->>'amount')::numeric;
    if du.gate='Start' and du.paid+(x->>'amount')::numeric>=du.amount then update projects set started_on=coalesce(started_on,dt) where id=du.project_id; end if;
    if du.month_id is not null and du.paid+(x->>'amount')::numeric>=du.amount then update months set paused=false where id=du.month_id; end if; end loop;
  if tot>amt then raise exception 'SPLIT: the parts are more than the money received'; end if;
  update receipts set advance=amt-tot where id=rid and amt>tot;
  if ch='has' and nullif(trim(d->>'invoice_number'),'') is null then raise exception 'NUMBER: write the invoice number'; end if;
  if ch in ('now','has') then inv:=crm.make_invoice(rid,case when ch='has' then d->>'invoice_number' end); end if;
  return crm.done(p_req,jsonb_build_object('id',rid,'invoice',inv,'advance',amt-tot)); end $$;
create function crm.use_advance(p_req uuid, p_receipt uuid, p_due uuid, p_amount numeric) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; rc receipts; du dues; begin
  perform crm.need_money(); r:=crm.replay(p_req,'use_advance'); if r is not null then return r; end if;
  select * into rc from receipts where id=p_receipt for update; select * into du from dues where id=p_due for update;
  if rc.cancelled_at is not null or du.cancelled_at is not null or rc.client_id is distinct from du.client_id then raise exception 'PART: this part does not belong to the client'; end if;
  if p_amount<=0 or p_amount>rc.advance or p_amount>du.amount-du.paid then raise exception 'TOO_MUCH: check the amount'; end if;
  update receipts set advance=advance-p_amount where id=rc.id; update dues set paid=paid+p_amount where id=du.id;
  insert into receipt_parts values (rc.id,du.id,p_amount) on conflict (receipt_id,due_id) do update set amount=receipt_parts.amount+excluded.amount;
  if du.paid+p_amount>=du.amount then if du.gate='Start' then update projects set started_on=coalesce(started_on,crm.today()) where id=du.project_id; end if; update months set paused=false where id=du.month_id; end if;
  return crm.done(p_req,'{"ok":true}'); end $$;
create function crm.cancel_payment(p_req uuid, p_receipt uuid, p_reason text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; rc receipts; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'cancel_payment'); if r is not null then return r; end if;
  if nullif(trim(p_reason),'') is null then raise exception 'REASON: write why'; end if;
  select * into rc from receipts where id=p_receipt for update; if rc.id is null or rc.cancelled_at is not null then raise exception 'DONE_ALREADY: this payment is already cancelled'; end if;
  update dues d set paid=d.paid-p.amount from receipt_parts p where p.receipt_id=rc.id and p.due_id=d.id;
  update receipts set cancelled_at=now(), cancelled_by=crm.me(), cancel_reason=trim(p_reason) where id=rc.id; update invoices set status='Cancelled' where receipt_id=rc.id;
  return crm.done(p_req,'{"ok":true}'); end $$;
create function crm.add_client(p_req uuid, d jsonb) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; v uuid; code_ text; begin
  if not crm.has_role('accounts') then perform crm.need_admin(); end if; r:=crm.replay(p_req,'add_client'); if r is not null then return r; end if;
  if not coalesce((d->>'sure')::boolean,false) and exists(select 1 from clients where deleted_at is null and (lower(business)=lower(trim(d->>'business')) or lower(email)=lower(trim(d->>'email')) or (length(crm.phone_key(d->>'phone'))=10 and crm.phone_key(phone)=crm.phone_key(d->>'phone')))) then raise exception 'ALREADY_THERE: this client is already saved'; end if;
  code_:='C'||lpad(crm.next_no('client',0)::text,4,'0');
  insert into clients(code,business,person,email,phone,city,state,address,gstin,status,since,source,is_older) values (code_,trim(d->>'business'),trim(d->>'person'),nullif(lower(trim(d->>'email')),''),nullif(trim(d->>'phone'),''),nullif(d->>'city',''),nullif(d->>'state',''),nullif(d->>'address',''),nullif(upper(trim(d->>'gstin')),''),coalesce(nullif(d->>'status',''),'Past'),coalesce(nullif(d->>'since','')::date,crm.today()),nullif(d->>'source',''),true) returning id into v;
  return crm.done(p_req,jsonb_build_object('id',v,'code',code_)); end $$;

-- projects -----------------------------------------------------------------
create function crm.gate_open(p_project uuid, p_gate text) returns boolean language sql stable security definer set search_path=crm,pg_temp as $$ select not exists(select 1 from dues where project_id=p_project and gate=p_gate and cancelled_at is null and paid<amount) $$;
create function crm.move_project(p_req uuid, p_id uuid, p_seen int, p_to text, p_reason text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$
declare r jsonb; p projects; o text[]:=array['Content','Design','Build','Approve','Launch','Support','Closed']; a int; b int; why text; begin
  perform crm.need('projects','edit'); r:=crm.replay(p_req,'move_project'); if r is not null then return r; end if;
  select * into p from projects where id=p_id and deleted_at is null for update;
  if p.id is null or not (crm.scope('projects','edit')='all' or p.lead_id=crm.me()) then raise exception 'NOT_ALLOWED: this is not your project' using errcode='42501'; end if;
  perform crm.check_version(p.version,p_seen); a:=array_position(o,p.stage); b:=array_position(o,p_to);
  if a is null or b is null or a=b then raise exception 'STAGE: choose another stage'; end if;
  if b>a then
    if b>a+1 then why:='Go one stage at a time';
    elsif not crm.gate_open(p.id,'Start') then why:='The first payment is not in yet';
    elsif p_to='Design' and exists(select 1 from checklist where project_id=p.id and step='Content' and status not in ('Done','Not needed') and deleted_at is null) then why:='Some content is still missing';
    elsif p_to='Build' and exists(select 1 from (select distinct on (name) status from designs where project_id=p.id and deleted_at is null order by name,revision desc) z where status<>'Approved') then why:='The design is not approved yet';
    elsif p_to='Build' and not exists(select 1 from designs where project_id=p.id and deleted_at is null) then why:='No design was sent yet';
    elsif p_to='Build' and not crm.gate_open(p.id,'Build') then why:='The second payment is not in yet';
    elsif p_to='Launch' and exists(select 1 from tasks where project_id=p.id and before_launch and status<>'Done' and deleted_at is null) then why:='Some launch tasks are not done';
    elsif p_to='Support' and exists(select 1 from checklist where project_id=p.id and status not in ('Done','Not needed') and deleted_at is null) then why:='The launch list is not complete';
    elsif p_to='Support' and not crm.gate_open(p.id,'Support') then why:='The last payment is not in yet'; end if;
    if why is not null and not (crm.has_role('super_admin') and nullif(trim(p_reason),'') is not null) then raise exception 'WAIT: %',why; end if;
  elsif nullif(trim(p_reason),'') is null then raise exception 'REASON: write why it goes back'; end if;
  update projects set stage=p_to, stage_since=crm.today(), support_ends=case when p_to='Support' then crm.today()+crm.setting_num('free_fix_days')::int else support_ends end, waiting_for=case when p_to in ('Content','Approve') then 'Client' else 'Us' end where id=p.id;
  -- payments that become due with the stage
  update dues set due_on=crm.today() where project_id=p.id and cancelled_at is null and due_on is null and gate=case p_to when 'Design' then 'Build' when 'Launch' then 'Support' end and p_to='Launch';
  if nullif(trim(p_reason),'') is not null then insert into history(member_id,who,tbl,row_id,action,changes) values (crm.me(),crm.who(),'projects',p.id,'Reason',jsonb_build_object('reason',trim(p_reason),'skipped',why)); end if;
  return crm.done(p_req,jsonb_build_object('stage',p_to,'version',p.version+1)); end $$;
create function crm.set_project_lead(p_req uuid, p_id uuid, p_lead uuid) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'set_project_lead'); if r is not null then return r; end if;
  if p_lead is not null and not exists(select 1 from member_roles x join members m on m.id=x.member_id and m.status<>'Off' where x.member_id=p_lead and x.role in ('project_lead','super_admin')) then raise exception 'ROLE: this person is not a project lead'; end if;
  update projects set lead_id=p_lead where id=p_id; return crm.done(p_req,'{"ok":true}'); end $$;
create function crm.cancel_project(p_req uuid, p_id uuid, p_reason text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'cancel_project'); if r is not null then return r; end if;
  if nullif(trim(p_reason),'') is null then raise exception 'REASON: write why'; end if;
  update projects set stage='Cancelled', stage_since=crm.today(), pause_reason=trim(p_reason) where id=p_id and stage<>'Cancelled'; if not found then raise exception 'DONE_ALREADY: this project is already cancelled'; end if;
  update dues set cancelled_at=now(), cancel_reason=trim(p_reason) where project_id=p_id and paid=0 and cancelled_at is null; return crm.done(p_req,'{"ok":true}'); end $$;
-- run once a day: next month opens by itself, unpaid months pause, old quotes expire
create function crm.daily() returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare m date:=date_trunc('month',crm.today())::date; p monthly_plans; v uuid; n int:=0; e int; begin
  if crm.me() is not null then perform crm.need_admin(); end if;
  for p in select * from monthly_plans where deleted_at is null and starts_on<=crm.today() and (stops_after is null or stops_after>=m) loop
    insert into months(plan_id,month,paused) values (p.id,m,true) on conflict (plan_id,month) do nothing returning id into v;
    if v is not null then insert into dues(client_id,quote_id,month_id,name,amount,due_on) values (p.client_id,p.quote_id,v,p.name||', '||to_char(m,'FMMonth YYYY'),p.amount,greatest(m,p.starts_on)); n:=n+1; end if; v:=null; end loop;
  update quotes set status='Expired' where status in ('Sent','Seen') and valid_until<crm.today(); get diagnostics e=row_count;
  delete from requests where at<now()-interval '30 days';
  return jsonb_build_object('months_opened',n,'quotes_expired',e); end $$;

-- delete, bring back, team -------------------------------------------------
create function crm.remove_row(p_tbl text, p_id uuid) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare j jsonb; ar text; ok boolean; begin
  ar:=case p_tbl when 'companies' then 'leads' when 'people' then 'leads' when 'quotes' then 'quotes' when 'tasks' then 'tasks' when 'checklist' then 'projects' when 'expenses' then 'expenses' when 'price_items' then 'admin' when 'clients' then 'admin' when 'client_users' then 'admin' when 'projects' then 'admin' end;
  if ar is null then raise exception 'NEVER: this can only be cancelled, not deleted'; end if;
  execute format('select to_jsonb(t) from crm.%I t where id=$1 and deleted_at is null for update',p_tbl) into j using p_id; if j is null then raise exception 'GONE: this is already deleted'; end if;
  ok:=crm.has_role('super_admin') or (ar<>'admin' and (crm.scope(ar,'edit')='all' or (crm.scope(ar,'edit')='own' and (j->>'owner_id'=crm.me()::text or j->>'created_by'=crm.me()::text or (j ? 'project_id' and crm.my_project((j->>'project_id')::uuid,'edit'))))));
  if not ok then raise exception 'NOT_ALLOWED: your role cannot delete this' using errcode='42501'; end if;
  if p_tbl='quotes' and j->>'status'='Accepted' then raise exception 'NEVER: an accepted quote stays'; end if;
  if p_tbl='people' and exists(select 1 from clients where person_id=p_id and deleted_at is null) then raise exception 'NEVER: this person is a client'; end if;
  if p_tbl='clients' and (exists(select 1 from receipts where client_id=p_id) or exists(select 1 from projects where client_id=p_id and deleted_at is null)) then raise exception 'NEVER: this client has payments or projects'; end if;
  if p_tbl='projects' and exists(select 1 from dues where project_id=p_id) then raise exception 'NEVER: cancel this project, it has payments'; end if;
  execute format('update crm.%I set deleted_at=now() where id=$1',p_tbl) using p_id; end $$;
create function crm.bring_back(p_tbl text, p_id uuid) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare j jsonb; begin
  if p_tbl not in ('companies','people','quotes','tasks','checklist','expenses','price_items','clients','client_users','projects') then raise exception 'NOT_ALLOWED: this cannot be brought back'; end if;
  execute format('select to_jsonb(t) from crm.%I t where id=$1 and deleted_at is not null for update',p_tbl) into j using p_id; if j is null then raise exception 'GONE: nothing to bring back'; end if;
  if crm.me() is null or not (crm.has_role('super_admin') or j->>'deleted_by'=crm.me()::text) then raise exception 'NOT_ALLOWED: only the person who deleted it, or the super admin' using errcode='42501'; end if;
  if (j->>'deleted_at')::timestamptz<now()-interval '30 days' then raise exception 'TOO_LATE: 30 days are over'; end if;
  if p_tbl='people' and (crm.find_person(j->>'email',null)).id is not null then raise exception 'ALREADY_THERE: someone added this email again'; end if;
  execute format('update crm.%I set deleted_at=null where id=$1',p_tbl) using p_id; end $$;
create function crm.save_member(p_req uuid, p_id uuid, p_name text, p_email text, p_roles text[]) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; v uuid:=p_id; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'save_member'); if r is not null then return r; end if; lock table member_roles in share row exclusive mode;
  if coalesce(array_length(p_roles,1),0)=0 then raise exception 'ROLE: choose at least one role'; end if;
  if v is null then if exists(select 1 from members where lower(email)=lower(trim(p_email))) then raise exception 'ALREADY_THERE: this email is already in the team'; end if;
    insert into members(email,name) values (lower(trim(p_email)),trim(p_name)) returning id into v; else update members set name=trim(p_name), session_version=session_version+1 where id=v; end if;
  delete from member_roles where member_id=v; insert into member_roles select v,unnest(p_roles) on conflict do nothing;
  if not exists(select 1 from member_roles x join members m on m.id=x.member_id where x.role='super_admin' and m.status='Active') then raise exception 'LAST_ADMIN: there must be one super admin'; end if;
  insert into history(member_id,who,tbl,row_id,action,changes) values (crm.me(),crm.who(),'members',v,case when p_id is null then 'Added' else 'Changed' end,jsonb_build_object('name',p_name,'roles',p_roles));
  return crm.done(p_req,jsonb_build_object('id',v)); end $$;
-- a person leaves: access stops at once and the open work moves to someone else
create function crm.remove_member(p_req uuid, p_id uuid, p_give_to uuid) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; a int; b int; c int; g int; begin
  perform crm.need_admin(); r:=crm.replay(p_req,'remove_member'); if r is not null then return r; end if; lock table member_roles in share row exclusive mode;
  if p_id=p_give_to or not exists(select 1 from members where id=p_give_to and status='Active') then raise exception 'GIVE_TO: choose who takes over the work'; end if;
  update members set status='Off', session_version=session_version+1 where id=p_id;
  if not exists(select 1 from member_roles x join members m on m.id=x.member_id where x.role='super_admin' and m.status='Active') then raise exception 'LAST_ADMIN: there must be one super admin'; end if;
  update people set owner_id=p_give_to where owner_id=p_id and deleted_at is null; get diagnostics a=row_count; update companies set owner_id=p_give_to where owner_id=p_id;
  update quotes set owner_id=p_give_to where owner_id=p_id; update clients set sold_by=p_give_to where sold_by=p_id;
  update projects set lead_id=p_give_to where lead_id=p_id and stage not in ('Closed','Cancelled'); get diagnostics b=row_count; update monthly_plans set lead_id=p_give_to where lead_id=p_id;
  update tasks set assignee_id=p_give_to where assignee_id=p_id and status<>'Done'; get diagnostics c=row_count; delete from project_members where member_id=p_id;
  insert into history(member_id,who,tbl,row_id,action,changes) values (crm.me(),crm.who(),'members',p_id,'Removed',jsonb_build_object('given_to',p_give_to));
  return crm.done(p_req,jsonb_build_object('people',a,'projects',b,'tasks',c)); end $$;

-- email line: the sender asks for the next few, sends them, then reports back -------
create function crm.take_emails(p_n int) returns setof crm.outbox language plpgsql security definer set search_path=crm,pg_temp as $$ declare room int; begin
  if crm.me() is not null then raise exception 'NOT_ALLOWED: only the sender does this' using errcode='42501'; end if; perform pg_advisory_xact_lock(7201);
  update outbox set status='Waiting' where status='Sending' and send_after<now()-interval '15 minutes' and tries<3;
  update outbox o set status='Stopped', last_error='Do not contact' from people p where o.status='Waiting' and o.kind='Outreach' and p.id=o.person_id and p.do_not_contact;
  select crm.setting_num('emails_per_day')-count(*) into room from outbox where status in ('Sent','Sending') and coalesce(sent_at,send_after)>=(crm.today()::timestamp at time zone 'Asia/Kolkata');
  return query update outbox set status='Sending', tries=tries+1, send_after=now() where id in (select id from outbox where status='Waiting' and send_after<=now() order by priority,created_at limit greatest(0,least(p_n,room)) for update skip locked) returning *; end $$;
create function crm.email_result(p_id uuid, p_ok boolean, p_error text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ begin
  if crm.me() is not null then raise exception 'NOT_ALLOWED: only the sender does this' using errcode='42501'; end if;
  update outbox set status=case when p_ok then 'Sent' when tries>=3 then 'Failed' else 'Waiting' end, sent_at=case when p_ok then now() end, last_error=left(p_error,300), send_after=case when p_ok then send_after else now()+interval '10 minutes'*tries end where id=p_id and status='Sending'; end $$;

-- client portal: every function works only for the client who is signed in -----------
create function crm.portal_sign_in(p_email text, p_client uuid default null) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare u client_users; begin
  select cu.* into u from client_users cu join clients c on c.id=cu.client_id and c.deleted_at is null where lower(cu.email)=lower(trim(p_email)) and cu.status='Active' and cu.deleted_at is null and (p_client is null or cu.client_id=p_client) order by c.since desc limit 1;
  perform set_config('crm.member','',true); perform set_config('crm.client_user',coalesce(u.id::text,''),true); perform set_config('crm.client_name',coalesce(u.name,''),true);
  if u.id is null then return null; end if; update client_users set last_seen_at=now() where id=u.id and (last_seen_at is null or last_seen_at<now()-interval '1 hour');
  return jsonb_build_object('id',u.id,'client_id',u.client_id,'name',u.name,'main_approver',u.main_approver,'session_version',u.session_version); end $$;
create function crm.portal_user() returns crm.client_users language plpgsql stable security definer set search_path=crm,pg_temp as $$ declare u client_users; begin select * into u from client_users where id=nullif(current_setting('crm.client_user',true),'')::uuid and status='Active' and deleted_at is null; if u.id is null then raise exception 'NOT_ALLOWED: sign in first' using errcode='42501'; end if; return u; end $$;
create function crm.portal_home() returns jsonb language plpgsql stable security definer set search_path=crm,pg_temp as $$ declare u client_users:=crm.portal_user(); begin return jsonb_build_object(
  'client',(select jsonb_build_object('business',business,'drive_url',drive_url) from clients where id=u.client_id),
  'projects',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'stage',p.stage,'launch_on',p.launch_on,'note',p.friday_note,'rounds_used',p.design_rounds,'rounds_free',p.design_limit,'support_ends',p.support_ends,
     'needed',(select coalesce(jsonb_agg(jsonb_build_object('id',k.id,'name',k.name,'status',k.status) order by k.sort),'[]') from checklist k where k.project_id=p.id and k.owner='Client' and k.deleted_at is null),
     'designs',(select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'name',g.name,'revision',g.revision,'link',g.link,'status',g.status,'comment',g.comment,'sent_at',g.sent_at) order by g.sent_at desc),'[]') from designs g where g.project_id=p.id and g.deleted_at is null),
     'asks',(select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'body',a.body,'status',a.status,'price',a.price,'reply',a.reply) order by a.created_at desc),'[]') from client_asks a where a.project_id=p.id and a.deleted_at is null)) order by p.created_at desc),'[]') from projects p where p.client_id=u.client_id and p.deleted_at is null and p.stage<>'Cancelled'),
  'payments',(select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'name',d.name,'amount',d.amount,'paid',d.paid,'due_on',d.due_on,'said_paid',d.client_says_paid_at is not null) order by d.created_at,d.name),'[]') from dues d where d.client_id=u.client_id and d.cancelled_at is null),
  'invoices',(select coalesce(jsonb_agg(jsonb_build_object('number',i.number,'amount',i.amount,'paid_on',i.paid_on,'pdf_url',i.pdf_url) order by i.paid_on desc),'[]') from invoices i where i.client_id=u.client_id and i.status<>'Cancelled')); end $$;
create function crm.portal_design(p_design uuid, p_ok boolean, p_comment text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare u client_users:=crm.portal_user(); g designs; p projects; begin
  select d.* into g from designs d join projects x on x.id=d.project_id where d.id=p_design and x.client_id=u.client_id and d.deleted_at is null for update of d; if g.id is null then raise exception 'NOT_ALLOWED: this design is not yours' using errcode='42501'; end if;
  if g.revision<(select max(revision) from designs where project_id=g.project_id and name=g.name and deleted_at is null) then raise exception 'NEWER: a newer design is there'; end if;
  if g.status<>'Waiting' then return jsonb_build_object('status',g.status,'again',true); end if;
  if not u.main_approver then raise exception 'NOT_ALLOWED: only the main contact can decide' using errcode='42501'; end if;
  if not p_ok and nullif(trim(p_comment),'') is null then raise exception 'REASON: write what to change'; end if;
  update designs set status=case when p_ok then 'Approved' else 'Changes asked' end, comment=nullif(trim(p_comment),''), decided_at=now(), decided_by=u.name where id=g.id;
  update projects set waiting_for='Us', design_rounds=design_rounds+case when p_ok then 0 else 1 end where id=g.project_id returning * into p;
  if p_ok then update dues set due_on=crm.today() where project_id=p.id and gate='Build' and due_on is null and cancelled_at is null; end if;
  return jsonb_build_object('status',case when p_ok then 'Approved' else 'Changes asked' end,'extra_round',p.design_rounds>p.design_limit); end $$;
create function crm.portal_sent(p_item uuid) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare u client_users:=crm.portal_user(); begin update checklist k set status='Sent by client' from projects p where k.id=p_item and p.id=k.project_id and p.client_id=u.client_id and k.owner='Client' and k.status='Waiting' and k.deleted_at is null; end $$;
create function crm.portal_ask(p_req uuid, p_project uuid, p_body text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare u client_users:=crm.portal_user(); r jsonb; v uuid; begin r:=crm.replay(p_req,'portal_ask:'||u.id); if r is not null then return r; end if;
  if not exists(select 1 from projects where id=p_project and client_id=u.client_id and deleted_at is null) then raise exception 'NOT_ALLOWED: this project is not yours' using errcode='42501'; end if;
  insert into client_asks(project_id,body,asked_by) values (p_project,left(trim(p_body),2000),u.name) returning id into v; return crm.done(p_req,jsonb_build_object('id',v)); end $$;
create function crm.portal_paid(p_due uuid, p_reference text) returns void language plpgsql security definer set search_path=crm,pg_temp as $$ declare u client_users:=crm.portal_user(); begin update dues set client_says_paid_at=now(), client_reference=left(nullif(trim(p_reference),''),80) where id=p_due and client_id=u.client_id and paid<amount and cancelled_at is null; if not found then raise exception 'NOT_ALLOWED: this payment is not open' using errcode='42501'; end if; end $$;

-- only the website's own database user may use any of this
revoke execute on all functions in schema crm from public;
grant execute on all functions in schema crm to crm_app;
revoke execute on function crm.done(uuid,jsonb), crm.replay(uuid,text), crm.next_no(text,int), crm.queue_email(text,text,text,text,text,uuid,uuid,int), crm.touch(), crm.log_it(), crm.log_setting(), crm.find_person(text,text), crm.find_company(text,text), crm.make_invoice(uuid,text) from crm_app;
create function crm.invoice_for(p_req uuid, p_receipt uuid) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$ declare r jsonb; begin perform crm.need_money(); r:=crm.replay(p_req,'invoice_for'); if r is not null then return r; end if; return crm.done(p_req,jsonb_build_object('number',crm.make_invoice(p_receipt,null))); end $$;
revoke execute on function crm.invoice_for(uuid,uuid) from public; grant execute on function crm.invoice_for(uuid,uuid) to crm_app;
do $$ declare r text; begin foreach r in array array['anon','authenticated','service_role'] loop if exists(select 1 from pg_roles where rolname=r) then execute format('revoke all on schema crm from %I',r); execute format('revoke all on all tables in schema crm from %I',r); execute format('revoke all on all functions in schema crm from %I',r); end if; end loop; end $$;
