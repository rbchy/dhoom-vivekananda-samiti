-- =====================================================================
-- TEST (UAT) DATABASE ONLY — the tables the live site has from the
-- Supabase dashboard (they were never in a setup file), so a brand-new
-- Supabase project can run every setup file in docs/ACCOUNTS-UAT.md.
-- Run this FIRST in the new test project. Safe to run again.
-- Never needed on the live database: these tables already exist there.
-- =====================================================================

create table if not exists public.admin_profiles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role    text not null check (role = 'admin')
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(), title_en text, title_bn text, description_en text, description_bn text,
  event_date date, image_url text, is_published boolean default false, opens_at time, puja_starts_at time, closes_at time,
  location text, created_at timestamptz default now());
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(), title_en text, title_bn text, image_url text,
  description_en text, description_bn text, is_published boolean default false, category text, created_at timestamptz default now());
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(), title_en text, title_bn text, message_en text,
  message_bn text, is_published boolean default false, created_at timestamptz default now());
create table if not exists public.temple_content (
  id uuid primary key default gen_random_uuid(), slug text unique, title_en text, title_bn text,
  body_en text, body_bn text, is_published boolean default true, updated_at timestamptz);

-- The dashboard rules call is_admin(): main admin only (roles-and-approvals.sql keeps it so)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_profiles where user_id = auth.uid() and role = 'admin');
$$;

do $$
declare t text;
begin
  foreach t in array array['events', 'gallery', 'announcements', 'temple_content'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', 'Admins manage ' || t, t);
    execute format('create policy %I on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', 'Admins manage ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'Public can read published ' || t, t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (is_published = true or (select public.is_admin()))', 'Public can read published ' || t, t);
  end loop;
end $$;

select 'Base tables ready. Next: the setup files in docs/ACCOUNTS-UAT.md, step 2.' as status;
