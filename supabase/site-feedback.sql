-- Website feedback from testers and visitors: the "মতামত দিন / Feedback" tab on every page
-- Run once in Supabase → SQL Editor, after disciples-and-blog.sql. Safe to run again.
--
--   site_feedback — 1–5 stars and/or a comment, typed or spoken (recording in the storage bucket
--                   "voice-notes" under feedback/), with the page and the kind of device it came from.
--                   Private: never shown on the website. Admins read it in Admin → Website feedback;
--                   status 'pending' = new, 'done' = dealt with.
--   notified_at   — set by the notify-admin Edge Function once the admin has been e-mailed.

create table if not exists public.site_feedback (
  id           uuid primary key default gen_random_uuid(),
  rating       smallint check (rating is null or rating between 1 and 5),
  message      text not null default '' check (char_length(message) <= 2000),
  author_name  text check (author_name is null or char_length(author_name) <= 100),
  page         text not null default '/' check (char_length(page) between 1 and 200),
  device       text not null default 'other' check (device in ('iphone', 'ipad', 'android', 'mac', 'windows', 'linux', 'other')),
  browser      text check (browser is null or char_length(browser) <= 40),
  screen       text check (screen is null or screen ~ '^[0-9]{2,5}x[0-9]{2,5}$'),
  language     text check (language is null or char_length(language) <= 5),
  audio_url    text check (audio_url is null or (char_length(audio_url) <= 500 and audio_url ~* '^https://')),
  status       text not null default 'pending' check (status in ('pending', 'done')),
  admin_note   text check (admin_note is null or char_length(admin_note) <= 500),
  created_at   timestamptz not null default now(),
  notified_at  timestamptz,
  -- something to read or hear: stars, a few words, or a recording
  constraint site_feedback_has_content check (rating is not null or char_length(trim(message)) >= 3 or audio_url is not null)
);
create index if not exists site_feedback_status_idx on public.site_feedback (status, created_at desc);
alter table public.site_feedback enable row level security;

-- Anyone may send feedback (new, without an admin note); nobody but admins may read, change or delete it
drop policy if exists "site_feedback public send" on public.site_feedback;
create policy "site_feedback public send" on public.site_feedback
  for insert to anon, authenticated with check (status = 'pending' and admin_note is null and notified_at is null
    and (audio_url is null or audio_url like '%/storage/v1/object/public/voice-notes/feedback/%'));
drop policy if exists "site_feedback admin all" on public.site_feedback;
create policy "site_feedback admin all" on public.site_feedback
  for all using (public.is_temple_admin()) with check (public.is_temple_admin());

-- Office staff may read it (they cannot change it)
drop policy if exists "site_feedback staff read" on public.site_feedback;
do $$
begin
  if to_regprocedure('public.is_staff()') is not null then
    create policy "site_feedback staff read" on public.site_feedback for select to authenticated using (public.is_staff());
  end if;
end $$;

-- Spoken feedback goes into the voice-notes bucket too, under feedback/ (blog/ stays as it was)
drop policy if exists "voice-notes public upload" on storage.objects;
create policy "voice-notes public upload" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'voice-notes' and (storage.foldername(name))[1] in ('blog', 'feedback'));
