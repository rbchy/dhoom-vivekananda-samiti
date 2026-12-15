<div align="center">

<a href="https://rbchy.github.io/dhoom-vivekananda-samiti/" title="Open the website"><img src="docs/banner.svg" alt="Dhoom Vivekananda Samiti — temples, community clinic and service. Website and admin system." width="100%"></a>

<!-- ============ STATUS BAR ============ -->
[![CI](https://github.com/rbchy/dhoom-vivekananda-samiti/actions/workflows/ci.yml/badge.svg)](https://github.com/rbchy/dhoom-vivekananda-samiti/actions/workflows/ci.yml)
[![Deploy](https://github.com/rbchy/dhoom-vivekananda-samiti/actions/workflows/deploy.yml/badge.svg)](https://github.com/rbchy/dhoom-vivekananda-samiti/actions/workflows/deploy.yml)
![Security tests](https://img.shields.io/badge/DB%20security%20checks-98-22c55e?style=flat-square&logo=postgresql&logoColor=white)
![E2E tests](https://img.shields.io/badge/Playwright%20E2E-145%20passed-2EAD33?style=flat-square&logo=playwright&logoColor=white)
![Unit tests](https://img.shields.io/badge/unit%20tests-38-22c55e?style=flat-square&logo=nodedotjs&logoColor=white)
![All tests](https://img.shields.io/badge/CI%20tests-281%20%2F%20281-22c55e?style=flat-square&logo=githubactions&logoColor=white)
![Languages](https://img.shields.io/badge/UI%20languages-10-0d9488?style=flat-square&logo=googletranslate&logoColor=white)
![Roles](https://img.shields.io/badge/staff%20roles-3%20%2B%20approvals-155e75?style=flat-square)
![Status](https://img.shields.io/badge/Status-Pre--launch-f59e0b?style=flat-square)

[![Website](https://img.shields.io/badge/Website-GitHub%20Pages-0d9488?style=for-the-badge&logo=githubpages&logoColor=white)](https://rbchy.github.io/dhoom-vivekananda-samiti/)
[![Help guide](https://img.shields.io/badge/Help%20guide-বাংলা-811d29?style=for-the-badge&logo=readthedocs&logoColor=white)](docs/ADMIN-HELP.md)
[![Author](https://img.shields.io/badge/Author-rbchy-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/rbchy)

</div>

---

## 📌 At a Glance

<table>
<tr>
<td width="50%" valign="top">

**🙏 What this is**

The public website and the back-office system of **Dhoom Vivekananda Samiti**, a religious and
humanitarian organisation in Dhoom, Mirsharai (Chattogram, Bangladesh), inspired by Sri Ramakrishna,
Holy Mother Sri Sarada Devi and Swami Vivekananda.

Visitors read about the temples, see worship times and festivals, browse the gallery, donate and
send messages — in **10 languages**. Committee staff run everything from an **admin dashboard**
where changes by the secretary wait for **approval** by the right admin.

> *"As many faiths, so many paths."* — Sri Ramakrishna

</td>
<td width="50%" valign="top">

**📍 Quick facts**

| | |
|---|---|
| 🏛️ **Institutions** | 6 (5 temples + community clinic) |
| 🌐 **Languages** | 10 (incl. Bangla, Arabic RTL) |
| 👥 **Staff roles** | Main Admin · Accounts Admin · Secretary |
| 🗄️ **Database** | Supabase PostgreSQL, RLS on every table |
| ✅ **CI** | build + 38 unit tests + 145 Playwright end-to-end tests + 98 database security checks = **281** |
| 💾 **Backup** | weekly, encrypted, in GitHub Actions (database 90 days, photos 28 days) |
| 🚀 **CD** | GitHub Pages after green CI |
| 📱 **Apps** | Android / iOS via Capacitor |
| 📖 **Help** | [docs/ADMIN-HELP.md](docs/ADMIN-HELP.md) (Bangla) |

</td>
</tr>
</table>

---

## 🏛️ The Samiti and its Institutions

| Institution | What happens there |
|---|---|
| 🛕 **Sree Sree Ramakrishna Mandir** | Daily arati, Kathamrita reading, weekly worship for Thakur, Ma and Swamiji |
| 🌺 **Sree Sree Dokkhin Kalika Mandir** | Worship of Mother Dakshina Kali every Saturday and on Shyama Puja night |
| 🪔 **Sree Sree Durga Mandir** | Spring Basanti Durga Puja and worship of the Divine Mother |
| 🔱 **Sree Sree Shiv Mandir** | Monday Shiva Puja, Shravan worship and Maha Shivaratri |
| 🕯️ **Sree Sree GouriShankar Funeral Temple** | Dignified last rites and a peaceful place of farewell |
| 🩺 **Dhoom Vivekananda Samiti Community Clinic** | Medical advice, first aid and medicines for people in need |

Also: annual clothes distribution and a Gita learning centre for children.

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

**🌐 Public website**

- Institutions, mission & deities, worship schedule
- Events with opening / puja / closing times
- Gallery filtered by institution and category, slideshow, lightbox
- Announcements and scrolling banner message
- **Online donation** (bKash · Nagad · Rocket · bank · card link) and **monthly subscription** sign-up
- Contact form, map, Panjika link, follow links
- **Share any event or notice** to WhatsApp, Facebook, Messenger, or copy ready-made text; shared links open the exact post
- QR code to open the site on a phone
- 10 languages, right-to-left Arabic, installable web app
- **Prayer and Music**: Sri Sri Ramakrishna Vandana and other prayers with meanings in simple Bangla, listen links
- **Devotees' blog**, **disciple registration** and **voice memories** (speak instead of typing; speech-to-text)
- **Holy Visits**, **Bhavadhara** directory, **Smriti Stambha**, committee (founding 1923 to today) and honoured donors
- Service pages: annual clothes distribution, Gita learning centre for children
- Help page with a first-visit welcome note; a Help button beside the language button

</td>
<td width="50%" valign="top">

**🛠️ Admin dashboard**

- Temple content, events, gallery (photo auto-enhance), announcements, yearly event list
- Worship schedule, temple info & committee, mission & deities
- **Donations** — office entry, verify online donations, **numbered DVS money receipts** (print, A5 receipt-book pages) sent automatically by **e-mail and SMS** — [setup](docs/RECEIPT-SENDING.md)
- **Monthly subscriptions** and payments
- **Income & expenditure** ledger, account heads, statements, CSV export
- **Accounts for audit**: every transaction verified by a second person and locked, fortnightly / monthly / periodical statements prepared by the system, archived and e-mailed — [guide](docs/FINANCE-REPORTS.md)
- Disciples, blog posts, holy-visit memories, Bhavadhara entries and donor honours wait for approval
- Website messages
- **Approvals** — see before/after, approve or reject with a reason
- **My Requests** for the secretary, **Staff & Roles** for the main admin
- "Copy for social" text (Bangla + English) for Facebook groups, WhatsApp channels, TikTok
- **📣 Post to the Facebook Page and Instagram** in one click (main admin) — [setup](docs/SOCIAL-AUTOPOST.md)

</td>
</tr>
</table>

---

## 🏗️ Architecture

```mermaid
flowchart LR
  subgraph Visitors["👥 Visitors"]
    B1["Browser / phone"]
    APP["Android / iOS app<br/>(Capacitor)"]
  end
  subgraph Staff["🧑‍💼 Committee staff"]
    A1["Main Admin"]
    A2["Accounts Admin"]
    A3["Secretary"]
  end
  subgraph Front["⚛️ React 19 + Vite SPA"]
    PUB["Public site<br/>main.jsx · 10 languages"]
    ADM["Admin dashboard<br/>/admin/dashboard"]
    DB["db() wrapper<br/>src/lib/staff.js"]
  end
  subgraph Supa["🟩 Supabase"]
    AUTH["Auth<br/>e-mail + password"]
    PG[("PostgreSQL<br/>Row Level Security")]
    ST[("Storage<br/>event-photos")]
    FN["SQL functions<br/>approve_change · set_staff_role"]
  end
  B1 --> PUB
  APP --> PUB
  A1 & A2 & A3 --> ADM
  PUB -->|read published · send donation / message| PG
  ADM --> AUTH
  ADM --> DB
  DB -->|admins: direct write| PG
  DB -->|secretary: request| PG
  ADM -->|approve / reject| FN
  FN --> PG
  ADM -->|photos| ST
  PUB -->|photos| ST
  PUB -.->|share links| SOC(["WhatsApp · Facebook · Messenger"])
  ADM -->|📣 post| EF["Edge Function<br/>social-post"]
  EF -->|Graph API| META(["Facebook Page · Instagram"])
  EF --> PG
```

**Key ideas**

- **The database is the security boundary.** Every rule lives in PostgreSQL Row Level Security, not in the browser. The website only holds the *publishable* key.
- **One write path for all admin pages.** Pages call `db('table')` instead of `supabase.from('table')`. For admins it *is* `supabase.from`; for the secretary it turns every insert / update / delete / upsert into a row in `pending_changes`.
- **Approvals run inside the database** (`security definer` functions), so they cannot be faked from the browser and nobody can approve their own request.

---

## 👥 Roles and the Approval Workflow

| Role | Can do directly | Approves | Sees |
|---|---|---|---|
| 🛡️ **Main Admin** (`admin`) | Website content, messages, staff roles | Secretary's **content** requests | Everything; accounts **read-only** |
| 💰 **Accounts Admin** (`accounts_admin`) | Donations, subscriptions, income, expenses, account heads — no approval needed | Secretary's **accounts** requests | Accounts sections, Approvals |
| ✍️ **Secretary** (`secretary`) | Nothing directly — sends requests | — | Content + accounts sections, My Requests |

```mermaid
sequenceDiagram
  autonumber
  actor S as Secretary
  participant UI as Admin dashboard
  participant DB as PostgreSQL (RLS)
  actor A as Main / Accounts Admin
  S->>UI: Save / delete (e.g. new event, income entry)
  UI->>DB: insert into pending_changes
  Note over DB: trigger fills approver_role,<br/>requested_by, old_data
  DB-->>UI: "Sent for approval"
  A->>UI: Approvals → Details (before / after)
  alt approve
    UI->>DB: rpc approve_change(id)
    Note over DB: checks role = approver_role<br/>and approver ≠ requester,<br/>applies the change
    DB-->>S: My Requests: Approved
  else reject (reason required)
    UI->>DB: rpc reject_change(id, reason)
    DB-->>S: My Requests: Rejected + reason
  end
```

```mermaid
stateDiagram-v2
  [*] --> pending: secretary sends a request
  pending --> approved: right admin approves<br/>(change applied)
  pending --> rejected: right admin rejects<br/>(reason required)
  pending --> cancelled: secretary withdraws
  approved --> [*]
  rejected --> [*]
  cancelled --> [*]
```

| Request goes to | Tables |
|---|---|
| 🛡️ Main Admin | `events` `gallery` `announcements` `worship_schedule` `temple_highlights` `temple_content` `committee_contacts` `site_settings` `event_catalog` |
| 💰 Accounts Admin | `donations` `subscriptions` `subscription_payments` `income_entries` `expense_entries` `account_heads` |

---

## 🗄️ Data Model

```mermaid
erDiagram
  AUTH_USERS ||--o| ADMIN_PROFILES : "has role"
  ADMIN_PROFILES ||--o{ PENDING_CHANGES : "requests / reviews"
  EVENT_CATALOG ||--o{ DONATIONS : "for festival"
  EVENT_CATALOG ||--o{ INCOME_ENTRIES : "for festival"
  EVENT_CATALOG ||--o{ EXPENSE_ENTRIES : "for festival"
  SUBSCRIPTIONS ||--o{ SUBSCRIPTION_PAYMENTS : "monthly"
  ADMIN_PROFILES {
    uuid user_id
    text role "admin | accounts_admin | secretary"
  }
  PENDING_CHANGES {
    uuid id
    text table_name
    text action "insert | update | delete | upsert"
    jsonb new_data
    jsonb old_data
    text approver_role
    text status "pending | approved | rejected | cancelled"
  }
  DONATIONS {
    uuid id
    text channel "office | online"
    text donor_name
    numeric amount
    text method
    text status "pending | verified | rejected"
  }
  SUBSCRIPTIONS {
    uuid id
    text donor_name
    numeric monthly_amount
    text status
  }
  INCOME_ENTRIES {
    uuid id
    date entry_date
    numeric amount
  }
  EXPENSE_ENTRIES {
    uuid id
    date expense_date
    numeric amount
  }
```

Content tables (public read when published, staff write): `events`, `gallery`, `announcements`, `temple_content`,
`worship_schedule`, `temple_highlights`, `committee_contacts`, `site_settings`. Visitor-only inserts: `contact_messages`,
online `donations`, `subscriptions`.

---

## 🔐 Security Model

| Layer | Protection |
|---|---|
| Browser | Only the Supabase **publishable** key; `.env` is git-ignored |
| Auth | Public sign-up disabled; staff logins created by an admin |
| Database | **RLS on every table**; visitors can only read published items and send donations / messages |
| Online donations | Must be `pending`, dated today, non-cash, no receipt number |
| Roles | `admin_profiles` is read-own-row only; roles change only through `set_staff_role()` (main admin) |
| Approvals | `approve_change()` checks the approver's role and blocks self-approval; only real table columns are applied |
| Storage | `event-photos`: JPEG / PNG / WebP, max 5 MB; admins (and secretary for uploads) only |
| CI | Fails if a real secret key (`sb_secret_…` / service-role JWT) appears in the build |

---

## 🚦 CI/CD

```mermaid
flowchart LR
  DEV["💻 commit on main<br/>or pull request"] --> CI{"CI<br/>ci.yml"}
  CI --> J1["🔨 Build website<br/>npm ci · 38 unit tests · vite build<br/>app code present · no secrets"]
  CI --> J3["🎭 End-to-end<br/>Playwright · Chromium<br/>desktop + phone · 145 tests"]
  CI --> J2["🐘 Database & security<br/>PostgreSQL 16 service<br/>all SQL files + 98 checks"]
  J1 & J2 & J3 -->|all green on main| CD["🚀 Deploy<br/>deploy.yml"]
  CD --> PAGES(["GitHub Pages<br/>rbchy.github.io/dhoom-vivekananda-samiti"])
  J1 & J2 & J3 -->|any red| STOP["⛔ no deploy"]
```

| Workflow | When | What it does |
|---|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | every push to `main`, every pull request, manual | **Build:** installs packages, runs 38 unit tests of the Edge Functions (14 for social-post against a fake Graph API, 24 for send-receipt and finance-report), builds the site, checks the app code is in the bundle and no secret key leaked. **End-to-end:** builds the site against a fake Supabase and runs 145 Playwright tests in Chromium on a desktop and a Pixel 7 screen; the report is kept as an artifact when a test fails. **Database:** runs every file in `supabase/` on a fresh PostgreSQL 16 (twice where re-runs must be safe), seeds and removes test data, then [`99-security-tests.sql`](supabase/tests/99-security-tests.sql) |
| [`deploy.yml`](.github/workflows/deploy.yml) | after CI succeeds on `main`, manual | Builds with repository **variables** (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, donation details) and publishes to GitHub Pages; skipped until the variables are set |
| [`supabase-weekly-backup.yml`](.github/workflows/supabase-weekly-backup.yml) | every Sunday, manual | `pg_dump` of the database and a copy of every Storage file, encrypted with AES-256 and kept as artifacts (database 90 days, photos 28 days) |
| [`supabase-keep-alive.yml`](.github/workflows/supabase-keep-alive.yml) | every 3 days, manual | a small read query so the free Supabase project is not paused |

**What the 98 database checks prove** (excerpt)

| Area | Examples |
|---|---|
| Visitors | cannot add events, cannot make an admin, cannot read donations or requests; can send a pending online donation, cannot claim cash or "verified" |
| No role | a logged-in user without a role cannot make themselves admin, read income or change roles |
| Main Admin | adds events; **cannot** write income |
| Accounts Admin | adds income directly; **cannot** add events, change roles or approve content |
| Secretary | **cannot** write any table directly or approve; requests go to the right admin and are applied only after approval (id cannot be changed) |
| Workflow | reject needs a reason; rejected delete does not delete; settings upsert applied; main admin cannot remove their own role |
| Social post log | only the main admin can read it; nobody can write or delete it from the website (only the Edge Function) |
| Smriti Stambha | visitors see only published names; the secretary's new name waits for the main admin |
| Pranam mantras and seeds | each deity gets its own mantra once; a mantra the admin wrote is never overwritten |
| Accounts audit | a new expense starts unverified; the person who entered it cannot verify it; a verified entry cannot be changed, deleted or verified twice; only the main admin can take a verification back, with a reason; every step is logged and the log cannot be deleted |
| Statements and receipts | only the accounts admin chooses who receives statements, and only e-mail addresses; nobody writes statements or reads receipt deliveries from the website |

Run the same checks locally:

```bash
PGHOST=localhost PGUSER=postgres PGDATABASE=postgres bash supabase/tests/run-db-tests.sh
```

### 🎭 End-to-end tests (Playwright)

The real website is built and opened in Chromium. Every request the real `supabase-js` client makes goes to a
**fake Supabase** inside the test ([`tests/e2e/support/fakeSupabase.js`](tests/e2e/support/fakeSupabase.js)):
it answers the REST tables from fixed sample rows, signs in known test accounts, and **records every write**, so a
test can check exactly what the site sent. The browser clock is frozen at 20 Nov 2026 and every other internet
request is blocked, so a run gives the same result every day and needs no real database. An uncaught JavaScript
error on any page fails the test.

```mermaid
flowchart LR
  T["🎭 Playwright test"] -->|clicks, types| SITE["🌐 built website<br/>vite preview"]
  SITE -->|supabase-js REST + Auth| FAKE["🧪 fake Supabase<br/>page.route()"]
  FAKE -->|sample rows · sessions| SITE
  FAKE -. records writes .-> T
```

| Spec | Tests | What it proves |
|---|---:|---|
| [`home`](tests/e2e/home.spec.js) | 5 × 2 | six institutions; only active worship rows, today marked; only published, upcoming events, soonest first; gallery filters by category and institution; notices |
| [`hero`](tests/e2e/hero.spec.js) | 6 × 2 | banner slideshow and dots; the saying under each picture follows it in Bangla and Hindi; language change keeps the picture; the next saying on each return |
| [`search`](tests/e2e/search.spec.js) | 6 + 5 | `/` and Ctrl+K open it; English **and** Bangla words find the same temple; Enter jumps to it; events, photos and worship times found; drafts are not searchable; Escape |
| [`org-pages`](tests/e2e/org-pages.spec.js) | 11 × 2 | each of the six `/org/<id>` pages; full text and pranam mantra; only its own photos; a draft never shows; Bangla; unknown id goes home |
| [`menu`](tests/e2e/menu.spec.js) | 6 × 2 | Institutions dropdown (accordion on a phone); Smriti Stambha order, drafts hidden; About menu to Holy Visits and Bhavadhara; menu button on a phone |
| [`visits-bhavadhara`](tests/e2e/visits-bhavadhara.spec.js) | 6 × 2 | holy visits newest first, only approved memories; a memory is sent as pending with a private contact; Bhavadhara grouped by country, search and filters |
| [`donors-committee`](tests/e2e/donors-committee.spec.js) | 6 + 5 | donors highest first, Bangla names and digits; no donor shown without consent; current committee in position order, earlier committees below |
| [`footer`](tests/e2e/footer.spec.js) | 3 × 2 | description and address; ধূম and Bangla digits in Bangla; an address saved by the admin |
| [`prayers`](tests/e2e/prayers.spec.js) | 7 | Sri Sri Ramakrishna Vandana with stanzas and author; jump index; Bangla meanings folded until opened; disciple registration and blog posts sent as pending |
| [`help-voice`](tests/e2e/help-voice.spec.js) | 6 | help page in English and Bangla; first-visit welcome note once; Help button beside the language button; record button opens the voice form; blog music |
| [`voice`](tests/e2e/voice.spec.js) | 1 | a devotee records a memory by voice and sends it without typing |
| [`language`](tests/e2e/language.spec.js) | 12 | all 10 languages without raw translation keys; Bangla kept after reload; Arabic right-to-left |
| [`calendar`](tests/e2e/calendar.spec.js) | 4 | current month; yearly festivals "date to be announced"; dated festival not listed twice; month and year navigation; **.ics download** with the right date |
| [`forms`](tests/e2e/forms.spec.js) | 6 | contact and donation validation (nothing sent on errors); the exact row sent: trimmed, `status: new` / `pending`, no "verified"; server error keeps the text |
| [`admin`](tests/e2e/admin.spec.js) | 5 | `/admin` and the dashboard need a login; password checks; wrong password; **an account without a staff role is refused and signed out**; the main admin gets in |
| [`images`](tests/e2e/images.spec.js) | 2 | an uploaded 2400 px PNG becomes a 1600 px WebP, with or without auto-enhance |
| [`seo`](tests/e2e/seo.spec.js) | 2 | each public page has its own description and canonical link; admin pages are hidden from search engines |
| [`share`](tests/e2e/share.spec.js) | 2 | share panel with WhatsApp, Facebook, e-mail and copy link; the link is shown when copying is blocked |
| [`resilience`](tests/e2e/resilience.spec.js) | 2 | one table down: the rest of the page still works |

Desktop runs all 98; the phone (Pixel 7) runs the 47 that depend on screen size: **145** in each CI run. Checked by
breaking the app on purpose: showing unpublished events and sending an untrimmed message both turn tests red.

```bash
npx playwright install chromium   # once
npm run test:e2e                  # all tests, desktop + phone
npm run test:e2e:ui               # watch them run, step by step
```

---

## 🧰 Tech Stack

![React](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite%208-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React%20Router%207-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?style=for-the-badge&logo=capacitor&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide%20icons-F56565?style=for-the-badge&logo=lucide&logoColor=white)

| Layer | Technology |
|---|---|
| Front end | React 19, React Router 7, Vite 8, plain CSS, Lucide icons |
| Back end | Supabase: PostgreSQL, Row Level Security, `security definer` functions, Auth, Storage, Edge Functions (Deno) |
| Social | Meta Graph API v25 (Facebook Page photos / feed, Instagram content publishing) |
| Internationalisation | Own lightweight i18n (`src/i18n*.js`): EN · BN · HI · KO · JA · ZH · ES · FR · AR (RTL) · RU |
| Mobile | Capacitor (Android / iOS), web app manifest |
| Quality | GitHub Actions CI, PostgreSQL 16 service container, SQL assertion tests, `node:test` unit tests |
| Delivery | GitHub Pages (CD), sub-path aware build (`VITE_BASE_PATH`) |

---

## 🗺️ Project Map

```mermaid
mindmap
  root((Dhoom Vivekananda Samiti))
    Public site
      Institutions
      Worship schedule
      Events and notices
        Share to WhatsApp / Facebook
      Gallery and slideshow
      Donations and subscriptions
      Contact and map
      10 languages
      Prayer and Music
      Blog and voice memories
      Holy Visits and Bhavadhara
    Admin dashboard
      Content
      Accounts
        Donations
        Subscriptions
        Income and expenditure
        Receipts by e-mail and SMS
        Audit statements
      Approvals
      Staff and roles
    Supabase
      PostgreSQL + RLS
      Auth
      Storage
      Approval functions
    Delivery
      CI build, E2E and DB tests
      Weekly encrypted backup
      GitHub Pages
      Capacitor apps
```

---

## 📂 Repository Structure

```text
dhoom-vivekananda-samiti/
├── src/
│   ├── main.jsx                 public website (one page, sections)
│   ├── pages/                   admin dashboard pages (Events, Gallery, Finance, Approvals, …)
│   ├── components/              forms, language switcher, slideshow, share buttons, QR code
│   ├── lib/
│   │   ├── supabaseClient.js    Supabase connection (publishable key)
│   │   ├── staff.js             roles + db() wrapper (secretary → pending_changes)
│   │   ├── share.js             share text and links
│   │   └── money.js, finance.js, csv.js, storage.js, imageEnhance.js, validation.js
│   └── i18n*.js                 10-language text
├── public/                      icons, banner, images (e.g. images/belur-math.webp)
├── supabase/
│   ├── *-schema.sql             tables and rules (run in order, see help guide)
│   ├── security-hardening.sql   admin lock-down, donation rules, photo limits
│   ├── roles-and-approvals.sql  roles, pending_changes, approve / reject functions
│   ├── security-audit.sql       read-only report
│   ├── test-data-seed.sql / remove-test-data.sql
│   ├── social-posts-schema.sql  log of Facebook / Instagram posts
│   ├── finance-audit.sql        verification, lock and log of every transaction
│   ├── functions/
│   │   ├── social-post/         Facebook / Instagram posting + unit tests (Meta Graph API)
│   │   ├── send-receipt/        money receipt by e-mail (Resend) and SMS + unit tests
│   │   ├── finance-report/      statements for audit, archived and e-mailed + unit tests
│   │   └── notify-admin/        e-mail notice to the admin
│   └── tests/                   CI-only Supabase mock, 98 checks, runner
├── tests/e2e/                   Playwright specs, fake Supabase, sample data
├── playwright.config.js         desktop + phone projects, builds and serves the site
├── docs/
│   ├── ADMIN-HELP.md            full help guide (Bangla)
│   ├── SOCIAL-AUTOPOST.md       Facebook / Instagram auto-post setup (Bangla)
│   ├── RECEIPT-SENDING.md       money receipts by e-mail and SMS (Bangla)
│   ├── FINANCE-REPORTS.md       verification and statements for audit (Bangla)
│   └── banner.svg
├── scripts/                     SEO build, IndexNow, logos, storage backup
├── .github/workflows/           ci.yml, deploy.yml, supabase-weekly-backup.yml, supabase-keep-alive.yml
├── capacitor.config.json        mobile app settings
└── .env.example                 settings template (copy to .env)
```

---

## 🚀 Getting Started

```bash
git clone https://github.com/rbchy/dhoom-vivekananda-samiti.git
cd dhoom-vivekananda-samiti
npm install
cp .env.example .env          # fill in VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev                   # http://localhost:5173  ·  admin: /admin/login
```

| Command | Purpose |
|---|---|
| `npm run dev` | Local development server (also on your Wi-Fi, with a QR code) |
| `npm run build` / `npm run preview` | Production build in `dist/` and a local preview |
| `npm run app:android` / `app:ios` | Build and open the mobile app project |
| `npm run test:e2e` | Playwright end-to-end tests (desktop + phone) |
| `bash supabase/tests/run-db-tests.sh` | Database and security checks |

**Database setup (Supabase → SQL Editor, in this order):**
`donations-and-events-schema.sql` → `temple-management-schema.sql` → `site-extras-schema.sql` →
`organisations-gallery-schema.sql` → `storage-photos-policy.sql` → `security-hardening.sql` → `roles-and-approvals.sql`.
Then turn off public sign-up, add staff logins and give roles in **Staff & Roles**.

> Step-by-step instructions, troubleshooting and backups: **[docs/ADMIN-HELP.md](docs/ADMIN-HELP.md)** (Bangla).

---

## 🧹 Maintenance Log

| Date | Change |
|---|---|
| 15 Nov 2026 | Repository created; project folder cleaned (old backups moved to a local `_archive`) |
| 15 Nov 2026 | Security hardening: `admin_profiles` locked, stricter online donations, photo bucket limits; audit script |
| 15 Nov 2026 | Three staff roles with database-enforced approvals; Approvals, My Requests, Staff & Roles pages |
| 15 Nov 2026 | `is_admin()` pinned to the main admin so new roles cannot write content tables directly |
| 15 Nov 2026 | Share buttons for events and notices; "Copy for social" in admin; labels in 10 languages |
| 15 Nov 2026 | CI (build + 42 DB checks) and GitHub Pages deploy; sub-path aware build; manifest icons fixed |
| 15 Nov 2026 | Bangla help guide; Belur Math photo on the home page |
| 16 Nov 2026 | Home banner with Sri Ramakrishna and Belur Math; Facebook Page / Instagram auto-posting (Edge Function, log table, 14 unit + 7 DB tests) |
| 20 Nov 2026 | Dropdown menu, site search, a page per institution, festival calendar (72 DB checks) |
| 20 Nov 2026 | Playwright end-to-end tests: 76 tests on desktop and phone against a fake Supabase; new `e2e` job in CI, deploy waits for it |
| 23 Nov 2026 | Numbered DVS money receipts, sent by e-mail and SMS; accounts for audit (every transaction verified, statements archived and e-mailed); a logo for every institution; service pages; subscriptions in cash, bKash, Nagad, Rocket or bank |
| 26–28 Nov 2026 | Real temple and office photos; Bhavadhara slideshow with sayings of Thakur, Ma and Swamiji; back buttons; Income & Expenditure help in Bangla and English |
| 4–6 Dec 2026 | Committee page with the founding (1923), 2nd and 3rd committees; land and financial donors; bigger Smriti Stambha photos |
| 7 Dec 2026 | Weekly encrypted backup of the database and Storage photos; keep-alive for the free Supabase project |
| 12 Dec 2026 | Admin forms new look; real photos of Ma Kali, Ramakrishna Mandir and GouriShankar Funeral Temple; Prayer and Music page |
| 14 Dec 2026 | Prayers with Bangla meanings; disciple registration; devotees' blog; voice memories with speech-to-text; help page with first-visit note. CI: **281 / 281** (145 E2E · 98 DB · 38 unit) |

## 📈 Roadmap

- [x] Code on GitHub with CI
- [x] Database security review and hardening
- [x] Roles and approval workflow
- [x] Social sharing (level 1)
- [ ] Real address, hours, donation numbers and committee details from the Samiti
- [ ] Custom domain and `VITE_SITE_URL`; Google Search Console and Google Business Profile
- [ ] `og:image` tags, `sitemap.xml`, `robots.txt`, 404 page
- [x] Separate page per institution
- [ ] Community clinic page with doctor schedule
- [x] Printable money receipts, sent to the donor by e-mail and SMS
- [x] Verification of every transaction and statements for audit
- [ ] Public yearly accounts summary
- [x] Playwright end-to-end tests for public pages, search, calendar, donation, contact and login
- [ ] Playwright tests for the admin dashboard: secretary request → admin approval
- [x] Weekly encrypted backup of the database and photos
- [x] Automatic posting to the Facebook Page and Instagram (level 3) — needs the Meta setup in [docs/SOCIAL-AUTOPOST.md](docs/SOCIAL-AUTOPOST.md)

## 🔗 Related

| Project | Why it matters |
|---|---|
| [rbchy](https://github.com/rbchy/rbchy) | Author's profile and portfolio website |

---

<div align="center">

**Built with devotion and care by [RB Chowdhury](https://github.com/rbchy)** · *Seva is worship* 🙏

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/rbchy)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/rbchy/)
[![Gmail](https://img.shields.io/badge/Gmail-D14836?style=flat-square&logo=gmail&logoColor=white)](mailto:chyranajit@gmail.com)

</div>
