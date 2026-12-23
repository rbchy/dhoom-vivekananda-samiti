# হিসাব পরীক্ষার সাইট (UAT) — Accounts test copy

হিসাব বিভাগের লোকেরা যাতে আসল সাইট নিজে হাতে ব্যবহার করে **প্রতিটি লেনদেন** পরীক্ষা করতে পারেন, সেজন্য আসল সাইটেরই একটি আলাদা কপি বানানোর নিয়ম এখানে লেখা আছে। এই কপি:

- আসল ওয়েবসাইটের একই কোড চালায়, তবে একটি **আলাদা টেস্ট ডাটাবেস** ব্যবহার করে। আসল অনুদান বা হিসাবের কোনো তথ্য এতে থাকে না, বদলায়ও না।
- প্রতিটি পাতার উপরে লাল ব্যানার দেখায়: **TEST SITE — পরীক্ষার সাইট**।
- সার্চ ইঞ্জিনে আসে না (noindex)।
- নমুনা তথ্য (দান, চাঁদা, আয়, খরচ) আগে থেকে ভরা থাকে, আর প্রতিটি ভূমিকার জন্য আলাদা টেস্ট লগইন থাকে।

পরীক্ষকেরা **"হিসাব পরীক্ষার তালিকা" (test-case sheet)** ধরে প্রতিটি কাজ করে Pass / Fail লিখবেন। তারপর আপনি সেটা দেখে সমস্যা ঠিক করবেন।

---

## ধাপ ১ — টেস্ট Supabase প্রজেক্ট খুলুন (একবারই)

