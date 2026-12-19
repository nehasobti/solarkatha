-- Permanent deletion: 30 days after a lead is deleted, its files and records
-- are removed for good. A daily cron job calls the `purge-deleted-leads` Edge
-- Function, which deletes the Storage files and then calls purge_lead().
--
-- Kept: payments (money records; they hold no name, phone or address) and
-- activity_log entries with any free text removed.

-- Payments outlive the customer's records.
alter table public.payments alter column lead_id drop not null;
alter table public.payments alter column proposal_id drop not null;

-- Owners still see payments whose lead is gone (revenue stays correct).
create policy payments_select_owner on public.payments for select to authenticated
  using (company_id = (select private.current_company_id()) and (select private.is_owner()));

-- The 30 days count from the server's clock. Phones send deleted_at, and a
-- phone with a wrong date could otherwise cause an immediate purge.
create or replace function private.lead_deleted_at_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and new.deleted_at is not null then
    new.deleted_at := case when tg_op = 'UPDATE' then coalesce(old.deleted_at, now()) else now() end;
  end if;
  return new;
end;
$$;
create trigger leads_deleted_at_guard before insert or update on public.leads
  for each row execute function private.lead_deleted_at_guard();

-- Leads past the 30 days, with what is needed to find their files.
create or replace function public.leads_due_for_purge(p_limit int default 50)
returns table (lead_id uuid, company_id uuid, photo_ids uuid[], proposal_ids uuid[])
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.company_id,
         coalesce((select array_agg(p.id) from public.lead_photos p where p.lead_id = l.id), '{}'),
         coalesce((select array_agg(pr.id) from public.proposals pr where pr.lead_id = l.id), '{}')
  from public.leads l
  where l.deleted_at < now() - interval '30 days'
  order by l.deleted_at
  limit p_limit
$$;

-- Deletes one lead and everything attached to it, in one transaction.
-- Returns the counts, or null when the lead isn't due (restored, or too new).
create or replace function public.purge_lead(p_lead_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid;
  v_ids uuid[];
  v_n int;
  v_counts jsonb := '{}'::jsonb;
begin
  select company_id into v_company from public.leads
   where id = p_lead_id and deleted_at < now() - interval '30 days'
   for update;
  if not found then return null; end if;

  select array_agg(id) into v_ids from (
    select p_lead_id as id
    union all select id from public.proposals where lead_id = p_lead_id
    union all select id from public.projects where lead_id = p_lead_id
    union all select id from public.bills where lead_id = p_lead_id
    union all select id from public.sites where lead_id = p_lead_id
  ) x;

  delete from public.notifications
   where company_id = v_company
     and (entity_id = any (v_ids) or data ->> 'lead_id' = p_lead_id::text);

  -- short_url opens a page that shows the customer's name.
  update public.payments
     set lead_id = null, proposal_id = null, project_id = null, short_url = null
   where lead_id = p_lead_id;
  get diagnostics v_n = row_count;
  v_counts := v_counts || jsonb_build_object('payments_kept', v_n);

  delete from public.project_assignees where lead_id = p_lead_id;
  update public.lead_photos set project_stage_id = null
   where lead_id = p_lead_id and project_stage_id is not null;
  delete from public.project_stages where lead_id = p_lead_id;
  delete from public.projects where lead_id = p_lead_id;
  get diagnostics v_n = row_count;
  v_counts := v_counts || jsonb_build_object('projects', v_n);
  delete from public.bills where lead_id = p_lead_id;
  get diagnostics v_n = row_count;
  v_counts := v_counts || jsonb_build_object('bills', v_n);
  delete from public.sites where lead_id = p_lead_id;
  delete from public.lead_photos where lead_id = p_lead_id;
  get diagnostics v_n = row_count;
  v_counts := v_counts || jsonb_build_object('photos', v_n);
  delete from public.proposals where lead_id = p_lead_id;
  get diagnostics v_n = row_count;
  v_counts := v_counts || jsonb_build_object('proposals', v_n);

  -- Audit entries stay, but only with fields known to hold no personal data
  -- (lost_reason, for example, is free text).
  update public.activity_log a
     set data = (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
                   from jsonb_each(a.data) e
                  where e.key in ('status', 'from', 'to', 'version', 'net_price',
                                  'system_kw', 'stage', 'amount'))
   where a.company_id = v_company and a.entity_id = any (v_ids)
     and jsonb_typeof(a.data) = 'object';

  delete from public.leads where id = p_lead_id;

  insert into public.activity_log (company_id, entity, entity_id, action, data)
  values (v_company, 'lead', p_lead_id, 'purged', v_counts);
  return v_counts;
end;
$$;

-- Server only. Supabase grants new public functions to the API roles.
revoke all on function public.leads_due_for_purge(int) from public, anon, authenticated;
revoke all on function public.purge_lead(uuid) from public, anon, authenticated;
grant execute on function public.leads_due_for_purge(int) to service_role;
grant execute on function public.purge_lead(uuid) to service_role;

-- Daily at 03:30 IST (22:00 UTC). URL and secret live in Vault
-- (purge_function_url, cron_secret). Without them this does nothing.
create or replace function private.purge_deleted_leads()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'purge_function_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'cron_secret';
  if v_url is null or v_secret is null then
    return;
  end if;
  perform net.http_post(
    url := v_url,
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', v_secret),
    timeout_milliseconds := 60000
  );
end;
$$;
revoke all on function private.purge_deleted_leads() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from cron.job where jobname = 'purge-deleted-leads') then
    perform cron.unschedule('purge-deleted-leads');
  end if;
  perform cron.schedule('purge-deleted-leads', '0 22 * * *', 'select private.purge_deleted_leads()');
  -- Tracking-page rate-limit rows (hashed IPs) are only needed for a minute.
  if exists (select 1 from cron.job where jobname = 'prune-track-hits') then
    perform cron.unschedule('prune-track-hits');
  end if;
  perform cron.schedule('prune-track-hits', '20 3 * * *',
    $q$delete from public.track_hits where created_at < now() - interval '7 days'$q$);
end $$;
