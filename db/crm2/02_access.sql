-- AdsPeek CRM, part 2: who can see and change what. The database checks it on every read and save.
insert into crm.roles values ('super_admin','Super admin',1),('sales','Sales',2),('researcher','Researcher',3),('project_lead','Project lead',4),('maker','Designer / Developer',5),('accounts','Accounts',6);
insert into crm.access (role, area, see, edit) values
 ('super_admin','leads','all','all'),('super_admin','quotes','all','all'),('super_admin','clients','all','all'),('super_admin','projects','all','all'),('super_admin','tasks','all','all'),('super_admin','money','all','all'),('super_admin','expenses','all','all'),('super_admin','team','all','all'),
 ('researcher','leads','own','own'),
 ('sales','leads','own','own'),('sales','quotes','own','own'),('sales','clients','own','none'),('sales','projects','own','none'),('sales','money','own','none'),
 ('project_lead','clients','own','own'),('project_lead','projects','own','own'),('project_lead','tasks','own','own'),
 ('maker','projects','own','none'),('maker','tasks','own','own'),
 ('accounts','quotes','all','none'),('accounts','clients','all','none'),('accounts','projects','all','none'),('accounts','money','all','all'),('accounts','expenses','all','all');
insert into crm.sources (name, sort) values ('Meta ads',1),('Apollo',2),('Google Business',3),('Google search',4),('LinkedIn',5),('Website',6),('Someone told us',7);
insert into crm.settings values ('discount_free_pct','10'),('discount_max_pct','30'),('quote_valid_days','14'),('design_rounds','2'),('free_fix_days','15'),('gst_pct','0'),('gst_number','null'),('emails_per_day','90'),('lead_quiet_days','7'),('mode','"Test"');

-- who is asking. The website's server sets this at the start of every request.
create function crm.me() returns uuid language sql stable set search_path=pg_catalog as $$ select nullif(current_setting('crm.member',true),'')::uuid $$;
create function crm.has_role(r text) returns boolean language sql stable security definer set search_path=crm,pg_temp as $$ select exists(select 1 from member_roles x join members m on m.id=x.member_id where x.member_id=crm.me() and x.role=r and m.status='Active') $$;
create function crm.scope(p_area text, p_op text) returns text language sql stable security definer set search_path=crm,pg_temp as $$
  select coalesce((select case max(case (case when p_op='see' then a.see else a.edit end) when 'all' then 2 when 'own' then 1 else 0 end) when 2 then 'all' when 1 then 'own' end
    from member_roles r join members m on m.id=r.member_id and m.status='Active' join access a on a.role=r.role where r.member_id=crm.me() and a.area=p_area),'none') $$;
create function crm.sign_in(p_email text) returns jsonb language plpgsql security definer set search_path=crm,pg_temp as $$
declare m members; begin
  select * into m from members where lower(email)=lower(trim(p_email)) and status in ('Active','Invited');
  if not found then perform set_config('crm.member','',true); return null; end if;
  if m.status='Invited' then update members set status='Active' where id=m.id; end if;
  if m.last_seen_at is null or m.last_seen_at < now()-interval '5 minutes' then update members set last_seen_at=now() where id=m.id; end if;
  perform set_config('crm.member',m.id::text,true);
  return jsonb_build_object('id',m.id,'name',m.name,'email',m.email,'session_version',m.session_version,
    'roles',(select jsonb_agg(r.role order by o.sort) from member_roles r join roles o on o.key=r.role where r.member_id=m.id),
    'access',(select jsonb_object_agg(a.area,jsonb_build_object('see',crm.scope(a.area,'see'),'edit',crm.scope(a.area,'edit'))) from (select distinct area from access) a));
end $$;
create function crm.need(p_area text, p_op text) returns void language plpgsql stable set search_path=crm,pg_temp as $$ begin if crm.scope(p_area,p_op)='none' then raise exception 'NOT_ALLOWED: your role cannot do this' using errcode='42501'; end if; end $$;
create function crm.need_admin() returns void language plpgsql stable set search_path=crm,pg_temp as $$ begin if not crm.has_role('super_admin') then raise exception 'NOT_ALLOWED: only the super admin can do this' using errcode='42501'; end if; end $$;

-- "own" for projects and clients
create function crm.my_project(p uuid, p_op text) returns boolean language sql stable security definer set search_path=crm,pg_temp as $$
  select exists(select 1 from projects x join clients c on c.id=x.client_id where x.id=p and (x.lead_id=crm.me() or (p_op='see' and ((c.sold_by=crm.me() and crm.has_role('sales')) or exists(select 1 from project_members pm where pm.project_id=x.id and pm.member_id=crm.me()) or exists(select 1 from tasks t where t.project_id=x.id and t.assignee_id=crm.me() and t.deleted_at is null))))) $$;
create function crm.my_client(p uuid, p_op text) returns boolean language sql stable security definer set search_path=crm,pg_temp as $$
  select exists(select 1 from clients c where c.id=p and c.sold_by=crm.me() and p_op='see' and crm.has_role('sales')) or exists(select 1 from projects x where x.client_id=p and x.lead_id=crm.me() and crm.has_role('project_lead')) $$;