1. [supabase.com](https://supabase.com)-এ লগইন করে **New project** খুলুন। নাম দিন যেমন `dhoom-uat`, অঞ্চল (region) আসলটার কাছাকাছি।
2. **Project Settings → API** থেকে দুটি জিনিস কপি করে রাখুন: **Project URL** আর **Publishable key**। এগুলো শুধু টেস্টের; আসল প্রজেক্টের key কখনো এখানে দেবেন না।

## ধাপ ২ — টেস্ট ডাটাবেস সাজান (SQL Editor-এ, এই ক্রমে)

প্রতিটি ফাইল খুলে পুরো লেখা **SQL Editor**-এ পেস্ট করে **Run** চাপুন। সব ফাইল প্রজেক্টের `supabase/` ফোল্ডারে আছে।

| ক্রম | ফাইল | কী করে |
| --- | --- | --- |
| 1 | `uat-base-tables.sql` | আসল সাইটে ড্যাশবোর্ডে বানানো টেবিলগুলো (admin_profiles, events, gallery, announcements, temple_content) — শুধু টেস্টের জন্য |
| 2 | `donations-and-events-schema.sql` | দান, চাঁদা, অনুষ্ঠানের তালিকা |
| 3 | `temple-management-schema.sql` | অন্যান্য আয়, খরচ, পূজার সময় |
| 4 | `site-extras-schema.sql` | আয়-ব্যয়ের খাত (heads) |
| 5 | `organisations-gallery-schema.sql` | |
| 6 | `storage-photos-policy.sql` | ছবির বাকেট |
| 7 | `security-hardening.sql` | |
| 8 | `roles-and-approvals.sql` | তিন ভূমিকা ও অনুমোদন |
| 9 | `social-posts-schema.sql` | |
| 10 | `smriti-stambha.sql` | |
| 11 | `pranam-mantra.sql` | |
| 12 | `add-surya-dev.sql` | |
| 13 | `add-ganga-devi.sql` | |
| 14 | `add-durga-mandir-photo.sql` | |
| 15 | `event-extras.sql` | |
| 16 | `receipt-deliveries-schema.sql` | রসিদ পাঠানোর লগ |
| 17 | `finance-audit.sql` | যাচাই, লক, বিবরণী আর্কাইভ |
| 18 | `accounts-controls.sql` | **নতুন:** দানের লক ও লগ, প্রারম্ভিক জের খাত, অনন্য ভাউচার নম্বর |
| 19 | `service-pages.sql` | |
| 20 | `donors-and-officials.sql` | |
| 21 | `visits-and-bhavadhara.sql` | |
| 22 | `organisation-pages.sql` | |
| 23 | `add-sarada-devi.sql`, তারপর `add-swami-vivekananda.sql` | |
| 24 | `founders-1923-and-bhavadhara.sql`, তারপর `foundation-year-1923.sql` | |
| 25 | `holy-visits-list.sql` | |
| 26 | `committee-2020-2022.sql` | |
| 27 | `smriti-memorial-list-2016.sql` | |
| 28 | `seed-temple-hours.sql` | |
| 29 | `test-data-seed.sql` | সাধারণ নমুনা তথ্য |
| 30 | `accounts-test-data.sql` | হিসাবের নমুনা: ১২টি দান, ১০ জন গ্রাহক, ১৬টি চাঁদা, ১০টি আয়, ১০টি খরচ |

এই পুরো ক্রমটি একটি নতুন PostgreSQL 16-এ চালিয়ে পরীক্ষা করা হয়েছে (৩ ডিসেম্বর ২০২৬): কোনো ফাইলে এরর আসেনি।

> `accounts-rules-off.sql` **চালাবেন না।** পরীক্ষার উদ্দেশ্যই হলো আসল নিয়ম (দুই-ব্যক্তির যাচাই, লক) ঠিকমতো কাজ করছে কিনা দেখা। এজন্য টেস্টে দুজন Accounts admin রাখা হয়েছে।

## ধাপ ৩ — টেস্ট লগইন বানান

1. **Authentication → Users → Add user → Create new user**: নিচের চারটি ই-মেইল দিয়ে চারজন বানান, প্রত্যেকের জন্য শক্ত পাসওয়ার্ড দিন, আর **Auto Confirm User** টিক দিন।

   | ই-মেইল (উদাহরণ) | ভূমিকা | কে ব্যবহার করবেন |
   | --- | --- | --- |
   | `uat-main@example.com` | Main admin | কমিটির একজন (যাচাই ফিরিয়ে নেওয়া পরীক্ষা) |
   | `uat-accounts@example.com` | Accounts admin ১ | হিসাব রক্ষক |
   | `uat-accounts2@example.com` | Accounts admin ২ | কোষাধ্যক্ষ (প্রথম জনের এন্ট্রি যাচাই) |
   | `uat-secretary@example.com` | Secretary | সম্পাদক |

   চাইলে নিজেদের ই-মেইল দিতে পারেন; তখন পরের ফাইলে সেগুলোই লিখবেন।
2. `uat-staff-roles.sql` খুলে ই-মেইলগুলো মিলিয়ে নিন, তারপর SQL Editor-এ Run করুন। শেষে একটি তালিকা আসবে: প্রতিটি ই-মেইল আর তার ভূমিকা।
3. শেষে `setup-status.sql` চালিয়ে দেখুন। "Test data" সারিতে ⚠️ আসবে — টেস্ট সাইটে সেটাই ঠিক। হিসাবের কোনো সারিতে ❌ থাকলে সেটা আগে ঠিক করুন।

## ধাপ ৪ — টেস্ট সাইট বানান ও অনলাইনে দিন

1. প্রজেক্ট ফোল্ডারে `.env.uat.example` কপি করে `.env.uat` নামে রাখুন, আর তাতে ধাপ ১-এর **টেস্ট** URL ও key বসান। `.env.uat` GitHub-এ যায় না।
2. Terminal-এ:
   ```
   npm run build:uat
   ```
   এতে `dist-uat/` ফোল্ডার তৈরি হয় — ব্যানারসহ, noindex-সহ, আর `/admin/login`-এর মতো সরাসরি লিংক কাজ করার ব্যবস্থাসহ।
3. **Netlify-তে দিন (সবচেয়ে সহজ):**
   - netlify.com-এ একটি ফ্রি অ্যাকাউন্ট খুলে লগইন করুন। লগইন না করে দিলে সাইটটি কিছুক্ষণ পর মুছে যায়: Netlify Drop-এ লগইন ছাড়া দেওয়া সাইট দাবি (claim) না করলে এক ঘণ্টার মধ্যে মুছে ফেলা হয়।
   - [app.netlify.com/drop](https://app.netlify.com/drop) খুলে `dist-uat` ফোল্ডারটা টেনে এনে ছেড়ে দিন।
   - সাইটের ঠিকানা পাবেন, যেমন `https://dhoom-uat.netlify.app`। Site settings থেকে নাম বদলে নিতে পারেন। পরে আবার আপডেট দিতে হলে সাইটের Deploys পাতায় নতুন `dist-uat` ফোল্ডার টেনে দিলেই হয়।
4. `.env.uat`-এর `VITE_SITE_URL`-এ এই ঠিকানা বসিয়ে আরেকবার `npm run build:uat` আর আপলোড করুন, যাতে Share / QR বোতাম টেস্ট সাইটের দিকেই যায়।

**ঐচ্ছিক — রসিদ ই-মেইল / SMS:** রসিদ পাঠানো পরীক্ষা করতে `send-receipt` আর `finance-report` Edge Function দুটি টেস্ট প্রজেক্টেও deploy করতে হবে ([RECEIPT-SENDING.md](RECEIPT-SENDING.md), [FINANCE-REPORTS.md](FINANCE-REPORTS.md))। না করলে রসিদ দেখা ও প্রিন্ট কাজ করবে, তবে পাঠানোর সময় "Receipt not sent" দেখাবে — পরীক্ষার তালিকায় এটা "পাঠানো সেটআপ নেই" হিসেবে লিখবেন।

## ধাপ ৫ — পরীক্ষকদের পাঠান

প্রত্যেক পরীক্ষককে পাঠাবেন:
1. টেস্ট সাইটের ঠিকানা আর `/admin/login` লিংক।
2. তাঁর নিজের টেস্ট ই-মেইল ও পাসওয়ার্ড — আলাদা আলাদা বার্তায়, একসাথে নয়।
3. **হিসাব পরীক্ষার তালিকা (test-case sheet)** — প্রতিটি সারি একটি কাজ; কে করবেন, কী করবেন, কী হওয়ার কথা লেখা আছে। পরীক্ষক "ফলাফল" কলামে Pass / Fail বেছে নেবেন আর "মন্তব্য"-তে যা দেখলেন লিখবেন।

পরীক্ষকদের জন্য ছোট নির্দেশ (পাঠানোর জন্য):

> এটি পরীক্ষার সাইট, এখানের কোনো তথ্য আসল নয়। আসল টাকা পাঠাবেন না, আসল দাতার নাম-ফোন দেবেন না। তালিকার প্রতিটি সারি ক্রমমতো করুন। যা হওয়ার কথা তা হলে Pass, না হলে Fail লিখে মন্তব্যে কী দেখলেন লিখুন, পারলে স্ক্রিনশট দিন।

## ধাপ ৬ — পরীক্ষা শেষে

- সব Fail সারি থেকে সমস্যার তালিকা করে ঠিক করুন, তারপর সেই সারিগুলো আবার পরীক্ষা করান।
- আবার শুরু থেকে পরীক্ষা করাতে চাইলে: `remove-test-data.sql`, তারপর `test-data-seed.sql` ও `accounts-test-data.sql` আবার চালান।
- পরীক্ষা পুরো শেষ হলে টেস্ট লগইনগুলো মুছে দিন বা পাসওয়ার্ড বদলে দিন; চাইলে Netlify সাইট ও টেস্ট Supabase প্রজেক্টও বন্ধ করে দিন।

> ⚠️ আসল (লাইভ) Supabase প্রজেক্টে `uat-base-tables.sql`, `uat-staff-roles.sql`, `test-data-seed.sql` বা `accounts-test-data.sql` কখনো চালাবেন না। শুধু `accounts-controls.sql` আসল প্রজেক্টেও একবার চালাতে হবে — নতুন নিয়মগুলো চালু করতে।
