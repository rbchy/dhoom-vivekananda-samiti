-- =====================================================================
-- Sri Sri Ma Sarada Devi Janmatithi 2026 (174th), on the Festival Calendar.
-- 14 Poush 1433 = Wednesday 30 December 2026 (Bisuddha Siddhanta Panjika,
-- Bangladesh time).
-- Run once in Supabase → SQL Editor. Safe to run again: the festival is
-- added only if an event with that name on that date does not exist yet.
-- =====================================================================

insert into public.events (title_en, title_bn, subtitle_en, subtitle_bn, description_en, description_bn, event_date, image_url, mantra_bn, mantra_en, is_published)
select 'Sri Sri Ma Sarada Devi Janmatithi', 'শ্রীশ্রী মা সারদা দেবীর জন্মতিথি',
  '174th birth anniversary · 14 Poush 1433', '১৭৪তম জন্মতিথি · ১৪ পৌষ ১৪৩৩',
  'The 174th birth anniversary (Janmatithi) of the Holy Mother Sri Sarada Devi falls on Wednesday, 14 Poush 1433 (30 December 2026), according to the Bisuddha Siddhanta Panjika. The day is observed with mangalarati, special puja of the Holy Mother, devotional songs, a talk on her life and teachings, bhog, pushpanjali and the distribution of prasad. All devotees are warmly invited with their families.',
  'বিশুদ্ধ সিদ্ধান্ত পঞ্জিকা মতে ১৪ পৌষ ১৪৩৩ বঙ্গাব্দ (৩০ ডিসেম্বর ২০২৬ খ্রি.), বুধবার জগন্মাতা শ্রীমা সারদাদেবীর ১৭৪তম জন্মতিথি। এই পুণ্য দিনে মঙ্গলারতি, শ্রীশ্রীমায়ের বিশেষ পূজা ও সংগীত, শ্রীশ্রীমায়ের জীবনী ও বাণী আলোচনা, ভোগরাগ, পুষ্পাঞ্জলি ও প্রসাদ বিতরণ হবে। সকল ভক্তকে সপরিবারে সাদর আমন্ত্রণ জানানো হচ্ছে।',
  date '2026-12-30',
  'https://rbchy.github.io/dhoom-vivekananda-samiti/images/deities/sarada-devi.webp',
  E'জননীং সারদাং দেবীং রামকৃষ্ণং জগদ্‌গুরুম্ ।\nপাদপদ্মে তয়োঃ শ্রিত্বা প্রণমামি মুহুর্মুহুঃ ॥',
  E'Jananīṁ Sāradāṁ Devīṁ Rāmakṛṣṇaṁ jagadgurum,\npāda-padme tayoḥ śritvā praṇamāmi muhur-muhuḥ.',
  true
where not exists (select 1 from public.events where title_en ilike '%sarada%' and event_date = date '2026-12-30');