do $$ declare r record; t text; pol text; begin
  for t in select tablename from pg_tables where schemaname='crm' loop execute format('alter table crm.%I enable row level security',t); end loop;
  -- table, area, own rule for seeing, own rule for changing
  for r in select * from (values
    ('companies','leads','owner_id=(select crm.me()) or created_by=(select crm.me())',null),
    ('people','leads','owner_id=(select crm.me()) or created_by=(select crm.me())',null),
    ('quotes','quotes','owner_id=(select crm.me()) or created_by=(select crm.me())',null),
    ('clients','clients','crm.my_client(id,''see'')','crm.my_client(id,''edit'')'),
    ('client_users','clients','crm.my_client(client_id,''see'')','crm.my_client(client_id,''edit'')'),
    ('projects','projects','crm.my_project(id,''see'')','lead_id=(select crm.me())'),
    ('checklist','projects','crm.my_project(project_id,''see'')','crm.my_project(project_id,''edit'')'),
    ('designs','projects','crm.my_project(project_id,''see'')','crm.my_project(project_id,''edit'')'),
    ('project_members','projects','crm.my_project(project_id,''see'')','crm.my_project(project_id,''edit'')'),
    ('tasks','tasks','assignee_id=(select crm.me()) or crm.my_project(project_id,''edit'')',null),
    ('dues','money','crm.my_client(client_id,''see'')','false'),
    ('receipts','money','crm.my_client(client_id,''see'')','false'),
    ('invoices','money','crm.my_client(client_id,''see'')','false'),
    ('expenses','expenses','false','false')) v(tbl,area,own_see,own_edit) loop
    pol:=format('((select crm.scope(%L,%%L))=''all'' or ((select crm.scope(%L,%%L))=''own'' and (%%s)))',r.area,r.area);
    execute format('create policy see on crm.%I for select to crm_app using ',r.tbl)||format(pol,'see','see',r.own_see);
    execute format('create policy add on crm.%I for insert to crm_app with check ',r.tbl)||format(pol,'edit','edit',coalesce(r.own_edit,r.own_see));
    execute format('create policy change on crm.%I for update to crm_app using ',r.tbl)||format(pol,'edit','edit',coalesce(r.own_edit,r.own_see))||' with check '||format(pol,'edit','edit',coalesce(r.own_edit,r.own_see));
  end loop; end $$;
-- project leads must never read quote or payment amounts, so quotes and money have no project_lead row in crm.access
create policy see on crm.quote_items for select to crm_app using (exists(select 1 from crm.quotes q where q.id=quote_id));
create policy see on crm.quote_parts for select to crm_app using (exists(select 1 from crm.quotes q where q.id=quote_id));
create policy see on crm.receipt_parts for select to crm_app using (exists(select 1 from crm.receipts q where q.id=receipt_id));
create policy see on crm.person_sources for select to crm_app using (exists(select 1 from crm.people q where q.id=person_id));
create policy see on crm.activities for select to crm_app using ((person_id is not null and exists(select 1 from crm.people q where q.id=person_id)) or (company_id is not null and exists(select 1 from crm.companies q where q.id=company_id)) or (client_id is not null and exists(select 1 from crm.clients q where q.id=client_id)));
create policy add on crm.activities for insert to crm_app with check (created_by=(select crm.me()) and ((person_id is not null and exists(select 1 from crm.people q where q.id=person_id)) or (company_id is not null and exists(select 1 from crm.companies q where q.id=company_id)) or (client_id is not null and exists(select 1 from crm.clients q where q.id=client_id))));
create policy see on crm.client_asks for select to crm_app using ((select crm.scope('projects','see'))='all' and (select crm.scope('money','see'))='all' or crm.my_project(project_id,'edit'));
create policy change on crm.client_asks for update to crm_app using ((select crm.has_role('super_admin')) or crm.my_project(project_id,'edit')) with check ((select crm.has_role('super_admin')) or crm.my_project(project_id,'edit'));
create policy see on crm.months for select to crm_app using (exists(select 1 from crm.monthly_plans p where p.id=plan_id and p.lead_id=(select crm.me())) or (select crm.scope('money','see'))='all');
create policy change on crm.months for update to crm_app using (exists(select 1 from crm.monthly_plans p where p.id=plan_id and p.lead_id=(select crm.me())) or (select crm.has_role('super_admin'))) with check (true);
create policy see on crm.monthly_plans for select to crm_app using (lead_id=(select crm.me()) or (select crm.scope('money','see'))='all');
create policy see on crm.uploads for select to crm_app using (created_by=(select crm.me()) or (select crm.scope('leads','see'))='all');
create policy see on crm.members for select to crm_app using ((select crm.me()) is not null);
create policy see on crm.member_roles for select to crm_app using ((select crm.me()) is not null);
create policy see on crm.roles for select to crm_app using (true);
create policy see on crm.access for select to crm_app using ((select crm.me()) is not null);
create policy see on crm.sources for select to crm_app using (true);
create policy see on crm.settings for select to crm_app using ((select crm.me()) is not null);
create policy change on crm.settings for update to crm_app using ((select crm.has_role('super_admin'))) with check ((select crm.has_role('super_admin')));
create policy see on crm.price_items for select to crm_app using ((select crm.scope('quotes','see'))<>'none');
create policy add on crm.price_items for insert to crm_app with check ((select crm.has_role('super_admin')));
create policy change on crm.price_items for update to crm_app using ((select crm.has_role('super_admin'))) with check ((select crm.has_role('super_admin')));
create function crm.sees_row(p_tbl text, p_id uuid) returns boolean language plpgsql stable set search_path=crm,pg_temp as $$ declare ok boolean; begin
  if p_tbl not in ('companies','people','clients','client_users','quotes','projects','tasks','checklist','designs','months','dues','receipts','expenses','price_items') then return false; end if;
  execute format('select exists(select 1 from crm.%I where id=$1)',p_tbl) into ok using p_id; return ok; end $$;
