// Help for Admin → Income & Expenditure, in Bangla and English, shown in its own "Help / সাহায্য" tab.
// Each topic opens on its own; Bangla first, English under it.
const TOPICS = [
  {
    title: ['এই অংশে কী আছে', 'What this section holds'],
    bn: [
      '📊 খাতা ও হিসাব — সব আয় ও খরচ এক খাতায়: মোট আয়, মোট ব্যয়, উদ্বৃত্ত, খাতভিত্তিক ও অনুষ্ঠানভিত্তিক হিসাব।',
      '🧾 আয়-ব্যয় বিবরণী — বেছে নেওয়া সময়ের অফিসিয়াল বিবরণী: দেখা, প্রিন্ট/PDF, সংরক্ষণাগারে রাখা, ইমেইলে পাঠানো।',
      '🗄️ প্রস্তুত বিবরণী — আগে তৈরি সব বিবরণী আর কারা নিয়মিত বিবরণী পাবেন তার তালিকা।',
      '➕ আয় / ➖ খরচ — অন্যান্য আয় (প্রণামী, স্পনসর, সদস্য চাঁদা …) আর খরচ/ক্রয় লেখার ফর্ম।',
      '🗂️ খাত — আয় ও ব্যয়ের খাতের তালিকা (নতুন খাত যোগ করা যায়)।',
      'দান আর মাসিক চাঁদা এখানে লেখা হয় না — সেগুলো “💰 Donations” ও “🔁 Monthly Subscriptions” অংশে লিখলে এই খাতায় নিজে থেকেই আসে।'
    ],
    en: [
      '📊 Ledger & Reports — every income and expense in one book: total income, total expenditure, balance, by head and by event.',
      '🧾 Income & Expenditure Statement — the official statement for a chosen period: view, print/PDF, keep in the archive, send by e-mail.',
      '🗄️ Prepared statements — every statement made so far, and the list of people who receive statements.',
      '➕ Add Income / ➖ Add Expense — forms for other income (pranami, sponsorship, membership …) and for expenses/purchases.',
      '🗂️ Heads — the income and expenditure heads (you can add new ones).',
      'Donations and monthly subscriptions are not entered here — enter them in “💰 Donations” and “🔁 Monthly Subscriptions”; they come into this book by themselves.'
    ]
  },
  {
    title: ['কে কী করতে পারেন', 'Who can do what'],
    bn: [
      'প্রধান অ্যাডমিন — সব দেখা, যাচাই (Verify), যাচাই ফেরত নেওয়া (take back), বিবরণী তৈরি ও পাঠানো।',
      'হিসাব অ্যাডমিন — এন্ট্রি দেওয়া, যাচাই, বিবরণী তৈরি ও পাঠানো, প্রাপকের তালিকা রাখা। তাঁর এন্ট্রিতে আলাদা অনুমোদন লাগে না।',
      'সম্পাদক (সেক্রেটারি) — এন্ট্রি দেওয়া ও বদলানো; তাঁর হিসাব-এন্ট্রি আগে হিসাব অ্যাডমিনের অনুমোদনে যায় (“✅ Approvals”), অনুমোদনের পর খাতায় আসে।',
      'দুই-ব্যক্তির নিয়ম: যিনি এন্ট্রি দিয়েছেন তিনি নিজে সেটা যাচাই করতে পারেন না।'
    ],
    en: [
      'Main Admin — sees everything, verifies, takes a verification back, prepares and sends statements.',
      'Accounts Admin — enters, verifies, prepares and sends statements, keeps the list of recipients. Their entries need no further approval.',
      'Secretary — enters and edits; their accounts entries first go to the Accounts Admin for approval (“✅ Approvals”) and reach the book after approval.',
      'Two-person rule: the person who made an entry cannot verify it.'
    ]
  },
  {
    title: ['এন্ট্রি দেওয়া (আয় ও খরচ)', 'Making an entry (income and expense)'],
    bn: [
      '“➕ আয়” বা “➖ খরচ” ট্যাব খুলুন।',
      'তারিখ (আজ বা আগের দিন; ভবিষ্যতের তারিখ নয়), রসিদ নম্বর / ভাউচার নম্বর (প্রতিটি আলাদা, যেমন DVS-…), খাত, বিবরণ লিখুন।',
      'আয়ে “কার কাছ থেকে”, খরচে “কাকে দেওয়া” (বাধ্যতামূলক) লিখুন; অনুষ্ঠানের খরচ হলে অনুষ্ঠান বেছে নিন — অনুষ্ঠানভিত্তিক হিসাবে আসবে।',
      'পরিমাণ, মুদ্রা (৳ বা $), মাধ্যম (নগদ/চেক/বিকাশ/নগদ/রকেট/ব্যাংক/কার্ড)। নগদ ছাড়া অন্য মাধ্যমে চেক নম্বর বা ট্রানজেকশন আইডি লিখুন।',
      'খরচে “অনুমোদনকারী” (যিনি খরচের অনুমতি দিয়েছেন) লিখুন। প্রতিটি খরচের কাগজের ভাউচার/বিল রেখে দিন।',
      'Save চাপলে এন্ট্রি সঙ্গে সঙ্গে খাতায় আসে — “not verified” অবস্থায়।',
      'ভুল হলে যাচাইয়ের আগে খাতার সারিতে Edit বা Delete করা যায়।'
    ],
    en: [
      'Open the “➕ Add Income” or “➖ Add Expense” tab.',
      'Enter the date (today or earlier; never a future date), the receipt number / voucher number (each one unique, e.g. DVS-…), the head and a description.',
      'For income, who it came from; for an expense, who was paid (required). If it belongs to an event, choose the event — it then shows in the event-wise account.',
      'Amount, currency (৳ or $), method (cash/cheque/bKash/Nagad/Rocket/bank/card). For anything but cash, enter the cheque number or transaction ID.',
      'For an expense, enter “Approved by” (who allowed the spending). Keep the paper voucher or bill of every expense.',
      'On Save the entry appears in the book at once — as “not verified”.',
      'If there is a mistake, use Edit or Delete on the ledger row before it is verified.'
    ]
  },
  {
    title: ['আয় আসার মুহূর্তের নিয়ম', 'Rules at the moment income arrives'],
    bn: [
      'অফিসে দান: Submit করলেই DVS- রসিদ নম্বর, দাতাকে রসিদ (ইমেইল/SMS), খাতায় সঙ্গে সঙ্গে “✓ verified”।',
      'অনলাইন দান: খাতায় সঙ্গে সঙ্গে “not verified”; Donations অংশে ট্রানজেকশন আইডি মিলিয়ে Verify করলে গোনা হয় ও রসিদ যায়। টাকা না পেলে Reject — কখনো গোনা হয় না।',
      'মাসিক চাঁদা, অন্যান্য আয়, খরচ: খাতায় সঙ্গে সঙ্গে “not verified”; অন্য একজন Verify করলে অফিসিয়াল বিবরণীতে আসে।',
      'প্রতিটি আয়ের রসিদ আর প্রতিটি খরচের ভাউচার থাকবে; নগদ টাকা যত দ্রুত সম্ভব ব্যাংকে জমা দিন।',
      'অপেক্ষমাণ লেনদেন পরের কর্মদিবসের মধ্যে যাচাই করুন — নইলে পাক্ষিক/মাসিক বিবরণীতে আসবে না।'
    ],
    en: [
      'Office donation: on Submit it gets a DVS- receipt number, the donor gets the receipt (e-mail/SMS), and it is “✓ verified” in the book at once.',
      'Online donation: shows at once as “not verified”; it counts, and the receipt goes, when its transaction ID is checked and it is verified in Donations. If the money is not found, Reject — it is never counted.',
      'Monthly subscriptions, other income, expenses: show at once as “not verified”; they reach the official statement when someone else verifies them.',
      'Every income has a receipt and every expense a voucher; bank cash as soon as you can.',
      'Verify waiting transactions by the next working day — otherwise they miss the fortnightly/monthly statement.'
    ]
  },
  {
    title: ['যাচাই (অনুমোদন) ও লক', 'Verification (approval) and lock'],
    bn: [
      '“📊 খাতা ও হিসাব” ট্যাবে খাতার প্রতিটি সারিতে “not verified” থাকলে Verify বোতাম আসে (প্রধান অ্যাডমিন বা হিসাব অ্যাডমিন, যিনি এন্ট্রি দেননি)।',
      'রসিদ/ভাউচার, টাকা আর ট্রানজেকশন আইডি মিলিয়ে Verify চাপুন; চাইলে মন্তব্য লিখুন। সারিতে “✓ verified” আর যাচাইকারীর নাম দেখাবে।',
      'যাচাই হওয়া লেনদেন লক — বদলানো বা মোছা যায় না।',
      'ভুল ধরা পড়লে প্রধান অ্যাডমিন “take back” চেপে কারণ লিখে যাচাই ফেরত নেবেন; তারপর ঠিক করে আবার যাচাই। সব যাচাই ও ফেরত চিরস্থায়ীভাবে লগে থাকে।',
      'দান যাচাই হয় “💰 Donations” অংশে; মাসিক চাঁদা, অন্যান্য আয় ও খরচ এখানে।',
      'সেক্রেটারির এন্ট্রির অনুমোদন (“✅ Approvals”) আর এই যাচাই আলাদা: অনুমোদনে এন্ট্রি খাতায় আসে, যাচাইয়ে অফিসিয়াল বিবরণীতে।'
    ],
    en: [
      'In “📊 Ledger & Reports”, a ledger row that is “not verified” shows a Verify button (for the Main Admin or the Accounts Admin who did not make the entry).',
      'Check the receipt/voucher, the money and the transaction ID, then press Verify; add a note if you like. The row shows “✓ verified” and who verified it.',
      'A verified transaction is locked — it cannot be changed or deleted.',
      'If a mistake is found, the Main Admin presses “take back” and writes the reason; correct it and verify again. Every verification and take-back is kept in a permanent log.',
      'Donations are verified in “💰 Donations”; monthly subscriptions, other income and expenses here.',
      'Approval of a secretary’s entry (“✅ Approvals”) is different from verification: approval brings the entry into the book, verification brings it into the official statement.'
    ]
  },
  {
    title: ['খাতা ও হিসাব দেখা', 'Reading the ledger and reports'],
    bn: [
      'উপরের তালিকা থেকে সময়কাল বেছে নিন: চলতি/গত পাক্ষিক, মাস, ত্রৈমাসিক, ষাণ্মাসিক, অর্থবছর (জুলাই–জুন), পঞ্জিকা বছর, শুরু থেকে, বা নিজের পছন্দের তারিখ।',
      'উপরের কার্ডে মোট আয়, মোট ব্যয় আর উদ্বৃত্ত (টাকা ও ডলার আলাদা)। নিচে খাতভিত্তিক ও অনুষ্ঠানভিত্তিক হিসাব।',
      'খাতায় শুধু আয় বা শুধু খরচ বেছে দেখা যায়, নাম/বিবরণ দিয়ে খোঁজা যায়।',
      '“Download CSV” — খাতা Excel-এ খোলার মতো ফাইল।',
      'আয়ের সারিতে “রসিদ” চাপলে রসিদ খোলে — সেখান থেকে প্রিন্ট, ইমেইল, SMS বা WhatsApp-এ পাঠানো যায়।'
    ],
    en: [
      'Choose the period at the top: this/last fortnight, month, quarter, half-year, financial year (July–June), calendar year, from the beginning, or your own dates.',
      'The cards show total income, total expenditure and the balance (taka and dollars separately); below are the accounts by head and by event.',
      'The ledger can show income only or expenses only, and can be searched by name or description.',
      '“Download CSV” — the ledger as a file that opens in Excel.',
      '“রসিদ” on an income row opens its receipt — print it or send it by e-mail, SMS or WhatsApp from there.'
    ]
  },
  {
    title: ['আয়-ব্যয় বিবরণী তৈরি', 'Preparing the income & expenditure statement'],
    bn: [
      '“🧾 আয়-ব্যয় বিবরণী” ট্যাব খুলে সময়কাল বেছে নিন।',
      '“শুধু যাচাই করা লেনদেন” টিক থাকলে অফিসিয়াল বিবরণী; টিক তুলে দিলে অপেক্ষমাণসহ খসড়া হিসাব।',
      'বিবরণীতে থাকে: আয়-ব্যয় হিসাব, প্রারম্ভিক জের → আয় → ব্যয় → সমাপনী জের, পুরো খাতা (Annexure A), যাচাইয়ের অপেক্ষায় থাকা লেনদেন (Annexure B), আর প্রস্তুতকারী, কোষাধ্যক্ষ, সাধারণ সম্পাদক, সভাপতি ও নিরীক্ষকের স্বাক্ষরের জায়গা।',
      'কোনো লেনদেন যাচাই বাকি থাকলে উপরে ⚠️ সতর্কতা দেখায় — আগে যাচাই সেরে নিন।',
      '“🗄️ Prepare & keep in archive” — বিবরণী নম্বরসহ সংরক্ষণাগারে রাখে।'
    ],
    en: [
      'Open “🧾 Income & Expenditure Statement” and choose the period.',
      'With “Verified transactions only” ticked it is the official statement; untick it for a draft that includes waiting transactions.',
      'The statement has: the income & expenditure account, opening balance → income → expenditure → closing balance, the full ledger (Annexure A), transactions awaiting verification (Annexure B), and signature places for the preparer, treasurer, general secretary, president and auditor.',
      'A ⚠️ warning shows when transactions of the period are still unverified — verify them first.',
      '“🗄️ Prepare & keep in archive” — keeps it in the archive with a statement number.'
    ]
  },
  {
    title: ['দেখা, প্রিন্ট ও সংরক্ষণ', 'Display, printing and saving'],
    bn: [
      'বিবরণী পর্দাতেই দেখায়; “Open full page” — আলাদা পাতায় বড় করে দেখা।',
      '“🖨️ Print / PDF” — প্রিন্টার বেছে প্রিন্ট, বা “Save as PDF” বেছে PDF ফাইল।',
      '“Save statement (HTML)” — বিবরণীর ফাইল; “Save account book (CSV / Excel)” — খাতার ফাইল।',
      '“🗄️ প্রস্তুত বিবরণী” ট্যাবে প্রতিটি বিবরণীর পাশে: View (দেখা), Print / PDF, Save (HTML ফাইল — যেকোনো ব্রাউজারে খোলে), CSV (Excel-এ খাতা)।'
    ],
    en: [
      'The statement shows on screen; “Open full page” opens it large in its own page.',
      '“🖨️ Print / PDF” — print it, or choose “Save as PDF” to get a PDF file.',
      '“Save statement (HTML)” — the statement as a file; “Save account book (CSV / Excel)” — the ledger as a file.',
      'In “🗄️ Prepared statements” each statement has: View, Print / PDF, Save (an HTML file that opens in any browser) and CSV (the ledger for Excel).'
    ]
  },
  {
    title: ['ইমেইল ও মেসেজে পাঠানো', 'Sending by e-mail and message'],
    bn: [
      'বিবরণী: “📧 Prepare & send by e-mail” — ইমেইল ঠিকানা লিখে বা তালিকার সবাইকে পাঠানো হয় (সংযুক্তি: বিবরণী আর খাতার CSV)। পরে আবার পাঠাতে “প্রস্তুত বিবরণী”-তে Send।',
      'নিয়মিত প্রাপক: “প্রস্তুত বিবরণী” ট্যাবের নিচে সভাপতি, সাধারণ সম্পাদক, কোষাধ্যক্ষ, নিরীক্ষকের ইমেইল যোগ করুন; সাময়িক বন্ধ রাখতে Pause, বাদ দিতে Remove।',
      'স্বয়ংক্রিয়: প্রতিদিন সকাল ৭টায় সিস্টেম দেখে — ১৬ তারিখে ১–১৫ তারিখের পাক্ষিক; ১ তারিখে আগের মাসের দ্বিতীয় পাক্ষিক ও মাসিক; জানুয়ারি/এপ্রিল/জুলাই/অক্টোবরের ১ তারিখে ত্রৈমাসিক; জানুয়ারি ও জুলাইয়ে ষাণ্মাসিক; ১ জুলাই বার্ষিক — তৈরি করে তালিকার সবাইকে ইমেইল করে।',
      'রসিদ: আয়ের রসিদ খুলে ইমেইল, SMS বা WhatsApp-এ দাতা/চাঁদাদাতাকে পাঠান (দান ও চাঁদার রসিদ সাধারণত নিজে থেকেই যায়)।',
      'WhatsApp-এ বিবরণী: “Print / PDF” দিয়ে PDF সেভ করে WhatsApp-এ সংযুক্তি হিসেবে পাঠান।'
    ],
    en: [
      'Statement: “📧 Prepare & send by e-mail” sends it to the addresses you type or to everyone on the list (attachments: the statement and the ledger CSV). To send again later, use Send in “Prepared statements”.',
      'Regular recipients: below “Prepared statements”, add the e-mails of the president, general secretary, treasurer and auditor; Pause to stop for a while, Remove to drop.',
      'Automatic: every day at 7 am the system checks — on the 16th the fortnight 1–15; on the 1st the previous month’s second fortnight and the month; on 1 January/April/July/October the quarter; in January and July the half-year; on 1 July the year — prepares them and e-mails everyone on the list.',
      'Receipts: open an income receipt and send it to the donor/subscriber by e-mail, SMS or WhatsApp (donation and subscription receipts usually go by themselves).',
      'Statement on WhatsApp: save a PDF with “Print / PDF” and attach it in WhatsApp.'
    ]
  },
  {
    title: ['খাত (Heads)', 'Heads'],
    bn: [
      '“🗂️ খাত” ট্যাবে আয় ও ব্যয়ের খাত দেখা ও নতুন খাত যোগ করা যায় (ইংরেজি ও বাংলা নামসহ)।',
      'যে খাতে এন্ট্রি আছে সেটা মোছা যায় না, যাতে পুরোনো হিসাব ঠিক থাকে; তালিকা থেকে লুকাতে “Active” টিক তুলে দিন।'
    ],
    en: [
      'In “🗂️ Heads” you can see the income and expenditure heads and add new ones (with English and Bangla names).',
      'A head that already has entries cannot be deleted, so old accounts stay correct; untick “Active” to hide it from the forms.'
    ]
  },
  {
    title: ['সমস্যা হলে', 'If something goes wrong'],
    bn: [
      'Verify বোতাম নেই — এন্ট্রিটা আপনার নিজের, বা আপনি সম্পাদক; অন্য অ্যাডমিনকে যাচাই করতে বলুন।',
      'Edit/Delete নেই, “Locked (verified)” লেখা — প্রধান অ্যাডমিন আগে “take back” করবেন।',
      'বিবরণীতে লেনদেন আসছে না — সেটা যাচাই হয়নি, বা তারিখ অন্য সময়কালে; “শুধু যাচাই করা লেনদেন” টিক তুলে দেখুন।',
      'রসিদ নম্বর “already used” — প্রতিটি রসিদ/ভাউচার নম্বর আলাদা হতে হবে।',
      'ইমেইল যায়নি — প্রাপকের ঠিকানা আর ইমেইল সেটআপ (docs/RECEIPT-SENDING.md) দেখুন।'
    ],
    en: [
      'No Verify button — the entry is your own, or you are the secretary; ask the other admin to verify it.',
      'No Edit/Delete and “Locked (verified)” shows — the Main Admin must first “take back” the verification.',
      'A transaction is missing from the statement — it is not verified, or its date is in another period; untick “Verified transactions only” to see it.',
      'Receipt number “already used” — every receipt/voucher number must be unique.',
      'E-mail not sent — check the recipient address and the e-mail setup (docs/RECEIPT-SENDING.md).'
    ]
  }
]

export default function FinanceHelp() {
  return <div className="events-list finance-help">
    <h3>Help — Income & Expenditure / সাহায্য — আয়-ব্যয়</h3>
    <p className="field-hint">প্রতিটি বিষয়ে চাপ দিলে খুলবে। বাংলা আগে, ইংরেজি নিচে। · Tap a topic to open it. Bangla first, English below.</p>
    {TOPICS.map((topic, i) => <details key={topic.title[1]} open={i === 0}>
      <summary><strong>{i + 1}. {topic.title[0]}</strong> <span>/ {topic.title[1]}</span></summary>
      <div className="finance-help-body">
        <ul lang="bn">{topic.bn.map(line => <li key={line}>{line}</li>)}</ul>
        <ul lang="en" className="finance-help-en">{topic.en.map(line => <li key={line}>{line}</li>)}</ul>
      </div>
    </details>)}
  </div>
}
