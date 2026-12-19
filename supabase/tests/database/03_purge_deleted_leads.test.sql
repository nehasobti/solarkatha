-- Run with: supabase test db
begin;
create extension if not exists pgtap with schema extensions;

select plan(25);

insert into auth.users (id, phone, aud, role) values
  ('a0000000-0000-4000-8000-000000000001', '919100000001', 'authenticated', 'authenticated'),
  ('a0000000-0000-4000-8000-000000000002', '919100000002', 'authenticated', 'authenticated');
insert into public.companies (id, name, state_code) values
  ('a1000000-0000-4000-8000-000000000000', 'Company A', 'UP');
insert into public.profiles (id, company_id, name, role) values
  ('a0000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000000', 'Owner A', 'owner'),
  ('a0000000-0000-4000-8000-000000000002', 'a1000000-0000-4000-8000-000000000000', 'Sales A', 'sales');

-- c..1 deleted 31 days ago (full project), c..2 deleted 29 days ago, c..3 live.
insert into public.leads (id, company_id, assigned_to, name, phone, consent_at) values
  ('c0000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000000', 'a0000000-0000-4000-8000-000000000002', 'Old', '9876543210', now()),
  ('c0000000-0000-4000-8000-000000000002', 'a1000000-0000-4000-8000-000000000000', 'a0000000-0000-4000-8000-000000000002', 'Recent', '9876543211', now()),
  ('c0000000-0000-4000-8000-000000000003', 'a1000000-0000-4000-8000-000000000000', 'a0000000-0000-4000-8000-000000000002', 'Live', '9876543212', now());

insert into public.lead_photos (id, company_id, lead_id, kind) values
  ('d0000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000001', 'bill'),
  ('d0000000-0000-4000-8000-000000000002', 'a1000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000001', 'roof_layout'),
  ('d0000000-0000-4000-8000-000000000003', 'a1000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000002', 'roof');
insert into public.bills (id, company_id, lead_id, photo_id, customer_name) values
  ('e0000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 'Old');
insert into public.sites (id, company_id, lead_id, layout_photo_id) values
  ('e1000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000002');
insert into public.proposals (id, company_id, lead_id, system_kw, gross_price, net_price) values
  ('f0000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000001', 3, 180000, 72000);
insert into public.payments (id, company_id, lead_id, proposal_id, amount, status, short_url) values
  ('f1000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000000', 'c0000000-0000-4000-8000-000000000001', 'f0000000-0000-4000-8000-000000000001', 14400, 'paid', 'https://rzp.io/i/x');
-- Signing creates the project, its stages and notifications.
update public.proposals set status = 'signed', signed_at = now() where id = 'f0000000-0000-4000-8000-000000000001';
insert into public.project_assignees (company_id, project_id, lead_id, profile_id)
  select company_id, id, lead_id, 'a0000000-0000-4000-8000-000000000002' from public.projects;
update public.lead_photos set project_stage_id = (select id from public.project_stages where position = 4)
  where id = 'd0000000-0000-4000-8000-000000000001';
update public.leads set status = 'lost', lost_reason = 'Mr Old moved house' where id = 'c0000000-0000-4000-8000-000000000001';
update public.leads set deleted_at = now() - interval '31 days' where id = 'c0000000-0000-4000-8000-000000000001';
update public.leads set deleted_at = now() - interval '29 days' where id = 'c0000000-0000-4000-8000-000000000002';

select is((select count(*)::int from public.project_stages), 10, 'fixture: the project has its stages');
select is((select count(*)::int from public.notifications), 2, 'fixture: the team was notified');

select results_eq(
  $$ select lead_id, cardinality(photo_ids), proposal_ids from public.leads_due_for_purge() $$,
  $$ values ('c0000000-0000-4000-8000-000000000001'::uuid, 2, array['f0000000-0000-4000-8000-000000000001'::uuid]) $$,
  'only the lead deleted 31 days ago is due, with its files');

select is(public.purge_lead('c0000000-0000-4000-8000-000000000002'), null, 'a lead deleted 29 days ago is not purged');
select is(public.purge_lead('c0000000-0000-4000-8000-000000000003'), null, 'a live lead is not purged');
select is(public.purge_lead('c0000000-0000-4000-8000-000000000001'),
  '{"payments_kept": 1, "projects": 1, "bills": 1, "photos": 2, "proposals": 1}'::jsonb, 'the old lead is purged');

select results_eq($$ select name from public.leads order by name $$, $$ values ('Live'), ('Recent') $$, 'the other leads stay');
select is_empty($$ select 1 from public.proposals $$, 'proposals are gone');
select is_empty($$ select 1 from public.projects $$, 'projects are gone');
select is_empty($$ select 1 from public.project_stages $$, 'stages are gone');
select is_empty($$ select 1 from public.project_assignees $$, 'assignments are gone');
select is_empty($$ select 1 from public.bills $$, 'bills are gone');
select is_empty($$ select 1 from public.sites $$, 'surveys are gone');
select is_empty($$ select 1 from public.notifications $$, 'notifications are gone');
select results_eq($$ select id from public.lead_photos $$,
  $$ values ('d0000000-0000-4000-8000-000000000003'::uuid) $$, 'only the other lead''s photo stays');
select results_eq($$ select amount, status::text, lead_id, proposal_id, project_id, short_url from public.payments $$,
  $$ values (14400::numeric, 'paid', null::uuid, null::uuid, null::uuid, null::text) $$, 'the payment keeps its amount only');
select is_empty($$ select 1 from public.activity_log where data::text like '%Mr Old%' $$, 'free text is gone from the audit log');
select is((select data from public.activity_log where action = 'status_changed' and entity = 'lead'
           and entity_id = 'c0000000-0000-4000-8000-000000000001' and data ->> 'to' = 'lost'),
  '{"from": "won", "to": "lost"}'::jsonb, 'audit entries themselves stay');
select is((select count(*)::int from public.activity_log where action = 'purged'), 1, 'the purge is logged once');
select is(public.purge_lead('c0000000-0000-4000-8000-000000000001'), null, 'a second run does nothing');

select ok(not has_function_privilege('authenticated', 'public.purge_lead(uuid)', 'execute')
  and not has_function_privilege('anon', 'public.purge_lead(uuid)', 'execute'), 'app users cannot call purge_lead');
select ok(not has_function_privilege('authenticated', 'public.leads_due_for_purge(int)', 'execute')
  and not has_function_privilege('anon', 'public.leads_due_for_purge(int)', 'execute'), 'app users cannot list leads due');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
select is_empty($$ select 1 from public.payments $$, 'a sales rep does not see the detached payment');
update public.leads set deleted_at = '2020-01-01' where id = 'c0000000-0000-4000-8000-000000000003';
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
select is((select sum(amount) from public.payments), 14400::numeric, 'the owner''s revenue is unchanged');
select is((select deleted_at from public.leads where id = 'c0000000-0000-4000-8000-000000000003'), now(),
  'deletion time comes from the server, not the phone');

select * from finish();
rollback;
