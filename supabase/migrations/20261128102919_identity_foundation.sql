-- Yomikura: identity, database-controlled roles, creator applications and audit.
-- Admin users MUST be created by authorized database provisioning, never public signup.
begin;

-- Supabase-created RLS auto-enable helper is SECURITY DEFINER. Prevent
-- anonymous/authenticated users from invoking it through PostgREST RPC.
do $
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end;
$;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 100),
  role text not null default 'reader' check (role in ('reader','author','admin')),
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.author_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pen_name text not null check (char_length(pen_name) between 1 and 80),
  bio text not null check (char_length(bio) between 40 and 1500),
  statement text not null check (char_length(statement) between 50 and 2500),
  portfolio_url text check (portfolio_url is null or char_length(portfolio_url) <= 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index author_applications_one_pending_per_user
  on public.author_applications (user_id) where status = 'pending';
create index author_applications_by_date on public.author_applications (created_at desc);

create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  target_user_id uuid references public.profiles (id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_events_recent on public.audit_events (created_at desc);

-- A narrowly scoped private function avoids recursive RLS when an Admin
-- needs to read management records. Not published in the public Data API.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin' and status = 'active'
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- Users control their display name ONLY. Signup role is always Reader,
-- regardless of any user-supplied metadata.
create function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id,display_name,role,status)
  values (new.id, left(nullif(trim(coalesce(new.raw_user_meta_data->>'display_name','')), ''),100),
          'reader','active');
  return new;
end;
$$;
revoke all on function private.handle_new_auth_user() from public, anon, authenticated;
create trigger on_auth_user_created
after insert on auth.users for each row execute function private.handle_new_auth_user();

create function private.audit_profile_access_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role or new.status is distinct from old.status then
    insert into public.audit_events (actor_id,target_user_id,event_type,metadata)
    values ((select auth.uid()),new.id,'account_access_changed',
      pg_catalog.jsonb_build_object('old_role',old.role,'new_role',new.role,
        'old_status',old.status,'new_status',new.status));
  end if;
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.audit_profile_access_change() from public, anon, authenticated;
create trigger on_profile_access_change before update on public.profiles
for each row execute function private.audit_profile_access_change();

alter table public.profiles enable row level security;
alter table public.author_applications enable row level security;
alter table public.audit_events enable row level security;

-- Default table grants can vary by project; remove everything first.
revoke all on public.profiles,public.author_applications,public.audit_events
  from anon,authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select on public.author_applications to authenticated;
grant insert (user_id,pen_name,bio,statement,portfolio_url) on public.author_applications to authenticated;
grant select on public.audit_events to authenticated;

create policy profiles_own_or_admin_select on public.profiles
for select to authenticated
using (id = (select auth.uid()) or (select private.is_admin()));

create policy profiles_owner_can_edit_display_name on public.profiles
for update to authenticated
using (id = (select auth.uid()) and status = 'active')
with check (id = (select auth.uid()) and status = 'active');

create policy author_applications_own_or_admin_select on public.author_applications
for select to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy author_applications_reader_submit on public.author_applications
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and reviewed_at is null and reviewed_by is null
  and exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'reader' and status = 'active'
  )
);

create policy audit_events_admin_read on public.audit_events
for select to authenticated
using ((select private.is_admin()));

comment on table public.profiles is
  'Authoritative DB account roles. Admin is provisioned only by a database operator.';
comment on table public.author_applications is
  'Reader-submitted author requests; review status is changed only through trusted server/database code.';

commit;