create policy see on crm.history for select to crm_app using ((select crm.has_role('super_admin')) or crm.sees_row(tbl,row_id));

grant select on all tables in schema crm to crm_app;
revoke select on crm.requests, crm.counters, crm.outbox from crm_app;
revoke select on crm.monthly_plans from crm_app; grant select (id,client_id,quote_id,name,starts_on,stops_after,lead_id,version,deleted_at) on crm.monthly_plans to crm_app;
revoke select on crm.client_asks from crm_app; grant select (id,project_id,body,asked_by,status,quote_id,reply,created_at,version,deleted_at) on crm.client_asks to crm_app;
grant insert on crm.companies, crm.people, crm.client_users, crm.tasks, crm.checklist, crm.designs, crm.project_members, crm.expenses, crm.price_items, crm.activities to crm_app;
grant update (name,website,industry,city,country,size,phone,email,linkedin,maps_url,source,owner_id,no_one_found) on crm.companies to crm_app;
grant update (company_id,name,job,email,phone,linkedin,stage,source,campaign,owner_id,needs,budget,next_step,next_on,lost_reason,do_not_contact,last_contacted_on) on crm.people to crm_app;
grant update (business,person,email,phone,city,state,country,address,gstin,status,drive_url) on crm.clients to crm_app;
grant update (name,phone,main_approver,status) on crm.client_users to crm_app;
grant update (name,launch_on,waiting_for,paused,pause_reason,friday_note,drive_url) on crm.projects to crm_app;
grant update (title,details,assignee_id,due_on,status,note,before_launch,sort) on crm.tasks to crm_app;
grant update (name,owner,step,status,sort) on crm.checklist to crm_app;
grant update (status,reply) on crm.client_asks to crm_app;
grant update (planned,running,checked,report_sent) on crm.months to crm_app;
grant update (spent_on,category,details,amount,method,project_id,bill_url,source) on crm.expenses to crm_app;
grant update (code,service,section,name,description,price,billing,per_unit,active,sort) on crm.price_items to crm_app;
grant update (value) on crm.settings to crm_app;
create policy remove on crm.project_members for delete to crm_app using ((select crm.has_role('super_admin')) or crm.my_project(project_id,'edit'));
grant delete on crm.project_members to crm_app;
-- a designer may add a task only inside a project he already works on
drop policy add on crm.tasks;
create policy add on crm.tasks for insert to crm_app with check ((select crm.scope('tasks','edit'))='all' or ((select crm.scope('tasks','edit'))='own' and (crm.my_project(project_id,'edit') or (assignee_id=(select crm.me()) and crm.my_project(project_id,'see')))));

-- what each role may read when amounts or contacts are hidden
create view crm.payment_gates as select d.id, d.project_id, d.name, d.gate, d.due_on, (d.paid>=d.amount) as is_paid from crm.dues d where d.cancelled_at is null and d.project_id is not null and (crm.scope('projects','see')='all' or crm.my_project(d.project_id,'edit'));
create view crm.quote_outline as select q.id, q.number, q.revision, q.title, q.status, q.accepted_at, p.id as project_id, (select jsonb_agg(jsonb_build_object('name',i.name,'qty',i.qty) order by i.sort) from crm.quote_items i where i.quote_id=q.id) as work from crm.quotes q join crm.projects p on p.quote_id=q.id where crm.scope('projects','see')='all' or crm.my_project(p.id,'see');
create view crm.client_names as select distinct c.id, c.business, c.status from crm.clients c join crm.projects p on p.client_id=c.id where crm.scope('projects','see')='all' or crm.my_project(p.id,'see');
create view crm.monthly_amounts as select m.id, m.amount from crm.monthly_plans m where crm.scope('money','see')='all' or (crm.scope('money','see')='own' and crm.my_client(m.client_id,'see'));
grant select on crm.payment_gates, crm.quote_outline, crm.client_names, crm.monthly_amounts to crm_app;
