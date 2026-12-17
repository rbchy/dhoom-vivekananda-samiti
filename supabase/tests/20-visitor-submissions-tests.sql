-- =====================================================================
-- CI ONLY — what website visitors may send, and who may read it:
-- Holy Visits memories, Bhavadhara organisations, disciple / member registrations,
-- devotees' blog posts and their voice recordings. Any failure stops the build.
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

select pg_temp.check(not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity), 'RLS on every public table (visitor tables included)');

-- The main admin publishes one visit, one approved memory and one approved blog post
select pg_temp.login('main');
insert into public.maharaj_visits (id, monk_name_en, visit_date) values ('20000000-0000-0000-0000-000000000001', 'Test Swami Maharaj', '2024-02-10');
insert into public.visit_memories (visit_id, author_name, memory, status) values ('20000000-0000-0000-0000-000000000001', 'Shown Writer', 'An approved memory of the visit, shown to all.', 'approved');
insert into public.blog_posts (author_name, kind, message, status) values ('Shown Bhakta', 'memory', 'An approved memory of the Samiti, shown to all.', 'approved');
reset role;

-- ---------- Visitors ----------
select pg_temp.login('anon');

-- Disciple / member registration: may send, may never read
select pg_temp.expect($$insert into public.disciple_registrations (full_name, phone, address) values ('Test Shishya', '01700000000', 'Test Village, Mirsharai')$$, false, 'visitor can register');
select pg_temp.expect($$insert into public.disciple_registrations (full_name, phone, address, is_initiated, diksha_guru, diksha_year, help_with) values ('Test Bhakta', '01700000001', 'Test Village', true, 'Test Swami', 2015, '{festival,seva}')$$, false, 'visitor can register with initiation details');
select pg_temp.expect($$insert into public.disciple_registrations (full_name, phone, address, status) values ('Pushy', '01700000002', 'Somewhere', 'approved')$$, true, 'visitor cannot register as already accepted');
select pg_temp.expect($$insert into public.disciple_registrations (full_name, phone, address, admin_note) values ('Pushy', '01700000003', 'Somewhere', 'VIP')$$, true, 'visitor cannot write the admin note');
select pg_temp.expect($$insert into public.disciple_registrations (full_name, phone, address, notified_at) values ('Pushy', '01700000004', 'Somewhere', now())$$, true, 'visitor cannot mark the admin as e-mailed');
select pg_temp.expect($$insert into public.disciple_registrations (full_name, phone, address, help_with) values ('Pushy', '01700000005', 'Somewhere', '{hacking}')$$, true, 'visitor cannot add an unknown help option');
select pg_temp.expect($$insert into public.disciple_registrations (full_name, phone, address) values ('X', '01700000006', 'Somewhere')$$, true, 'a name must have at least 2 letters');
select pg_temp.expect($$insert into public.disciple_registrations (full_name, phone, address, date_of_birth) values ('Future Baby', '01700000007', 'Somewhere', current_date + 1)$$, true, 'date of birth cannot be in the future');
select pg_temp.check((select count(*) from public.disciple_registrations) = 0, 'visitor cannot read any registration (phones and addresses stay private)');
select pg_temp.check(pg_temp.rows($$update public.disciple_registrations set status = 'approved'$$) = 0, 'visitor cannot accept registrations');
select pg_temp.check(pg_temp.rows($$delete from public.disciple_registrations$$) = 0, 'visitor cannot delete registrations');

-- Devotees' blog: send as waiting only; read approved only
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message) values ('Test Writer', 'advice', 'Please add the meaning of each stotram.')$$, false, 'visitor can send a written post');
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message, audio_url) values ('Test Speaker', 'memory', '', 'https://ppqeivrtuzytlnznbpzq.supabase.co/storage/v1/object/public/voice-notes/blog/0b0e2b2a-0000-4000-8000-000000000001.webm')$$, false, 'visitor can send a voice-only memory (no text)');
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message, status) values ('Pushy', 'comment', 'Approve me straight away please.', 'approved')$$, true, 'visitor cannot publish a post directly');
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message) values ('Short', 'comment', 'too short')$$, true, 'a written post needs at least 10 letters');
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message, audio_url) values ('Linker', 'memory', '', 'https://evil.example.com/voice.mp3')$$, true, 'a recording must come from the voice-notes bucket');
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message, audio_url) values ('Linker', 'memory', '', 'http://x.supabase.co/storage/v1/object/public/voice-notes/blog/a.webm')$$, true, 'a recording link must be https');
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message) values ('Spammer', 'advert', 'Buy cheap things here now!!')$$, true, 'a post must be a memory, comment or advice');
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message, language) values ('Writer', 'comment', 'A comment in an odd language.', 'xx')$$, true, 'language must be Bangla, English or Hindi');
select pg_temp.expect($$insert into public.blog_posts (author_name, kind, message, notified_at) values ('Writer', 'comment', 'Trying to stop the admin e-mail.', now())$$, true, 'visitor cannot mark a post as e-mailed');
select pg_temp.check((select count(*) from public.blog_posts) = 1, 'visitor sees only the approved blog post');
select pg_temp.check((select author_name from public.blog_posts) = 'Shown Bhakta', 'the post a visitor sees is the approved one');
select pg_temp.check(pg_temp.rows($$update public.blog_posts set status = 'approved'$$) = 0, 'visitor cannot approve posts');
select pg_temp.check(pg_temp.rows($$delete from public.blog_posts$$) = 0, 'visitor cannot delete posts');

