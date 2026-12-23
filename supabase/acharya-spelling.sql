-- One spelling for the surname everywhere on the site: আচার্য‍্য (Bangla) / Acharya (English).
-- Changes আচার্য and আচার্য্য (and forms like আচার্যের) in every Bangla column (*_bn) of every
-- table: committees, Smriti Stambha, founders, organisations, settings, events, notices …
-- Donation records are left as the donor wrote them (they have no *_bn columns).
--
-- How: Supabase → SQL Editor → paste this file → Run. Safe to run again: it changes nothing the second time.

do $$
declare
  col record;
  changed bigint;
  -- আচার্য not already followed by ZWJ + য-ফলা, with or without a plain য-ফলা after it
  pattern constant text := 'আচার্য(?!' || chr(8205) || '্য)(্য)?';
  correct constant text := 'আচার্য' || chr(8205) || '্য';
begin
  for col in
    select c.table_name, c.column_name
    from information_schema.columns c
    join information_schema.tables t on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public' and t.table_type = 'BASE TABLE'
      and c.column_name like '%\_bn' escape '\'
      and c.data_type in ('text', 'character varying')
  loop
    execute format('update public.%I set %I = regexp_replace(%I, $1, $2, ''g'') where %I ~ $1',
                   col.table_name, col.column_name, col.column_name, col.column_name)
      using pattern, correct;
    get diagnostics changed = row_count;
    if changed > 0 then
      raise notice '%.%: % row(s) corrected', col.table_name, col.column_name, changed;
    end if;
  end loop;
end $$;
