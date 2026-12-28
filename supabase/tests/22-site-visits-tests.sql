-- =====================================================================
-- CI ONLY — visitor count: the website counts page views and visitors through two functions;
-- visitors cannot read or change the counts; admins can, staff may read them. Any failure stops the build.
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


select pg_temp.check((select bool_and(relrowsecurity) from pg_class where oid in ('public.site_visit_days'::regclass, 'public.site_visit_pages'::regclass, 'public.site_visit_seen'::regclass)), 'RLS on the three visit tables');

-- ---------- Visitors ----------
select pg_temp.login('anon');
select pg_temp.expect($$select public.record_site_visit('/', '0b0e2b2a-0000-4000-8000-000000000001')$$, false, 'a visitor opening the home page is counted');
select public.record_site_visit('/prayers', '0b0e2b2a-0000-4000-8000-000000000001');
select public.record_site_visit('/org/shiv-mandir', '0b0e2b2a-0000-4000-8000-000000000001');
select public.record_site_visit('/prayers', '0b0e2b2a-0000-4000-8000-000000000002');
select public.record_site_visit('/admin/dashboard', '0b0e2b2a-0000-4000-8000-000000000003');
select public.record_site_visit('/<script>', '0b0e2b2a-0000-4000-8000-000000000004');
select public.record_site_visit('/', null);
select pg_temp.check((public.site_visit_total()->>'visitors')::int = 2, 'two browsers = two visitors (admin pages, odd paths and no browser number are not counted)');
select pg_temp.check((public.site_visit_total()->>'page_views')::int = 4, 'four page views');
select pg_temp.check((public.site_visit_total()->>'since')::date = (now() at time zone 'Asia/Dhaka')::date, 'counting started today, Bangladesh time');
select pg_temp.check((select count(*) from public.site_visit_days) = 0, 'visitor cannot read the daily counts');
select pg_temp.check((select count(*) from public.site_visit_pages) = 0, 'visitor cannot read the page counts');
select pg_temp.check((select count(*) from public.site_visit_seen) = 0, 'visitor cannot read the browser numbers');
select pg_temp.expect($$insert into public.site_visit_days (day, visitors, page_views) values (current_date + 1, 99999, 99999)$$, true, 'visitor cannot write a count directly');
select pg_temp.check(pg_temp.rows($$update public.site_visit_days set visitors = 99999$$) = 0, 'visitor cannot change a count');
select pg_temp.check(pg_temp.rows($$delete from public.site_visit_days$$) = 0, 'visitor cannot delete a count');
-- reloading 400 times counts as at most 300 page views and still one visitor
select public.record_site_visit('/', '0b0e2b2a-0000-4000-8000-000000000005') from generate_series(1, 400);
select pg_temp.check((public.site_visit_total()->>'page_views')::int = 304, 'one browser counts for at most 300 page views a day');
select pg_temp.check((public.site_visit_total()->>'visitors')::int = 3, 'and as one visitor');
reset role;

-- ---------- Logged in, but not an admin ----------
select pg_temp.login('nobody');
select pg_temp.check((select count(*) from public.site_visit_days) = 0, 'a user without a role cannot read the counts');
reset role;

-- ---------- Office staff ----------
select pg_temp.login('secretary');
select pg_temp.check((select count(*) from public.site_visit_days) = 1, 'office staff read the daily counts');
select pg_temp.check((select views from public.site_visit_pages where page = '/prayers') = 2, 'office staff read the page counts: /prayers read twice');
select pg_temp.check(pg_temp.rows($$update public.site_visit_days set visitors = 0$$) = 0, 'office staff cannot change the counts');
reset role;

-- ---------- Main admin ----------
select pg_temp.login('main');
select pg_temp.check((select visitors from public.site_visit_days) = 3, 'main admin reads 3 visitors today');
select pg_temp.check(pg_temp.rows($$delete from public.site_visit_pages where page = '/org/shiv-mandir'$$) = 1, 'main admin can correct the page counts');
reset role;

-- old browser numbers are forgotten after 3 days
insert into public.site_visit_seen (day, browser) values ((now() at time zone 'Asia/Dhaka')::date - 5, '0b0e2b2a-0000-4000-8000-000000000009');
select pg_temp.login('anon');
select public.record_site_visit('/', '0b0e2b2a-0000-4000-8000-00000000000a');
reset role;
select pg_temp.check((select count(*) from public.site_visit_seen where browser = '0b0e2b2a-0000-4000-8000-000000000009') = 0, 'browser numbers older than 3 days are deleted');

\echo SITE VISIT TESTS PASSED
