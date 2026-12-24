-- =====================================================================
-- Dhoom Vivekananda Samiti — ACCOUNTS CONTROLS (December 2026)
--
-- 1. Verified donations are locked and logged, like the other accounts:
--    an office donation is still verified the moment it is entered, but
--    from then on it cannot be changed or deleted. Only the main admin can
--    take the verification back, with a reason; every verification and
--    every take-back is written to verification_log.
-- 2. "Opening balance" head: the money the Samiti already held when it
--    started keeping accounts here. The statements count it in the opening
--    balance, never as income of a period.
-- 3. Expenditure voucher numbers are unique, like receipt numbers.
--
-- RUN AFTER finance-audit.sql. Safe to run again.
-- Supabase → SQL Editor → paste → Run.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1a. Lock: a verified donation cannot be changed or deleted
--     (unverify_donation and the test-data files pass with dvs.verifying)
-- ---------------------------------------------------------------------
create or replace function public.lock_verified_donation()
returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('dvs.verifying', true), '') = 'on' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if old.status = 'verified' then
    if tg_op = 'DELETE' then
      raise exception 'This donation is verified and cannot be deleted. The main admin must first take the verification back.';
    end if;
    raise exception 'This donation is verified and cannot be changed. The main admin must first take the verification back.';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

drop trigger if exists lock_verified on public.donations;
create trigger lock_verified before update or delete on public.donations
  for each row execute function public.lock_verified_donation();

-- ---------------------------------------------------------------------
-- 1b. Log every donation that becomes verified (office entry or online check)
-- ---------------------------------------------------------------------
create or replace function public.log_donation_verified()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('dvs.verifying', true), '') = 'on' then return null; end if;
  if new.status = 'verified' and (tg_op = 'INSERT' or old.status is distinct from 'verified') then
    insert into public.verification_log (table_name, row_id, action, note, done_by, done_by_name, done_role)
    values ('donations', new.id, 'verified',
            case when new.channel = 'office' then 'Office donation, verified on entry' else 'Online donation checked' end,
            auth.uid(), public.current_staff_name(), public.staff_role());
  end if;
  return null;
end $$;

drop trigger if exists log_verified on public.donations;
create trigger log_verified after insert or update of status on public.donations
  for each row execute function public.log_donation_verified();

-- ---------------------------------------------------------------------
-- 1c. Take a donation's verification back (main admin only, reason required).
--     It becomes "pending" again; the receipt number is kept.
-- ---------------------------------------------------------------------
create or replace function public.unverify_donation(p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare v_rows integer;
begin
  if public.staff_role() is distinct from 'admin' then raise exception 'Only the main admin can take a verification back'; end if;
  if char_length(trim(coalesce(p_reason, ''))) < 5 then raise exception 'Give the reason (at least 5 letters)'; end if;
  perform set_config('dvs.verifying', 'on', true);
  update public.donations set status = 'pending' where id = p_id and status = 'verified';
  get diagnostics v_rows = row_count;
  perform set_config('dvs.verifying', '', true);
  if v_rows = 0 then raise exception 'This donation is not verified'; end if;
  insert into public.verification_log (table_name, row_id, action, note, done_by, done_by_name, done_role)
    values ('donations', p_id, 'unverified', trim(p_reason), auth.uid(), public.current_staff_name(), 'admin');
end $$;

revoke all on function public.unverify_donation(uuid, text) from public, anon;
grant execute on function public.unverify_donation(uuid, text) to authenticated;

-- ---------------------------------------------------------------------
-- 2. Opening balance head (income side; the statements treat it apart)
-- ---------------------------------------------------------------------
insert into public.account_heads (head_type, code, name_en, name_bn, sort_order)
values ('income', 'opening_balance', 'Opening balance (brought forward)', 'প্রারম্ভিক জের', 1)
on conflict (head_type, code) do nothing;

-- ---------------------------------------------------------------------
-- 3. Unique voucher numbers. If two expenses already share a number, the
--    index is not made and the numbers are listed: correct them, run again.
-- ---------------------------------------------------------------------
do $$
declare dup text;
begin
  select string_agg(voucher_no, ', ') into dup
  from (select voucher_no from public.expense_entries where voucher_no is not null group by voucher_no having count(*) > 1) d;
  if dup is null then
    create unique index if not exists expense_entries_voucher_no_key on public.expense_entries (voucher_no) where voucher_no is not null;
  else
    raise warning 'Voucher numbers used more than once: % — correct them, then run this file again.', dup;
  end if;
end $$;

select 'ACCOUNTS CONTROLS ARE ON.' as status;
