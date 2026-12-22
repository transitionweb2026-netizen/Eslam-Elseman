-- =============================================================================
-- 1. Administrators
--
-- There is no public sign-up. An account is an administrator only when it has an
-- active row in admin_users, and that row can be written only with the project's
-- secret key (npm run cms:admin) or in the SQL editor, never through the API.
-- =============================================================================

-- Helper functions live in a schema the Data API does not expose.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create table if not exists public.admin_users (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  email        text not null,
  display_name text,
  role         text not null default 'editor' check (role in ('owner', 'editor')),
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);

-- SECURITY DEFINER so policies can ask "is this an admin?" without giving anyone
-- read access to the list of admins.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users a
    where a.user_id = (select auth.uid())
      and a.is_active
  );
$$;

-- Used by functions that also run from the seed script (service_role).
create or replace function private.require_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if coalesce((select auth.role()), '') = 'service_role'
    or coalesce(current_setting('role', true), '') = 'service_role'
    or private.is_admin()
  then
    return;
  end if;
  raise exception 'not_authorized' using errcode = '42501';
end;
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.require_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;
grant execute on function private.require_admin() to authenticated, service_role;

-- The signed-in administrator's own profile, or no row. Called on every admin request.
create or replace function public.current_admin()
returns table (user_id uuid, email text, display_name text, role text)
language sql
stable
security definer
set search_path = ''
as $$
  select a.user_id, a.email, a.display_name, a.role
  from public.admin_users a
  where a.user_id = (select auth.uid()) and a.is_active;
$$;

revoke all on function public.current_admin() from public, anon;
grant execute on function public.current_admin() to authenticated;
