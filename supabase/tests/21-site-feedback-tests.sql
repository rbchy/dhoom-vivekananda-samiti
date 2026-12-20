-- =====================================================================
-- CI ONLY — website feedback (the "মতামত দিন / Feedback" tab): visitors may send it,
-- only admins may read, change or delete it; staff may read it. Any failure stops the build.
-- Users: main = main admin, secretary, nobody = logged in without a role, anon = visitor.
-- =====================================================================
\set ON_ERROR_STOP 1
\pset tuples_only on
\pset format unaligned

create or replace function pg_temp.login(who text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub',
    case who when 'main' then '00000000-0000-0000-0000-00000000000a'
             when 'secretary' then '00000000-0000-0000-0000-00000000000c'
             when 'nobody' then '00000000-0000-0000-0000-00000000000d'
             else '' end, false);
  execute format('set role %I', case when who = 'anon' then 'anon' else 'authenticated' end);
end $$;

-- expect(sql, should_fail, label)
create or replace function pg_temp.expect(q text, should_fail boolean, label text) returns void language plpgsql as $$
declare failed boolean := false; msg text;
begin
  begin execute q; exception when others then failed := true; msg := sqlerrm; end;
  if failed <> should_fail then
    raise exception 'TEST FAILED: % (expected %, got %)', label,
      case when should_fail then 'an error' else 'success' end, coalesce(msg, 'success');
  end if;
  raise notice 'ok - %', label;
end $$;

create or replace function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'TEST FAILED: %', label; end if;
  raise notice 'ok - %', label;
end $$;

-- rows(sql) = how many rows a statement touched (RLS hides rows silently instead of failing)
create or replace function pg_temp.rows(q text) returns bigint language plpgsql as $$
declare n bigint;
begin execute format('with x as (%s returning 1) select count(*) from x', q) into n; return n; end $$;


select pg_temp.check((select relrowsecurity from pg_class where oid = 'public.site_feedback'::regclass), 'RLS on site_feedback');

-- ---------- Visitors ----------
select pg_temp.login('anon');
select pg_temp.expect($$insert into public.site_feedback (rating, message, page, device, browser, screen, language) values (5, 'Very easy to use on my phone', '/prayers', 'iphone', 'Safari', '390x844', 'bn')$$, false, 'visitor can send stars and a comment');
select pg_temp.expect($$insert into public.site_feedback (rating, page, device) values (3, '/', 'android')$$, false, 'visitor can send only stars');
select pg_temp.expect($$insert into public.site_feedback (message, page, device, author_name) values ('The text is too small', '/blog', 'windows', 'Test Tester')$$, false, 'visitor can send only a comment, with a name');
select pg_temp.expect($$insert into public.site_feedback (page, device, audio_url) values ('/', 'mac', 'https://ppqeivrtuzytlnznbpzq.supabase.co/storage/v1/object/public/voice-notes/feedback/0b0e2b2a-0000-4000-8000-000000000009.webm')$$, false, 'visitor can send spoken feedback only');
select pg_temp.expect($$insert into public.site_feedback (page, device) values ('/', 'android')$$, true, 'empty feedback (no stars, text or recording) is refused');
select pg_temp.expect($$insert into public.site_feedback (rating, page, device) values (6, '/', 'android')$$, true, 'stars must be 1 to 5');
select pg_temp.expect($$insert into public.site_feedback (rating, page, device) values (0, '/', 'android')$$, true, 'zero stars is refused');
select pg_temp.expect($$insert into public.site_feedback (rating, page, device) values (4, '/', 'toaster')$$, true, 'unknown device kind is refused');
select pg_temp.expect($$insert into public.site_feedback (rating, page, device, screen) values (4, '/', 'mac', '<script>')$$, true, 'screen size must look like 390x844');
select pg_temp.expect($$insert into public.site_feedback (message, page, device) values (repeat('x', 2001), '/', 'mac')$$, true, 'a comment longer than 2000 letters is refused');
select pg_temp.expect($$insert into public.site_feedback (rating, page, device, status) values (5, '/', 'mac', 'done')$$, true, 'visitor cannot send feedback marked as dealt with');
select pg_temp.expect($$insert into public.site_feedback (rating, page, device, admin_note) values (5, '/', 'mac', 'sneaky')$$, true, 'visitor cannot write an admin note');
select pg_temp.expect($$insert into public.site_feedback (rating, page, device, notified_at) values (5, '/', 'mac', now())$$, true, 'visitor cannot mark feedback as already e-mailed');
select pg_temp.expect($$insert into public.site_feedback (page, device, audio_url) values ('/', 'mac', 'https://ppqeivrtuzytlnznbpzq.supabase.co/storage/v1/object/public/voice-notes/blog/a.webm')$$, true, 'a feedback recording must be in the feedback folder');
select pg_temp.expect($$insert into public.site_feedback (page, device, audio_url) values ('/', 'mac', 'https://evil.example.com/a.mp3')$$, true, 'a feedback recording must come from the voice-notes bucket');
select pg_temp.check((select count(*) from public.site_feedback) = 0, 'visitor cannot read any feedback');
select pg_temp.check(pg_temp.rows($$update public.site_feedback set message = 'changed'$$) = 0, 'visitor cannot change feedback');
select pg_temp.check(pg_temp.rows($$delete from public.site_feedback$$) = 0, 'visitor cannot delete feedback');
-- Recordings: feedback/ and blog/ are allowed, nothing else
select pg_temp.expect($$insert into storage.objects (bucket_id, name) values ('voice-notes', 'feedback/0b0e2b2a-0000-4000-8000-000000000009.webm')$$, false, 'visitor can upload a recording into voice-notes/feedback/');
select pg_temp.expect($$insert into storage.objects (bucket_id, name) values ('voice-notes', 'blog/0b0e2b2a-0000-4000-8000-00000000000a.webm')$$, false, 'visitor can still upload a blog recording');
select pg_temp.expect($$insert into storage.objects (bucket_id, name) values ('voice-notes', 'other/evil.webm')$$, true, 'visitor cannot upload outside blog/ and feedback/');
reset role;

-- ---------- Logged in, but not an admin ----------
select pg_temp.login('nobody');
select pg_temp.check((select count(*) from public.site_feedback) = 0, 'a user without a role cannot read feedback');
reset role;

-- ---------- Main admin ----------
select pg_temp.login('main');
select pg_temp.check((select count(*) from public.site_feedback) = 4, 'main admin reads all feedback');
select pg_temp.check(pg_temp.rows($$update public.site_feedback set status = 'done', admin_note = 'Made the text larger' where page = '/blog'$$) = 1, 'main admin marks feedback as dealt with, with a note');
select pg_temp.check(pg_temp.rows($$delete from public.site_feedback where device = 'android'$$) = 1, 'main admin deletes feedback');
reset role;

\echo SITE FEEDBACK TESTS PASSED
