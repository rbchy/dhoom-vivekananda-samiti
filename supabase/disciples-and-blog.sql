-- Disciple / member registration and the devotees' blog (comments and advice)
-- Run once in Supabase → SQL Editor. Safe to run again.
--
--   disciple_registrations — sent from /disciple-registration. Private: only admins can read them
--                            (phone, email, address never appear on the website).
--   blog_posts             — comments, advice and memories sent from /blog, written or spoken (a voice
--                            recording in the storage bucket "voice-notes", with its text). Shown on the
--                            website only after an admin approves them (Admin → Disciples & Blog).
--   notified_at            — set by the notify-admin Edge Function once the admin has been e-mailed.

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
alter table public.disciple_registrations add column if not exists notified_at timestamptz;
create index if not exists disciple_registrations_status_idx on public.disciple_registrations (status, created_at desc);
alter table public.disciple_registrations enable row level security;
drop policy if exists "disciple_registrations public send" on public.disciple_registrations;
create policy "disciple_registrations public send" on public.disciple_registrations
  for insert to anon, authenticated with check (status = 'pending' and admin_note is null and notified_at is null);
drop policy if exists "disciple_registrations admin all" on public.disciple_registrations;
create policy "disciple_registrations admin all" on public.disciple_registrations
  for all using (public.is_temple_admin()) with check (public.is_temple_admin());

create table if not exists public.blog_posts (
  id           uuid primary key default gen_random_uuid(),
  author_name  text not null check (char_length(trim(author_name)) between 2 and 100),
  place        text check (place is null or char_length(place) <= 100),
  kind         text not null default 'comment',
  prayer_id    text check (prayer_id is null or char_length(prayer_id) <= 60),   -- which prayer it is about (empty = the whole page)
  message      text not null default '',
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at   timestamptz not null default now()
);
-- Voice posts and memories (added later — safe if the table already exists)
alter table public.blog_posts add column if not exists audio_url text check (audio_url is null or (char_length(audio_url) <= 500 and audio_url ~* '^https://'));
alter table public.blog_posts add column if not exists language text check (language is null or language in ('bn', 'en', 'hi'));
alter table public.blog_posts add column if not exists notified_at timestamptz;
alter table public.blog_posts alter column message set default '';
alter table public.blog_posts drop constraint if exists blog_posts_kind_check;
alter table public.blog_posts add constraint blog_posts_kind_check check (kind in ('comment', 'advice', 'memory'));
alter table public.blog_posts drop constraint if exists blog_posts_message_check;
alter table public.blog_posts add constraint blog_posts_message_check check (
  char_length(message) <= 4000 and (char_length(trim(message)) >= 10 or audio_url is not null));
create index if not exists blog_posts_status_idx on public.blog_posts (status, created_at desc);
alter table public.blog_posts enable row level security;
drop policy if exists "blog_posts public read" on public.blog_posts;
create policy "blog_posts public read" on public.blog_posts
  for select using (status = 'approved' or public.is_temple_admin());
drop policy if exists "blog_posts public send" on public.blog_posts;
create policy "blog_posts public send" on public.blog_posts
  for insert to anon, authenticated with check (status = 'pending' and notified_at is null
    and (audio_url is null or audio_url like '%/storage/v1/object/public/voice-notes/blog/%'));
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

-- Voice recordings: public bucket "voice-notes" (files have random names). Visitors may only ADD a file
-- under blog/, of an audio type, up to 10 MB; only admins can list and delete them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice-notes', 'voice-notes', true, 10485760,
        array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/wav', 'audio/x-m4a'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "voice-notes public upload" on storage.objects;
create policy "voice-notes public upload" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'voice-notes' and (storage.foldername(name))[1] = 'blog');
-- Admins may list (and so delete) the files; deleting needs the file to be visible first
drop policy if exists "voice-notes admin read" on storage.objects;
create policy "voice-notes admin read" on storage.objects
  for select using (bucket_id = 'voice-notes' and public.is_temple_admin());
drop policy if exists "voice-notes admin delete" on storage.objects;
create policy "voice-notes admin delete" on storage.objects
  for delete using (bucket_id = 'voice-notes' and public.is_temple_admin());
