-- =====================================================================
-- ACCOUNTS TEST DATA — for checking the account book (ledger), the income &
-- expenditure statements and the money receipts.
--
--   12 donations            (office + online; verified, waiting and rejected)
--   10 monthly subscribers   (active, paused, new request)
--   16 subscription payments (11 verified, 5 waiting for verification)
--   10 other income entries  ( 7 verified, 3 waiting)
--   10 expenditure entries   ( 7 verified, 3 waiting)
--
-- Dates are spread over the last two months, so the fortnightly, monthly and
-- "awaiting verification" (Annexure B) parts of the statements all have rows.
-- Every test row is clearly marked: id starts with 7e570000-0000-4000-8000-0000000001..,
-- names say "Test", receipt numbers start with DVS-TEST, phones use the fictional
-- 555-01xx range and e-mails use example.com (so no real person gets a receipt).
--
-- Supabase → SQL Editor → paste → Run. Safe to run more than once.
-- Remove it all again with remove-test-data.sql (your real data is not touched).
-- =====================================================================

create or replace function pg_temp.tid(n int) returns uuid language sql immutable as
$$ select ('7e570000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;

-- ---------------------------------------------------------------------
-- 1. Donations (status 'verified' = counted in the accounts at once;
--    'pending' = online gift whose transaction ID is still to be checked;
--    'rejected' = money not found, never counted)
-- ---------------------------------------------------------------------
insert into public.donations (id, channel, donor_name, phone, email, amount, currency, method, transaction_ref, receipt_no, purpose, donated_on, status, notes) values
  (pg_temp.tid(101), 'office', 'Test Donor — Ramesh Das',     '+1 (215) 555-0161', 'test-donor-101@example.com', 5000, 'BDT', 'cash',   null,          'DVS-TEST-0101', 'General temple fund',        current_date - 2,  'verified', 'test data — accounts check'),
  (pg_temp.tid(102), 'office', 'Test Donor — Anjali Nath',    '+1 (215) 555-0162', null,                         2000, 'BDT', 'bkash',  'BKTEST0102',  'DVS-TEST-0102', 'Shyama Puja (Kali Puja)',    current_date - 6,  'verified', 'test data — accounts check'),
  (pg_temp.tid(103), 'office', 'Test Donor — Subrata Dutta',  null,                null,                         1000, 'BDT', 'cash',   null,          'DVS-TEST-0103', 'Annual clothes distribution', current_date - 11, 'verified', 'test data — accounts check'),
  (pg_temp.tid(104), 'office', 'Test Donor — Mitali Acharya', '+1 (215) 555-0164', 'test-donor-104@example.com', 10000,'BDT', 'cheque', 'CHQTEST104',  'DVS-TEST-0104', 'Community clinic',           current_date - 17, 'verified', 'test data — accounts check'),
  (pg_temp.tid(105), 'office', 'Test Donor — Pradip Nath',    '+1 (215) 555-0165', null,                         1500, 'BDT', 'nagad',  'NGTEST0105',  'DVS-TEST-0105', 'Gita Learning Centre',       current_date - 24, 'verified', 'test data — accounts check'),
  (pg_temp.tid(106), 'office', 'Test Donor — Swapna Chowdhury', null,              null,                          500, 'BDT', 'cash',   null,          'DVS-TEST-0106', 'General temple fund',        current_date - 33, 'verified', 'test data — accounts check'),
  (pg_temp.tid(107), 'office', 'Test Donor — Abroad Family',  '+1 (215) 555-0167', 'test-donor-107@example.com',  100, 'USD', 'bank',   'WIRETEST107', 'DVS-TEST-0107', 'Basanti Durga Puja',         current_date - 41, 'verified', 'test data — accounts check'),
  (pg_temp.tid(108), 'online', 'Test Donor — Online One',     '+1 (215) 555-0168', 'test-donor-108@example.com', 3000, 'BDT', 'bkash',  'BKTEST0108',  'DVS-TEST-0108', 'General temple fund',        current_date - 9,  'verified', 'test data — accounts check'),
  (pg_temp.tid(109), 'online', 'Test Donor — Online Two',     '+1 (215) 555-0169', 'test-donor-109@example.com',   51, 'USD', 'card',   'PI-TEST-0109','DVS-TEST-0109', 'Community clinic',           current_date - 28, 'verified', 'test data — accounts check'),
  (pg_temp.tid(110), 'online', 'Test Donor — Online Three',   '+1 (215) 555-0170', null,                          750, 'BDT', 'bkash',  'BKTEST0110',  null,            'General temple fund',        current_date - 1,  'pending',  'test data — waiting: check the bKash transaction ID, then Verify'),
  (pg_temp.tid(111), 'online', 'Test Donor — Online Four',    '+1 (215) 555-0171', 'test-donor-111@example.com', 2500, 'BDT', 'bank',   'BANKTEST111', null,            'Annual clothes distribution', current_date,     'pending',  'test data — waiting: check the bank statement, then Verify'),
  (pg_temp.tid(112), 'online', 'Test Donor — Online Five',    '+1 (215) 555-0172', null,                          300, 'BDT', 'rocket', 'RKTEST0112',  null,            'General temple fund',        current_date - 5,  'rejected', 'test data — transaction not found, never counted')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 2. Monthly subscribers
-- ---------------------------------------------------------------------
insert into public.subscriptions (id, donor_name, phone, email, monthly_amount, currency, payment_method, start_month, status, source, notes) values
  (pg_temp.tid(101), 'Test Subscriber — Biplob Nath',     '+1 (215) 555-0181', 'test-sub-101@example.com', 500,  'BDT', 'bkash', date_trunc('month', current_date - interval '2 months')::date, 'active',  'office', 'test data — accounts check'),
  (pg_temp.tid(102), 'Test Subscriber — Rina Dutta',      '+1 (215) 555-0182', null,                       300,  'BDT', 'cash',  date_trunc('month', current_date - interval '2 months')::date, 'active',  'office', 'test data — accounts check'),
  (pg_temp.tid(103), 'Test Subscriber — Tapan Acharya',   '+1 (215) 555-0183', null,                       1000, 'BDT', 'bank',  date_trunc('month', current_date - interval '2 months')::date, 'active',  'office', 'test data — accounts check'),
  (pg_temp.tid(104), 'Test Subscriber — Shila Chowdhury', '+1 (215) 555-0184', 'test-sub-104@example.com', 200,  'BDT', 'nagad', date_trunc('month', current_date - interval '1 month')::date,  'active',  'online', 'test data — accounts check'),
  (pg_temp.tid(105), 'Test Subscriber — Abroad Devotee',  '+1 (215) 555-0185', 'test-sub-105@example.com', 20,   'USD', 'card',  date_trunc('month', current_date - interval '2 months')::date, 'active',  'online', 'test data — accounts check'),
  (pg_temp.tid(106), 'Test Subscriber — Gopal Das',       '+1 (215) 555-0186', null,                       250,  'BDT', 'cash',  date_trunc('month', current_date - interval '1 month')::date,  'active',  'office', 'test data — accounts check'),
  (pg_temp.tid(107), 'Test Subscriber — Kakoli Nath',     '+1 (215) 555-0187', null,                       400,  'BDT', 'bkash', date_trunc('month', current_date)::date,                        'active',  'office', 'test data — accounts check'),
  (pg_temp.tid(108), 'Test Subscriber — Sujit Dey',       '+1 (215) 555-0188', null,                       150,  'BDT', 'cash',  date_trunc('month', current_date - interval '2 months')::date, 'paused',  'office', 'test data — paused, no payment due'),
  (pg_temp.tid(109), 'Test Subscriber — Online Request',  '+1 (215) 555-0189', 'test-sub-109@example.com', 600,  'BDT', 'bkash', date_trunc('month', current_date)::date,                        'pending', 'online', 'test data — new request, accept it first'),
  (pg_temp.tid(110), 'Test Subscriber — Nirmal Sen',      '+1 (215) 555-0190', null,                       350,  'BDT', 'rocket',date_trunc('month', current_date - interval '1 month')::date,  'active',  'office', 'test data — accounts check')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 3. Subscription payments (one row = one month paid; receipt from the ledger)
-- ---------------------------------------------------------------------
insert into public.subscription_payments (id, subscription_id, month, amount, currency, method, transaction_ref, paid_on) values
  (pg_temp.tid(101), pg_temp.tid(101), date_trunc('month', current_date - interval '2 months')::date, 500,  'BDT', 'bkash', 'BKSUBT101', current_date - 58),
  (pg_temp.tid(102), pg_temp.tid(101), date_trunc('month', current_date - interval '1 month')::date,  500,  'BDT', 'bkash', 'BKSUBT102', current_date - 29),
  (pg_temp.tid(103), pg_temp.tid(101), date_trunc('month', current_date)::date,                        500,  'BDT', 'bkash', 'BKSUBT103', current_date - 2),
  (pg_temp.tid(104), pg_temp.tid(102), date_trunc('month', current_date - interval '2 months')::date, 300,  'BDT', 'cash',  null,        current_date - 55),
  (pg_temp.tid(105), pg_temp.tid(102), date_trunc('month', current_date - interval '1 month')::date,  300,  'BDT', 'cash',  null,        current_date - 26),
  (pg_temp.tid(106), pg_temp.tid(103), date_trunc('month', current_date - interval '2 months')::date, 1000, 'BDT', 'bank',  'BNKSUBT106',current_date - 52),
  (pg_temp.tid(107), pg_temp.tid(103), date_trunc('month', current_date - interval '1 month')::date,  1000, 'BDT', 'bank',  'BNKSUBT107',current_date - 22),
  (pg_temp.tid(108), pg_temp.tid(103), date_trunc('month', current_date)::date,                        1000, 'BDT', 'bank',  'BNKSUBT108',current_date - 1),
  (pg_temp.tid(109), pg_temp.tid(104), date_trunc('month', current_date - interval '1 month')::date,  200,  'BDT', 'nagad', 'NGSUBT109', current_date - 27),
  (pg_temp.tid(110), pg_temp.tid(104), date_trunc('month', current_date)::date,                        200,  'BDT', 'nagad', 'NGSUBT110', current_date - 3),
  (pg_temp.tid(111), pg_temp.tid(105), date_trunc('month', current_date - interval '2 months')::date, 20,   'USD', 'card',  'PI-SUBT-111',current_date - 57),
  (pg_temp.tid(112), pg_temp.tid(105), date_trunc('month', current_date - interval '1 month')::date,  20,   'USD', 'card',  'PI-SUBT-112',current_date - 27),
  (pg_temp.tid(113), pg_temp.tid(106), date_trunc('month', current_date - interval '1 month')::date,  250,  'BDT', 'cash',  null,        current_date - 24),
  (pg_temp.tid(114), pg_temp.tid(107), date_trunc('month', current_date)::date,                        400,  'BDT', 'bkash', 'BKSUBT114', current_date - 4),
  (pg_temp.tid(115), pg_temp.tid(110), date_trunc('month', current_date - interval '1 month')::date,  350,  'BDT', 'rocket','RKSUBT115', current_date - 21),
  (pg_temp.tid(116), pg_temp.tid(110), date_trunc('month', current_date)::date,                        350,  'BDT', 'rocket','RKSUBT116', current_date)
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 4. Other income
-- ---------------------------------------------------------------------
insert into public.income_entries (id, entry_date, category, description, received_from, amount, currency, method, reference, receipt_no, notes) values
  (pg_temp.tid(101), current_date - 1,  'pranami',            'Pranami box — Friday prayer meeting',  null,                    1340, 'BDT', 'cash',  null,         'DVS-TEST-I101', 'test data — accounts check'),
  (pg_temp.tid(102), current_date - 8,  'pranami',            'Pranami box — Friday prayer meeting',  null,                    1120, 'BDT', 'cash',  null,         'DVS-TEST-I102', 'test data — accounts check'),
  (pg_temp.tid(103), current_date - 13, 'puja_sponsorship',   'Shyama Puja sponsorship',              'Test Family — Nath',    7000, 'BDT', 'bkash', 'BKINCT103',  'DVS-TEST-I103', 'test data — accounts check'),
  (pg_temp.tid(104), current_date - 19, 'membership',         'Annual membership fees (6 members)',   null,                    3000, 'BDT', 'cash',  null,         'DVS-TEST-I104', 'test data — accounts check'),
  (pg_temp.tid(105), current_date - 26, 'event_contribution', 'Annual festival contribution',         'Test Family — Dutta',   4000, 'BDT', 'nagad', 'NGINCT105',  'DVS-TEST-I105', 'test data — accounts check'),
  (pg_temp.tid(106), current_date - 35, 'prasad',             'Prasad contribution',                  null,                     800, 'BDT', 'cash',  null,         'DVS-TEST-I106', 'test data — accounts check'),
  (pg_temp.tid(107), current_date - 46, 'interest',           'Bank interest — half year',            'Test Bank',              410, 'BDT', 'bank',  'INTT107',    'DVS-TEST-I107', 'test data — accounts check'),
  (pg_temp.tid(108), current_date - 3,  'fundraising',        'Temple repair fund drive',             'Test Devotees abroad',   150, 'USD', 'bank',  'WIRET108',   'DVS-TEST-I108', 'test data — waiting for verification'),
  (pg_temp.tid(109), current_date - 2,  'grant',              'Community clinic grant (test)',        'Test Foundation',      15000, 'BDT', 'bank',  'GRANTT109',  'DVS-TEST-I109', 'test data — waiting for verification'),
  (pg_temp.tid(110), current_date,      'other',              'Sale of old newspapers',               null,                     180, 'BDT', 'cash',  null,         'DVS-TEST-I110', 'test data — waiting for verification')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 5. Expenditure / purchases
-- ---------------------------------------------------------------------
insert into public.expense_entries (id, expense_date, category, description, paid_to, amount, currency, method, reference, voucher_no, approved_by, notes) values
  (pg_temp.tid(101), current_date - 13, 'puja_materials', 'Flowers, fruits and incense — Shyama Puja', 'Test Flower Shop',   3800, 'BDT', 'cash',  null,        'DVS-TEST-V101', 'Test Treasurer', 'test data — accounts check'),
  (pg_temp.tid(102), current_date - 13, 'priest',         'Priest dakshina — Shyama Puja',             'Test Priest',        2500, 'BDT', 'cash',  null,        'DVS-TEST-V102', 'Test Treasurer', 'test data — accounts check'),
  (pg_temp.tid(103), current_date - 8,  'prasad_bhog',    'Bhog and prasad — Friday prayer meeting',   'Test Grocery',       1600, 'BDT', 'bkash', 'BKEXPT103', 'DVS-TEST-V103', 'Test Treasurer', 'test data — accounts check'),
  (pg_temp.tid(104), current_date - 20, 'utilities',      'Electricity bill',                          'Test Power Office',  1450, 'BDT', 'bank',  'BNKEXPT104','DVS-TEST-V104', 'Test Treasurer', 'test data — accounts check'),
  (pg_temp.tid(105), current_date - 27, 'maintenance',    'Temple floor repair',                       'Test Mason',         5200, 'BDT', 'cash',  null,        'DVS-TEST-V105', 'Test President', 'test data — accounts check'),
  (pg_temp.tid(106), current_date - 38, 'charity',        'Winter blankets for families in need',      'Test Blanket Shop',  9000, 'BDT', 'bank',  'BNKEXPT106','DVS-TEST-V106', 'Test President', 'test data — accounts check'),
  (pg_temp.tid(107), current_date - 44, 'printing',       'Festival leaflets',                         'Test Printers',       650, 'BDT', 'cash',  null,        'DVS-TEST-V107', 'Test Secretary', 'test data — accounts check'),
  (pg_temp.tid(108), current_date - 4,  'community_food', 'Prasad for children of the Gita class',     'Test Sweet Shop',     900, 'BDT', 'cash',  null,        'DVS-TEST-V108', 'Test Secretary', 'test data — waiting for verification'),
  (pg_temp.tid(109), current_date - 2,  'sound_av',       'Sound system rent — prayer meeting',        'Test Sound Service', 1200, 'BDT', 'bkash', 'BKEXPT109', 'DVS-TEST-V109', 'Test Treasurer', 'test data — waiting for verification'),
  (pg_temp.tid(110), current_date - 1,  'office_admin',   'Receipt books and stationery',              'Test Stationers',     380, 'BDT', 'cash',  null,        'DVS-TEST-V110', 'Test Secretary', 'test data — waiting for verification')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 6. Mark most of the test transactions as verified (as the Verify button would),
--    so the official statement has rows and the "awaiting verification" list too.
--    (Only for these test rows; new rows always start unverified.)
-- ---------------------------------------------------------------------
select set_config('dvs.verifying', 'on', false);
update public.subscription_payments set verified_at = paid_on + time '18:00', verified_by_name = 'Test Accounts Admin (test data)', verified_role = 'accounts_admin', verify_note = 'test data'
  where id in (pg_temp.tid(101), pg_temp.tid(102), pg_temp.tid(104), pg_temp.tid(105), pg_temp.tid(106), pg_temp.tid(107), pg_temp.tid(109), pg_temp.tid(111), pg_temp.tid(112), pg_temp.tid(113), pg_temp.tid(115))
    and verified_at is null;
update public.income_entries set verified_at = entry_date + time '18:00', verified_by_name = 'Test Accounts Admin (test data)', verified_role = 'accounts_admin', verify_note = 'test data'
  where id in (pg_temp.tid(101), pg_temp.tid(102), pg_temp.tid(103), pg_temp.tid(104), pg_temp.tid(105), pg_temp.tid(106), pg_temp.tid(107))
    and verified_at is null;
update public.expense_entries set verified_at = expense_date + time '18:00', verified_by_name = 'Test Accounts Admin (test data)', verified_role = 'accounts_admin', verify_note = 'test data'
  where id in (pg_temp.tid(101), pg_temp.tid(102), pg_temp.tid(103), pg_temp.tid(104), pg_temp.tid(105), pg_temp.tid(106), pg_temp.tid(107))
    and verified_at is null;
update public.donations set verified_by_name = 'Test Accounts Admin (test data)', verified_role = 'accounts_admin'
  where id::text like '7e570000-0000-4000-8000-0000000001%' and status = 'verified';
select set_config('dvs.verifying', '', false);

-- What was added (should read 12 / 10 / 16 / 10 / 10)
select 'donations' as test_rows, count(*) from public.donations where id::text like '7e570000-0000-4000-8000-0000000001%'
union all select 'subscriptions', count(*) from public.subscriptions where id::text like '7e570000-0000-4000-8000-0000000001%'
union all select 'subscription payments', count(*) from public.subscription_payments where id::text like '7e570000-0000-4000-8000-0000000001%'
union all select 'other income', count(*) from public.income_entries where id::text like '7e570000-0000-4000-8000-0000000001%'
union all select 'expenditure', count(*) from public.expense_entries where id::text like '7e570000-0000-4000-8000-0000000001%';
