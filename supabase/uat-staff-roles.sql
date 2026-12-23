-- =====================================================================
-- TEST (UAT) DATABASE ONLY — give the test logins their staff roles.
-- 1. First make the users in Supabase → Authentication → Users → Add user
--    (e-mail + password, "Auto Confirm User" ticked).
-- 2. Put their e-mail addresses below (one per role, or more), then Run.
-- Safe to run again. NEVER run this on the live database.
-- =====================================================================

insert into public.admin_profiles (user_id, role)
select u.id, w.role
from (values
  ('uat-main@example.com',      'admin'),           -- Main admin / প্রধান অ্যাডমিন
  ('uat-accounts@example.com',  'accounts_admin'),  -- Accounts admin / হিসাব অ্যাডমিন
  ('uat-accounts2@example.com', 'accounts_admin'),  -- a 2nd accounts admin, to verify the 1st one's entries
  ('uat-secretary@example.com', 'secretary')        -- Secretary / সম্পাদক
) as w (email, role)
join auth.users u on lower(u.email) = lower(w.email)
on conflict (user_id) do update set role = excluded.role;

-- Check: every test login and its role (an e-mail missing here has no user yet)
select u.email, p.role from public.admin_profiles p join auth.users u on u.id = p.user_id order by p.role, u.email;
