-- =====================================================================
-- ACCOUNTS RULES — ON (normal working; puts back what accounts-rules-off.sql suspended)
--
--   1. two-person rule: a transaction must be verified by someone other than
--      the person who entered it;
--   2. lock: a verified transaction cannot be changed or deleted until the
--      main admin takes the verification back (with a reason).
-- These are exactly the definitions in finance-audit.sql. Safe to run any time.
-- Supabase → SQL Editor → paste → Run.
-- =====================================================================

create or replace function public.verify_transaction(p_table text, p_id uuid, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_role text := public.staff_role(); v_recorded uuid; v_verified timestamptz; v_rows integer;
begin
  if v_role not in ('admin', 'accounts_admin') then raise exception 'Only the main admin or the accounts admin can verify transactions'; end if;
  if p_table not in ('subscription_payments', 'income_entries', 'expense_entries') then raise exception 'Unknown table'; end if;
  execute format('select recorded_by, verified_at from public.%I where id = $1', p_table) into v_recorded, v_verified using p_id;
  get diagnostics v_rows = row_count;  -- (EXECUTE does not set FOUND)
  if v_rows = 0 then raise exception 'Transaction not found'; end if;
  if v_verified is not null then raise exception 'Already verified'; end if;
  if v_recorded is not null and v_recorded = auth.uid() then raise exception 'A transaction must be verified by someone other than the person who entered it'; end if;
  perform set_config('dvs.verifying', 'on', true);
  execute format('update public.%I set verified_at = now(), verified_by = auth.uid(), verified_by_name = public.current_staff_name(), verified_role = $2, verify_note = $3 where id = $1', p_table)
    using p_id, v_role, nullif(trim(coalesce(p_note, '')), '');
  insert into public.verification_log (table_name, row_id, action, note, done_by, done_by_name, done_role)
    values (p_table, p_id, 'verified', p_note, auth.uid(), public.current_staff_name(), v_role);
end $$;

create or replace function public.lock_verified_transaction()
returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('dvs.verifying', true), '') = 'on' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'DELETE' then
    if old.verified_at is not null then raise exception 'This transaction is verified and cannot be deleted. The main admin must first take the verification back.'; end if;
    return old;
  end if;
  if (new.verified_at, new.verified_by, new.verified_by_name, new.verified_role, new.verify_note)
     is distinct from (old.verified_at, old.verified_by, old.verified_by_name, old.verified_role, old.verify_note) then
    raise exception 'Verification can only be given with the Verify button';
  end if;
  if old.verified_at is not null then raise exception 'This transaction is verified and cannot be changed. The main admin must first take the verification back.'; end if;
  return new;
end $$;

-- A verified donation cannot be changed or deleted (exactly as in accounts-controls.sql)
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

select 'ACCOUNTS RULES ARE ON (normal working).' as status;
