-- =====================================================================
-- ACCOUNTS RULES — OFF (for testing only)
--
-- Suspends two accounts rules so one person can try everything alone:
--   1. two-person rule: the person who entered a transaction may verify it;
--   2. lock: a verified transaction (donations too) may be edited or deleted.
-- Everything else stays: only the main admin / accounts admin can verify,
-- every verification is still logged, donations work as before, and a
-- secretary's entries still go for approval.
--
-- WHEN THE CHECKING IS FINISHED, RUN accounts-rules-on.sql TO PUT THE RULES BACK.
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
  -- TESTING: the two-person rule is suspended (the person who entered it may verify it)
  perform set_config('dvs.verifying', 'on', true);
  execute format('update public.%I set verified_at = now(), verified_by = auth.uid(), verified_by_name = public.current_staff_name(), verified_role = $2, verify_note = $3 where id = $1', p_table)
    using p_id, v_role, nullif(trim(coalesce(p_note, '')), '');
  insert into public.verification_log (table_name, row_id, action, note, done_by, done_by_name, done_role)
    values (p_table, p_id, 'verified', p_note, auth.uid(), public.current_staff_name(), v_role);
end $$;

create or replace function public.lock_verified_transaction()
returns trigger language plpgsql as $$
begin
  -- TESTING: a verified transaction may be changed or deleted (the lock is suspended).
  -- Verification itself still only comes from the Verify button.
  if coalesce(current_setting('dvs.verifying', true), '') = 'on' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  if (new.verified_at, new.verified_by, new.verified_by_name, new.verified_role, new.verify_note)
     is distinct from (old.verified_at, old.verified_by, old.verified_by_name, old.verified_role, old.verify_note) then
    raise exception 'Verification can only be given with the Verify button';
  end if;
  return new;
end $$;

-- TESTING: a verified donation may be changed or deleted too (accounts-controls.sql)
create or replace function public.lock_verified_donation()
returns trigger language plpgsql as $$
begin
  return case when tg_op = 'DELETE' then old else new end;
end $$;

select 'ACCOUNTS RULES ARE OFF (testing). Run accounts-rules-on.sql when the checking is finished.' as status;
