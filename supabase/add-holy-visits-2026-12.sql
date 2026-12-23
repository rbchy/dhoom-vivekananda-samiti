-- Holy Visits (পুণ্য আগমন): add two more revered visitors (Dec 2026).
-- Run once in Supabase → SQL Editor. Safe to run again (it updates the same rows).

begin;

insert into public.maharaj_visits (id, monk_name_en, monk_name_bn, monk_title_en, monk_title_bn, visit_date, places, sort_order, is_published) values
  ('b1a00000-0000-4000-8000-000000000013', $q$Swami Jyotishwarananda Maharaj$q$, $q$শ্রীমৎ স্বামী জ্যোতিশ্বরানন্দ মহারাজ$q$, $q$Belur Math, Kolkata, West Bengal, India$q$, $q$বেলুড় মঠ, কোলকাতা, পশ্চিমবঙ্গ, ভারত$q$, null, '{}', 130, true),
  ('b1a00000-0000-4000-8000-000000000014', $q$Swami Satyanandagiri Maharaj$q$, $q$শ্রীমৎ স্বামী সত্যানন্দগিরি মহারাজ$q$, $q$Sitakunda, Chattogram, Bangladesh$q$, $q$সীতাকুণ্ড, চট্টগ্রাম, বাংলাদেশ$q$, null, '{}', 140, true)
on conflict (id) do update set
  monk_name_en = excluded.monk_name_en, monk_name_bn = excluded.monk_name_bn,
  monk_title_en = excluded.monk_title_en, monk_title_bn = excluded.monk_title_bn,
  sort_order = excluded.sort_order;

commit;