-- Voice recordings in storage: only into voice-notes/blog/, never delete
select pg_temp.expect($$insert into storage.objects (bucket_id, name) values ('voice-notes', 'blog/0b0e2b2a-0000-4000-8000-000000000001.webm')$$, false, 'visitor can upload a recording into voice-notes/blog/');
select pg_temp.expect($$insert into storage.objects (bucket_id, name) values ('voice-notes', 'admin/evil.webm')$$, true, 'visitor cannot upload outside the blog folder');
select pg_temp.expect($$insert into storage.objects (bucket_id, name) values ('voice-notes', 'evil.webm')$$, true, 'visitor cannot upload to the top of the bucket');
select pg_temp.check(pg_temp.rows($$delete from storage.objects where bucket_id = 'voice-notes'$$) = 0, 'visitor cannot delete recordings');

-- Holy Visits memories: send as waiting only; read approved only; private contact never readable
select pg_temp.expect($$insert into public.visit_memories (visit_id, author_name, memory) values ('20000000-0000-0000-0000-000000000001', 'Test Devotee', 'A memory of the visit sent by a visitor.')$$, false, 'visitor can send a memory of a visit');
select pg_temp.expect($$insert into public.visit_memories (visit_id, author_name, memory, status) values ('20000000-0000-0000-0000-000000000001', 'Pushy', 'A memory that tries to skip approval.', 'approved')$$, true, 'visitor cannot publish a memory directly');
select pg_temp.check((select count(*) from public.visit_memories) = 1, 'visitor sees only the approved memory');
select pg_temp.expect($$insert into public.submission_contacts (kind, ref_id, email) values ('memory', gen_random_uuid(), 'me@example.com')$$, false, 'visitor can leave a private contact');
select pg_temp.check((select count(*) from public.submission_contacts) = 0, 'visitor cannot read private contacts');
select pg_temp.expect($$insert into public.bhavadhara_orgs (name_en, country, status) values ('Pushy Ashram', 'Testland', 'approved')$$, true, 'visitor cannot publish a Bhavadhara organisation directly');
select pg_temp.expect($$insert into public.bhavadhara_orgs (name_en, country) values ('Test Vedanta Centre', 'Testland')$$, false, 'visitor can suggest a Bhavadhara organisation');
reset role;

-- ---------- Logged in, but not an admin ----------
select pg_temp.login('nobody');
select pg_temp.check((select count(*) from public.disciple_registrations) = 0, 'user without a role cannot read registrations');
select pg_temp.check((select count(*) from public.blog_posts where status = 'pending') = 0, 'user without a role cannot read waiting posts');
reset role;
select pg_temp.login('secretary');
select pg_temp.check(pg_temp.rows($$update public.blog_posts set status = 'approved'$$) = 0, 'secretary cannot approve blog posts');
select pg_temp.check(pg_temp.rows($$update public.disciple_registrations set status = 'approved'$$) = 0, 'secretary cannot accept registrations');
reset role;

-- ---------- Main admin ----------
select pg_temp.login('main');
select pg_temp.check((select count(*) from public.disciple_registrations) = 2, 'main admin reads every registration');
select pg_temp.check((select count(*) from public.blog_posts) = 3, 'main admin reads every post, waiting ones too');
select pg_temp.check(pg_temp.rows($$update public.blog_posts set status = 'approved' where author_name = 'Test Writer'$$) = 1, 'main admin approves a post');
select pg_temp.check(pg_temp.rows($$update public.blog_posts set message = 'Corrected text of the voice memory.' where author_name = 'Test Speaker'$$) = 1, 'main admin corrects the text of a voice memory');
select pg_temp.check(pg_temp.rows($$update public.disciple_registrations set status = 'approved', admin_note = 'Spoke on the phone' where full_name = 'Test Shishya'$$) = 1, 'main admin accepts a registration with a note');
select pg_temp.check(pg_temp.rows($$delete from storage.objects where bucket_id = 'voice-notes'$$) = 1, 'main admin deletes a recording');
select pg_temp.check((select count(*) from public.submission_contacts) = 1, 'main admin reads private contacts');
reset role;

select pg_temp.login('anon');
select pg_temp.check((select count(*) from public.blog_posts) = 2, 'after approval the visitor sees the new post too');
reset role;

-- The voice-notes bucket only takes sound files, up to 10 MB
select pg_temp.check((select public and file_size_limit = 10485760 and 'audio/webm' = any(allowed_mime_types) and not ('text/html' = any(allowed_mime_types))
  from storage.buckets where id = 'voice-notes'), 'voice-notes bucket: public, 10 MB, sound files only');

\echo VISITOR SUBMISSION TESTS PASSED
