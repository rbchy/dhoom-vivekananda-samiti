-- Visitor count: how many people open the website, and which pages they read.
-- Run once in Supabase → SQL Editor (after roles-and-approvals.sql). Safe to run again.
--
-- Nothing personal is kept: no name, no IP address, no cookie. The website gives each browser a
-- random number (kept in that browser only) so one person reading five pages on one day is
-- counted as one visitor and five page views.
--
--   site_visit_days   — one row per day (Bangladesh time): visitors and page views
--   site_visit_pages  — page views per page per day
--   site_visit_seen   — which random browser numbers were already counted today (kept 3 days)
--
-- The website calls record_site_visit(page, browser number) on every page it shows, except for
-- signed-in committee members, test robots and search engines. Visitors cannot read or change the
-- tables; anyone may call site_visit_total() for the "Total visitors" line at the foot of each
-- page. Admins and office staff read the tables in Admin → Visitors.

create table if not exists public.site_visit_days (
  day         date primary key,
  visitors    integer not null default 0 check (visitors >= 0),
  page_views  integer not null default 0 check (page_views >= 0)
);

create table if not exists public.site_visit_pages (
  day    date not null,
  page   text not null check (char_length(page) between 1 and 120),
  views  integer not null default 0 check (views >= 0),
  primary key (day, page)
);

create table if not exists public.site_visit_seen (
  day      date not null,
  browser  uuid not null,
  views    integer not null default 1,
  primary key (day, browser)
);

alter table public.site_visit_days  enable row level security;
alter table public.site_visit_pages enable row level security;
alter table public.site_visit_seen  enable row level security;

-- Admins may read and correct the counts; office staff may read them; visitors see nothing
drop policy if exists "site_visit_days admin all" on public.site_visit_days;
create policy "site_visit_days admin all" on public.site_visit_days
  for all using (public.is_temple_admin()) with check (public.is_temple_admin());
drop policy if exists "site_visit_pages admin all" on public.site_visit_pages;
create policy "site_visit_pages admin all" on public.site_visit_pages
  for all using (public.is_temple_admin()) with check (public.is_temple_admin());
drop policy if exists "site_visit_days staff read" on public.site_visit_days;
drop policy if exists "site_visit_pages staff read" on public.site_visit_pages;
do $$
begin
  if to_regprocedure('public.is_staff()') is not null then
    create policy "site_visit_days staff read" on public.site_visit_days for select to authenticated using (public.is_staff());
    create policy "site_visit_pages staff read" on public.site_visit_pages for select to authenticated using (public.is_staff());
  end if;
end $$;
-- site_visit_seen has no policy at all: only the two functions below use it

-- Count one page view. A browser counts as a visitor once a day; after 300 page views in one
-- day the same browser is no longer counted (stops someone inflating the numbers by reloading).
create or replace function public.record_site_visit(p_page text, p_browser uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  today date := (now() at time zone 'Asia/Dhaka')::date;
  path text := left(coalesce(nullif(trim(p_page), ''), '/'), 120);
  seen integer;
begin
  if p_browser is null or path !~ '^/[A-Za-z0-9/_-]*$' or path like '/admin%' then
    return;
  end if;

  insert into public.site_visit_seen as s (day, browser) values (today, p_browser)
    on conflict (day, browser) do update set views = s.views + 1
    returning views into seen;
  if seen > 300 then return; end if;

  insert into public.site_visit_days as d (day, visitors, page_views) values (today, 1, 1)
    on conflict (day) do update set visitors = d.visitors + case when seen = 1 then 1 else 0 end,
                                    page_views = d.page_views + 1;
  insert into public.site_visit_pages as p (day, page, views) values (today, path, 1)
    on conflict (day, page) do update set views = p.views + 1;

  -- forget browser numbers after 3 days; they are only needed to count each browser once a day
  if seen = 1 then delete from public.site_visit_seen where day < today - 2; end if;
end $$;

-- The numbers shown at the foot of every page
create or replace function public.site_visit_total()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'visitors',   coalesce(sum(visitors), 0),
    'page_views', coalesce(sum(page_views), 0),
    'since',      min(day))
  from public.site_visit_days;
$$;

revoke all on function public.record_site_visit(text, uuid) from public;
revoke all on function public.site_visit_total() from public;
grant execute on function public.record_site_visit(text, uuid) to anon, authenticated;
grant execute on function public.site_visit_total() to anon, authenticated;
