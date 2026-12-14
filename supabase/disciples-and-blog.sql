-- Disciple / member registration and the devotees' blog (comments and advice)
-- Run once in Supabase → SQL Editor. Safe to run again.
--
--   disciple_registrations — sent from /disciple-registration. Private: only admins can read them
--                            (phone, email, address never appear on the website).
--   blog_posts             — comments and advice sent from /blog. Shown on the website only after an
--                            admin approves them (Admin → Disciples & Blog).

create table if not exists public.disciple_registrations (
  id             uuid primary key default gen_random_uuid(),
  full_name      text not null check (char_length(trim(full_name)) between 2 and 100),
  guardian_name  text check (guardian_name is null or char_length(guardian_name) <= 100),   -- father's / husband's name
  date_of_birth  date check (date_of_birth is null or date_of_birth between '1900-01-01' and current_date),
  phone          text not null check (char_length(trim(phone)) between 7 and 30),
  email          text check (email is null or char_length(email) <= 254),
  address        text not null check (char_length(trim(address)) between 5 and 300),
  occupation     text check (occupation is null or char_length(occupation) <= 100),
  is_initiated   boolean not null default false,                                           -- has taken diksha
  diksha_guru    text check (diksha_guru is null or char_length(diksha_guru) <= 150),
  diksha_year    integer check (diksha_year is null or diksha_year between 1900 and 2100),
  help_with      text[] not null default '{}'
                 check (help_with <@ array['puja','seva','festival','clinic','study']::text[]),
  message        text check (message is null or char_length(message) <= 1000),
  status         text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note     text check (admin_note is null or char_length(admin_note) <= 500),
  created_at     timestamptz not null default now()
);
create index if not exists disciple_registrations_status_idx on public.disciple_registrations (status, created_at desc);
alter table public.disciple_registrations enable row level security;
drop policy if exists "disciple_registrations public send" on public.disciple_registrations;
create policy "disciple_registrations public send" on public.disciple_registrations
  for insert to anon, authenticated with check (status = 'pending' and admin_note is null);
drop policy if exists "disciple_registrations admin all" on public.disciple_registrations;
create policy "disciple_registrations admin all" on public.disciple_registrations
  for all using (public.is_temple_admin()) with check (public.is_temple_admin());

create table if not exists public.blog_posts (
  id           uuid primary key default gen_random_uuid(),
  author_name  text not null check (char_length(trim(author_name)) between 2 and 100),
  place        text check (place is null or char_length(place) <= 100),
  kind         text not null default 'comment' check (kind in ('comment', 'advice')),
  prayer_id    text check (prayer_id is null or char_length(prayer_id) <= 60),   -- which prayer it is about (empty = the whole page)
  message      text not null check (char_length(trim(message)) between 10 and 2000),
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at   timestamptz not null default now()
);
create index if not exists blog_posts_status_idx on public.blog_posts (status, created_at desc);
alter table public.blog_posts enable row level security;
drop policy if exists "blog_posts public read" on public.blog_posts;
create policy "blog_posts public read" on public.blog_posts
  for select using (status = 'approved' or public.is_temple_admin());
drop policy if exists "blog_posts public send" on public.blog_posts;
create policy "blog_posts public send" on public.blog_posts
  for insert to anon, authenticated with check (status = 'pending');
drop policy if exists "blog_posts admin write" on public.blog_posts;
create policy "blog_posts admin write" on public.blog_posts
  for all using (public.is_temple_admin()) with check (public.is_temple_admin());

-- Office staff may read both lists (they cannot change them)
drop policy if exists "disciple_registrations staff read" on public.disciple_registrations;
drop policy if exists "blog_posts staff read" on public.blog_posts;
do $$
begin
  if to_regprocedure('public.is_staff()') is not null then
    create policy "disciple_registrations staff read" on public.disciple_registrations for select to authenticated using (public.is_staff());
    create policy "blog_posts staff read" on public.blog_posts for select to authenticated using (public.is_staff());
  end if;
end $$;
