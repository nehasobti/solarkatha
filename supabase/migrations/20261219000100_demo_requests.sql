-- "Book a demo" form on the public website. Written only by the
-- `demo-request` Edge Function. The people who run SolarKatha
-- (platform_admins) get a notification for each request.

create table public.platform_admins (
  profile_id uuid primary key references public.profiles (id) on delete cascade
);
alter table public.platform_admins enable row level security;
revoke all on public.platform_admins from anon, authenticated;

create table public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  company_name text not null check (char_length(company_name) between 2 and 120),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  city text not null check (char_length(city) between 2 and 80),
  team_size text check (team_size in ('1-5', '6-20', '21+')),
  message text check (char_length(message) <= 500),
  lang text not null default 'en' check (lang in ('en', 'hi')),
  consent_at timestamptz not null,
  client_hash text not null,
  created_at timestamptz not null default now()
);
create index demo_requests_created_idx on public.demo_requests (created_at);
alter table public.demo_requests enable row level security;
revoke all on public.demo_requests from anon, authenticated;

create or replace function private.notify_demo_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (company_id, profile_id, kind, entity, data)
  select p.company_id, p.id, 'demo_request', 'demo_request',
         jsonb_build_object('name', new.name, 'company', new.company_name,
                            'city', new.city, 'phone', new.phone)
  from public.platform_admins a
  join public.profiles p on p.id = a.profile_id
  where p.active and p.deleted_at is null;
  return new;
end;
$$;
create trigger demo_requests_notify after insert on public.demo_requests
  for each row execute function private.notify_demo_request();

-- Requests are kept for 12 months at most (stated in the privacy policy).
do $$
begin
  if exists (select 1 from cron.job where jobname = 'prune-demo-requests') then
    perform cron.unschedule('prune-demo-requests');
  end if;
  perform cron.schedule('prune-demo-requests', '30 22 * * *', $q$
    delete from public.demo_requests where created_at < now() - interval '12 months';
    delete from public.notifications where kind = 'demo_request' and created_at < now() - interval '12 months';
  $q$);
end $$;
