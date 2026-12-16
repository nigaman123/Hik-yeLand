-- HikyeLand Supabase setup
-- 1) Create/sign in to the admin account in Supabase Authentication.
-- 2) Replace ADMIN_EMAIL_HERE below with that account's email.
-- 3) Run this entire file in Supabase SQL Editor.
-- Never put a service_role/secret key in the website.

create table if not exists public.site_settings (
  id boolean primary key default true check (id = true),
  settings jsonb not null default '{"title":"HikyeLand","logo":"","colors":{"background":"#090713","surface":"#171126","primary":"#9b5de5","accent":"#64b5ff","text":"#ffffff"},"maintenance":{"enabled":false,"message":"Bakım çalışması yapıyoruz. Lütfen daha sonra tekrar ziyaret edin."}}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  content text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_audit_log (
  id bigint generated always as identity primary key,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
alter table public.announcements enable row level security;
alter table public.site_pages enable row level security;
alter table public.admin_audit_log enable row level security;

create or replace function public.hikyeland_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((auth.jwt() ->> 'email') = 'ADMIN_EMAIL_HERE', false);
$$;

grant execute on function public.hikyeland_is_admin() to anon, authenticated;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
on public.site_settings for select to anon, authenticated
using (id = true);

drop policy if exists "Admin can update site settings" on public.site_settings;
create policy "Admin can update site settings"
on public.site_settings for all to authenticated
using (public.hikyeland_is_admin())
with check (public.hikyeland_is_admin());

drop policy if exists "Public reads published announcements" on public.announcements;
create policy "Public reads published announcements"
on public.announcements for select to anon, authenticated
using (published = true or (auth.role() = 'authenticated' and public.hikyeland_is_admin()));

drop policy if exists "Admin manages announcements" on public.announcements;
create policy "Admin manages announcements"
on public.announcements for all to authenticated
using (public.hikyeland_is_admin())
with check (public.hikyeland_is_admin());

drop policy if exists "Public reads published pages" on public.site_pages;
create policy "Public reads published pages"
on public.site_pages for select to anon, authenticated
using (published = true or (auth.role() = 'authenticated' and public.hikyeland_is_admin()));

drop policy if exists "Admin manages pages" on public.site_pages;
create policy "Admin manages pages"
on public.site_pages for all to authenticated
using (public.hikyeland_is_admin())
with check (public.hikyeland_is_admin());

drop policy if exists "Admin reads audit log" on public.admin_audit_log;
create policy "Admin reads audit log"
on public.admin_audit_log for select to authenticated
using (public.hikyeland_is_admin());

drop policy if exists "Admin inserts audit log" on public.admin_audit_log;
create policy "Admin inserts audit log"
on public.admin_audit_log for insert to authenticated
with check (public.hikyeland_is_admin());

insert into public.site_settings (id) values (true)
on conflict (id) do nothing;

grant select on public.site_settings, public.announcements, public.site_pages to anon, authenticated;
grant insert, update, delete on public.announcements, public.site_pages to authenticated;
grant select, update on public.site_settings to authenticated;
grant select, insert on public.admin_audit_log to authenticated;
