// On-screen help for each admin section: [Bangla, English] pairs, shown by the Help / সাহায্য button.
export const PANEL_HELP = {
  temple: [
    ['মন্দিরের পরিচিতি ইংরেজি ও বাংলা দুই ভাষায় লিখুন।', 'Write the temple introduction in English and Bangla.'],
    ['সেভ করলে ওয়েবসাইটের সংশ্লিষ্ট অংশে নতুন লেখা দেখাবে।', 'After saving, the new text appears on the website.'],
  ],
  events: [
    ['আগে ড্রপ-ডাউন থেকে অনুষ্ঠানের নাম বেছে নিন; নাম না থাকলে "Yearly Event List"-এ যোগ করুন।', 'Pick the event name from the drop-down; add missing names in "Yearly Event List".'],
    ['তারিখ, সময় আর স্থান ঠিকমতো দিন — এগুলো ক্যালেন্ডারে দেখাবে।', 'Fill in date, time and place — they appear on the calendar.'],
    ['ছবি যোগ করলে অনুষ্ঠানের কার্ডে দেখাবে।', 'An added photo is shown on the event card.'],
    ['"Publish" টিক দিলে সাইটে দেখাবে; টিক না দিলে খসড়া হিসেবে থাকবে।', 'Tick "Publish" to show it on the site; unticked stays a draft.'],
  ],
  gallery: [
    ['কোন প্রতিষ্ঠানের ছবি তা বেছে নিয়ে ছবি যোগ করুন এবং ছোট বিবরণ লিখুন।', 'Choose the institution, add the photo and a short caption.'],
    ['"Publish" টিক দিলে গ্যালারিতে দেখাবে।', 'Tick "Publish" to show it in the gallery.'],
    ['উপরের সংখ্যা-বোতামে চাপলে সেই প্রতিষ্ঠানের ছবিগুলোই দেখাবে।', 'The count buttons filter photos by institution.'],
  ],
  announcements: [
    ['ইংরেজি শিরোনাম আবশ্যক; বার্তা ইংরেজি বা বাংলা — যেকোনো একটা দিলেই চলবে।', 'An English title is required; the message can be English or Bangla.'],
    ['"Publish" টিক দিলে সাইটে দেখাবে।', 'Tick "Publish" to show it on the site.'],
    ['"Copy for social" দিয়ে লেখা কপি করে Facebook বা WhatsApp-এ পেস্ট করা যায়।', '"Copy for social" copies the text for Facebook or WhatsApp.'],
  ],
  catalog: [
    ['এখানের নামগুলোই Events ফর্মের ড্রপ-ডাউনে আসে।', 'These names fill the drop-down in the Events form.'],
    ['কোনো নাম লুকিয়ে রাখলে সেটা আর ড্রপ-ডাউনে আসবে না, তবে পুরনো অনুষ্ঠান থাকবে।', 'A hidden name leaves the drop-down; old events keep it.'],
  ],
  donations: [
    ['অফিসে পাওয়া দান এখানে লিখুন; অনলাইনে আসা দান যাচাই (verify) করুন।', 'Record donations received at the office; verify online donations.'],
    ['দাতার নাম, টাকার পরিমাণ, তারিখ ও পেমেন্টের ধরন সাবধানে মিলিয়ে নিন।', 'Check donor name, amount, date and payment method carefully.'],
    ['যাচাই করা দান লক হয়ে যায় — আর মোছা বা বদলানো যায় না।', 'A verified donation is locked — it cannot be deleted or changed.'],
    ['প্রতিটি দানের রসিদ "DVS" নম্বরে তৈরি হয়; সেখান থেকে প্রিন্ট বা পাঠানো যায়।', 'Each donation gets a "DVS" receipt that can be printed or sent.'],
  ],
  subscriptions: [
    ['নতুন সদস্যের অনুরোধ অনুমোদন করুন।', 'Approve new subscriber requests.'],
    ['প্রতি মাসের পেমেন্ট পেলে সেই মাসের জন্য লিখে রাখুন।', 'Record each month\'s payment when it is received.'],
    ['সবুজ মাস = পরিশোধিত, লাল মাস = বকেয়া।', 'Green months are paid, red months are due.'],
  ],
  worship: [
    ['প্রতিদিনের ও সাপ্তাহিক পূজার সকাল-সন্ধ্যার সময় লিখুন।', 'Enter the daily and weekly morning and evening worship times.'],
    ['মন্দির বন্ধ থাকলে সেই দিন "বন্ধ" হিসেবে চিহ্নিত করুন।', 'Mark a day as closed when the temple is shut.'],
  ],
  finance: [
    ['প্রতিটি আয় ও ব্যয় সঠিক খাতে (account head) লিখুন।', 'Enter every income and expense under the right account head.'],
    ['দান ও চাঁদা নিজে থেকেই এই খাতায় আসে — আবার আলাদা করে লিখবেন না।', 'Donations and subscriptions come into this ledger by themselves — do not enter them twice.'],
    ['রিপোর্ট বা বিবরণী অংশ থেকে আয়-ব্যয়ের হিসাব প্রিন্ট, সেভ বা অডিটে পাঠানো যায়।', 'Statements can be printed, saved or sent for audit from the reports part.'],
    ['বিস্তারিত নিয়মের জন্য এই অংশের ভেতরের "Help / সাহায্য" ট্যাবও দেখুন।', 'See also the "Help / সাহায্য" tab inside this section for full rules.'],
  ],
  info: [
    ['ঠিকানা, ফোন, ইমেইল ও পঞ্জিকার লিংক সঠিক রাখুন — এগুলো সাইটের নিচে দেখায়।', 'Keep address, phone, email and Panjika link correct — they show in the footer.'],
    ['ব্যানারের চলমান বার্তা এখান থেকে বদলানো যায়।', 'The moving banner message is changed here.'],
  ],
  highlights: [
    ['ওয়েবসাইটের "About" অংশের লক্ষ্য ও দেবদেবীর কার্ডগুলো এখানে।', 'These are the mission and deity cards in the website\'s About part.'],
    ['শিরোনাম ও বিবরণ দুই ভাষায় লিখুন; দেবদেবীর ছবি যোগ করুন।', 'Write title and text in both languages; add the deity photo.'],
  ],
  smriti: [
    ['সমিতির প্রতিষ্ঠাতাদের নাম, পরিচয় ও ছবি যোগ করুন।', 'Add the founders\' names, details and photo.'],
    ['বানান সাবধানে মিলিয়ে নিন — নামগুলো স্মৃতিফলকে দেখাবে।', 'Check spellings carefully — names appear on the memorial plaques.'],
  ],
  visits: [
    ['রামকৃষ্ণ সংঘের প্রবীণ সন্ন্যাসীদের আগমনের তারিখ ও বিবরণ লিখুন।', 'Enter the date and details of visits of senior monks.'],
    ['ভক্তদের পাঠানো স্মৃতি পড়ে অনুমোদন করলে তবেই সাইটে দেখাবে।', 'Memories sent by devotees appear only after you approve them.'],
  ],
  bhavadhara: [
    ['ওয়েবসাইট থেকে পাঠানো প্রতিষ্ঠানগুলো এখানে অনুমোদনের অপেক্ষায় থাকে।', 'Organisations sent from the website wait here for approval.'],
    ['ঠিকানা ও যোগাযোগ যাচাই করে অনুমোদন দিন, অথবা নিজে সরাসরি যোগ করুন।', 'Check address and contact before approving, or add one yourself.'],
  ],
  officials: [
    ['পদ, নাম, ছবি ও কার্যকালের মেয়াদ লিখুন।', 'Enter post, name, photo and term of office.'],
    ['যাঁর মেয়াদ শেষ, তাঁর "বর্তমান" (current) টিক তুলে দিন; তারপর নতুন সদস্য যোগ করুন।', 'Untick "current" for members whose term has ended, then add the new ones.'],
  ],
  donorboard: [
    ['দাতার সম্মতি থাকলে তবেই নাম যোগ করুন, আর সম্মতির ঘরে টিক দিন।', 'Add a donor only with their consent, and tick the consent box.'],
    ['নাম ও দানের উদ্দেশ্য দুই ভাষায় সঠিকভাবে লিখুন।', 'Enter the name and purpose of the gift correctly in both languages.'],
  ],
  disciples: [
    ['ওয়েবসাইটের শিষ্য / সদস্য নিবন্ধন ফর্ম থেকে আসা নিবন্ধন এখানে। এই তথ্য গোপন — ওয়েবসাইটে কখনো দেখানো হয় না।', 'Registrations from the website arrive here. They are private and never shown on the website.'],
    ['ব্লগের মন্তব্য ও পরামর্শ পড়ে "Approve & show" চাপলে তবেই ওয়েবসাইটে দেখা যাবে।', 'Blog comments and advice show on the website only after you press "Approve & show".'],
  ],
  sitevisits: [
    ['প্রতিদিন কতজন ওয়েবসাইট খুলেছেন আর কোন পাতা বেশি পড়া হয়, তা এখানে। একটি ফোন বা কম্পিউটার এক দিনে একজন দর্শক।', 'How many people opened the website each day, and the most-read pages. One phone or computer on one day is one visitor.'],
    ['যাঁরা Admin-এ লগইন করেছেন, তাঁদের নিজেদের দেখা গোনা হয় না। মোট সংখ্যা প্রতিটি পাতার নিচে "মোট দর্শক" হিসেবে দেখায়।', 'Committee members who sign in are not counted. The total shows at the foot of every page as "Total visitors".'],
  ],
  messages: [
    ['ওয়েবসাইটের যোগাযোগ ফর্ম থেকে আসা বার্তা এখানে।', 'Messages from the website contact form arrive here.'],
    ['পড়া হলে বা উত্তর দিলে সেই অনুযায়ী চিহ্নিত করুন।', 'Mark each message as read or replied.'],
  ],
  approvals: [
    ['সচিবের পাঠানো প্রতিটি পরিবর্তনের আগের ও নতুন মান মিলিয়ে দেখুন।', 'Compare the old and new values of each change from the secretary.'],
    ['ঠিক থাকলে Approve, ভুল থাকলে কারণ লিখে Reject করুন।', 'Approve if correct; Reject with a reason if not.'],
  ],
  myrequests: [
    ['আপনার পাঠানো প্রতিটি পরিবর্তন এবং তার অবস্থা (অপেক্ষমাণ / অনুমোদিত / প্রত্যাখ্যাত) এখানে।', 'Every change you sent and its status (pending / approved / rejected).'],
    ['প্রত্যাখ্যাত হলে কারণ পড়ে আবার ঠিক করে পাঠান।', 'If rejected, read the reason, fix it and send again.'],
  ],
  staff: [
    ['কে এই প্যানেল ব্যবহার করবে এবং তার ভূমিকা (Main Admin / Accounts Admin / Secretary) এখানে ঠিক করুন।', 'Set who can use this panel and their role.'],
    ['কেউ কাজ ছেড়ে দিলে সঙ্গে সঙ্গে তার প্রবেশাধিকার বন্ধ করুন।', 'Remove access as soon as someone leaves.'],
  ],
}
