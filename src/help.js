// Help for visitors: how to use the whole website (/help), in English, Bangla and Hindi.
// Other site languages show the English text. Each section: id (link /help#<id>), icon, title and steps.
export const HELP_LANGS = ['en', 'bn', 'hi']

export const HELP_SECTIONS = [
  { id: 'menu', icon: '🧭',
    title: { en: 'Moving around the site', bn: 'সাইটে চলাফেরা', hi: 'साइट में घूमना' },
    steps: {
      en: ['The menu at the top has five groups: About Us, Institutions, Worship & Festivals, Service and Gallery. Hover or tap a group to open it.', 'On a phone, tap ☰ (three lines) at the top to open the menu.', 'The underlined letter in each menu item is a keyboard shortcut — press it while the menu is open.', 'On every page, "Back to Menu" (bottom right) and "Back to home" (top right) bring you back.'],
      bn: ['উপরের মেনুতে পাঁচটি ভাগ: আমাদের কথা, প্রতিষ্ঠান, পূজা ও উৎসব, সেবাকাজ আর গ্যালারি। কোনো ভাগের ওপর মাউস রাখুন বা চাপুন, তালিকা খুলবে।', 'ফোনে উপরের ☰ (তিনটি দাগ) চাপলে মেনু খোলে।', 'মেনুর প্রতিটি নামের নিচে দাগ দেওয়া অক্ষরটি কিবোর্ডের শর্টকাট — মেনু খোলা অবস্থায় সেই অক্ষর চাপুন।', 'প্রতিটি পাতায় নিচে ডানদিকে "মেনুতে ফিরুন" আর উপরে ডানদিকে "হোমে ফিরুন" বোতাম আছে।'],
      hi: ['ऊपर के मेनू में पाँच भाग हैं: हमारे बारे में, संस्थाएँ, पूजा और उत्सव, सेवा और गैलरी। किसी भाग पर माउस रखें या टैप करें, सूची खुल जाएगी।', 'फ़ोन पर ऊपर ☰ (तीन रेखाएँ) दबाने से मेनू खुलता है।', 'मेनू के हर नाम में रेखांकित अक्षर कीबोर्ड शॉर्टकट है — मेनू खुला हो तब वह अक्षर दबाएँ।', 'हर पेज पर नीचे दाईं ओर "मेनू पर लौटें" और ऊपर दाईं ओर "होम पर लौटें" बटन है।']
    } },
  { id: 'language', icon: '🌐',
    title: { en: 'Language and search', bn: 'ভাষা ও খোঁজা', hi: 'भाषा और खोज' },
    steps: {
      en: ['Choose your language with the 🌐 button at the top. The site remembers it next time.', 'Press the 🔍 magnifier (top right) and type a temple, festival, service or photo name — in English or Bangla. Press Enter to jump to the first result.'],
      bn: ['উপরের 🌐 বোতাম থেকে ভাষা বেছে নিন। পরের বার সাইট সেটা মনে রাখবে।', 'উপরে ডানদিকের 🔍 চিহ্ন চাপুন, তারপর মন্দির, উৎসব, সেবাকাজ বা ছবির নাম লিখুন — বাংলা বা ইংরেজিতে। Enter চাপলে প্রথম ফলে চলে যাবে।'],
      hi: ['ऊपर 🌐 बटन से अपनी भाषा चुनें। साइट अगली बार इसे याद रखेगी।', 'ऊपर दाईं ओर 🔍 दबाएँ और मंदिर, उत्सव, सेवा या फ़ोटो का नाम लिखें — अंग्रेज़ी या बांग्ला में। Enter दबाने पर पहले परिणाम पर पहुँचेंगे।']
    } },
  { id: 'worship', icon: '🕉️',
    title: { en: 'Worship times, events and the festival calendar', bn: 'পূজার সময়, অনুষ্ঠান ও উৎসবের ক্যালেন্ডার', hi: 'पूजा का समय, कार्यक्रम और उत्सव कैलेंडर' },
    steps: {
      en: ['Worship & Festivals → "Worship Schedule & Temple Hours" shows the daily worship times.', '"Events & Programs" lists coming events. "Festival Calendar" shows every festival month by month; tap a festival for its times and "Add to my calendar".'],
      bn: ['পূজা ও উৎসব → "পূজার সময়সূচি ও মন্দিরের সময়"-এ প্রতিদিনের পূজার সময় দেখুন।', '"অনুষ্ঠান"-এ আসন্ন অনুষ্ঠানের তালিকা। "উৎসবের ক্যালেন্ডার"-এ মাস অনুযায়ী সব উৎসব; কোনো উৎসব চাপলে তার সময় আর "আমার ক্যালেন্ডারে যোগ করুন" বোতাম পাবেন।'],
      hi: ['पूजा और उत्सव → "पूजा का समय और मंदिर समय" में रोज़ की पूजा का समय देखें।', '"कार्यक्रम" में आगामी कार्यक्रम हैं। "उत्सव कैलेंडर" में महीने के अनुसार सभी उत्सव; किसी उत्सव को दबाएँ तो उसका समय और "मेरे कैलेंडर में जोड़ें" बटन मिलेगा।']
    } },
  { id: 'prayers', icon: '🎵',
    title: { en: 'Prayer and Music', bn: 'প্রার্থনা ও সঙ্গীত', hi: 'प्रार्थना और संगीत' },
    steps: {
      en: ['Worship & Festivals → "Prayer and Music" has the arati songs and stotras in Bangla.', 'Under each prayer: "Meaning in simple Bangla" opens its meaning; "Listen" plays a recording (on another website); "Back to Prayer and Music" takes you to the top.'],
      bn: ['পূজা ও উৎসব → "প্রার্থনা ও সঙ্গীত"-এ আরতির গান ও স্তোত্র বাংলায় আছে।', 'প্রতিটি প্রার্থনার নিচে: "সহজ বাংলায় অর্থ" চাপলে অর্থ খুলবে; "শুনুন" চাপলে রেকর্ডিং বাজবে (অন্য ওয়েবসাইটে); "প্রার্থনা ও সঙ্গীতে ফিরে যান" চাপলে পাতার উপরে ফিরবেন।'],
      hi: ['पूजा और उत्सव → "प्रार्थना और संगीत" में आरती के गीत और स्तोत्र बांग्ला में हैं।', 'हर प्रार्थना के नीचे: "सरल बांग्ला में अर्थ" दबाने से अर्थ खुलता है; "सुनें" से रिकॉर्डिंग चलती है (दूसरी वेबसाइट पर); "प्रार्थना और संगीत पर लौटें" से पेज के ऊपर पहुँचेंगे।']
    } },
  { id: 'voice', icon: '🎙️',
    title: { en: 'Sharing a memory by voice (record button)', bn: 'মুখে বলে স্মৃতি জানানো (রেকর্ড বোতাম)', hi: 'आवाज़ से स्मृति भेजना (रिकॉर्ड बटन)' },
    steps: {
      en: ['On any page, tap the round 🎙️ button at the bottom left — or open the Devotees\' Blog.', 'Write your name, choose the type (a memory of the Samiti, a comment or advice) and the language you will speak.', 'Tap "Start recording" and allow the microphone when the browser asks. Speak for up to 3 minutes, then tap "Stop". In Chrome your words also appear as text — please check and correct them.', 'Tap "Send". Your recording and text are shown on the website only after an admin of the Samiti approves them.'],
      bn: ['যেকোনো পাতায় নিচে বাঁদিকের গোল 🎙️ বোতাম চাপুন — অথবা "ভক্তদের ব্লগ" খুলুন।', 'আপনার নাম লিখুন, ধরন বেছে নিন (সমিতির স্মৃতি, মন্তব্য বা পরামর্শ), আর কোন ভাষায় বলবেন তা বেছে নিন।', '"রেকর্ড শুরু করুন" চাপুন; ব্রাউজার মাইক্রোফোনের অনুমতি চাইলে "Allow" দিন। ৩ মিনিট পর্যন্ত বলুন, তারপর "থামান" চাপুন। Chrome-এ কথাগুলো লেখাও হয়ে যায় — একবার পড়ে ভুল ঠিক করে নিন।', '"পাঠান" চাপুন। সমিতির অ্যাডমিন অনুমোদন দেওয়ার পরই আপনার রেকর্ডিং ও লেখা ওয়েবসাইটে দেখা যাবে।'],
      hi: ['किसी भी पेज पर नीचे बाईं ओर गोल 🎙️ बटन दबाएँ — या "भक्तों का ब्लॉग" खोलें।', 'अपना नाम लिखें, प्रकार चुनें (समिति की स्मृति, टिप्पणी या सुझाव) और वह भाषा चुनें जिसमें बोलेंगे।', '"रिकॉर्डिंग शुरू करें" दबाएँ; ब्राउज़र माइक्रोफ़ोन की अनुमति माँगे तो "Allow" दें। 3 मिनट तक बोलें, फिर "रोकें" दबाएँ। Chrome में आपके शब्द लिखित भी हो जाते हैं — एक बार पढ़कर सुधार लें।', '"भेजें" दबाएँ। समिति के एडमिन की स्वीकृति के बाद ही आपकी रिकॉर्डिंग और लेख वेबसाइट पर दिखेंगे।']
    } },
  { id: 'registration', icon: '📿',
    title: { en: 'Disciple / member registration', bn: 'শিষ্য / সদস্য নিবন্ধন', hi: 'शिष्य / सदस्य पंजीकरण' },
    steps: {
      en: ['On the Prayer and Music page, tap "Disciple / Member Registration".', 'Fill in your name, phone and address (and initiation details if you have taken diksha), then tap "Register". Your details are seen only by the Samiti\'s admins.'],
      bn: ['"প্রার্থনা ও সঙ্গীত" পাতায় "শিষ্য / সদস্য নিবন্ধন" চাপুন।', 'নাম, ফোন ও ঠিকানা লিখুন (দীক্ষা নিয়ে থাকলে দীক্ষার তথ্যও), তারপর "নিবন্ধন করুন" চাপুন। আপনার তথ্য শুধু সমিতির অ্যাডমিনরা দেখতে পান।'],
      hi: ['"प्रार्थना और संगीत" पेज पर "शिष्य / सदस्य पंजीकरण" दबाएँ।', 'नाम, फ़ोन और पता भरें (दीक्षा ली हो तो उसका विवरण भी), फिर "पंजीकरण करें" दबाएँ। आपकी जानकारी केवल समिति के एडमिन देखते हैं।']
    } },
  { id: 'institutions', icon: '🏛️',
    title: { en: 'Temples, institutions and service work', bn: 'মন্দির, প্রতিষ্ঠান ও সেবাকাজ', hi: 'मंदिर, संस्थाएँ और सेवा कार्य' },
    steps: {
      en: ['Institutions → choose a temple or the community clinic to see its photos, history and pranam mantra.', 'Service → each service work (relief, education, health and more) has its own page.'],
      bn: ['প্রতিষ্ঠান → কোনো মন্দির বা কমিউনিটি ক্লিনিক বেছে নিন; তার ছবি, ইতিহাস ও প্রণাম মন্ত্র দেখতে পাবেন।', 'সেবাকাজ → প্রতিটি সেবাকাজের (ত্রাণ, শিক্ষা, স্বাস্থ্য ইত্যাদি) আলাদা পাতা আছে।'],
      hi: ['संस्थाएँ → कोई मंदिर या सामुदायिक क्लिनिक चुनें; उसकी फ़ोटो, इतिहास और प्रणाम मंत्र देखें।', 'सेवा → हर सेवा कार्य (राहत, शिक्षा, स्वास्थ्य आदि) का अपना पेज है।']
    } },
  { id: 'heritage', icon: '🙏',
    title: { en: 'History, holy visits and the committee', bn: 'ইতিহাস, পুণ্য আগমন ও কমিটি', hi: 'इतिहास, पुण्य आगमन और समिति' },
    steps: {
      en: ['About Us has the Samiti\'s story, the Smriti Stambha of the founders (1923), Holy Visits of senior monks, the worldwide Bhavadhara directory, the committee and honoured donors.', 'On Holy Visits you can also send your own memory of a visit.'],
      bn: ['"আমাদের কথা"-য় আছে সমিতির ইতিহাস, প্রতিষ্ঠাতাদের স্মৃতিস্তম্ভ (১৯২৩), প্রবীণ সন্ন্যাসীদের পুণ্য আগমন, বিশ্বজুড়ে ভাবধারার তালিকা, কমিটি আর সম্মানিত দাতারা।', '"পুণ্য আগমন" পাতায় কোনো আগমনের নিজের স্মৃতিও পাঠাতে পারেন।'],
      hi: ['"हमारे बारे में" में समिति का इतिहास, संस्थापकों का स्मृति स्तंभ (1923), वरिष्ठ संन्यासियों के पुण्य आगमन, विश्वभर की भावधारा सूची, समिति और सम्मानित दाता हैं।', '"पुण्य आगमन" पेज पर किसी आगमन की अपनी स्मृति भी भेज सकते हैं।']
    } },
  { id: 'gallery', icon: '🖼️',
    title: { en: 'Photos', bn: 'ছবি', hi: 'फ़ोटो' },
    steps: {
      en: ['Gallery shows photos of the temples and festivals; tap a photo to see it large. "Our Journey in Pictures" is a moving slideshow — pause it with the ⏸ button.'],
      bn: ['গ্যালারিতে মন্দির ও উৎসবের ছবি; কোনো ছবি চাপলে বড় করে দেখা যায়। "ছবিতে আমাদের পথচলা" একটি চলমান স্লাইডশো — ⏸ বোতামে থামানো যায়।'],
      hi: ['गैलरी में मंदिरों और उत्सवों की फ़ोटो हैं; किसी फ़ोटो को दबाएँ तो बड़ी दिखेगी। "चित्रों में हमारी यात्रा" एक चलता स्लाइडशो है — ⏸ बटन से रोकें।']
    } },
  { id: 'donate', icon: '💰',
    title: { en: 'Donating', bn: 'দান করা', hi: 'दान करना' },
    steps: {
      en: ['Tap "Donate" in the menu. You can give once, or become a monthly subscriber. Fill in the form and follow the payment steps shown; the Samiti sends a receipt once the donation is checked.'],
      bn: ['মেনুতে "দান" চাপুন। একবার দান করতে পারেন, বা মাসিক চাঁদার সদস্য হতে পারেন। ফর্ম পূরণ করে দেখানো ধাপ অনুযায়ী টাকা পাঠান; দান যাচাই হলে সমিতি রসিদ পাঠাবে।'],
      hi: ['मेनू में "दान" दबाएँ। आप एक बार दान दे सकते हैं, या मासिक सदस्य बन सकते हैं। फ़ॉर्म भरें और दिखाए गए चरणों से भुगतान करें; दान की जाँच के बाद समिति रसीद भेजेगी।']
    } },
  { id: 'contact', icon: '📍',
    title: { en: 'Visiting and contacting the Samiti', bn: 'সমিতিতে আসা ও যোগাযোগ', hi: 'समिति आना और संपर्क' },
    steps: {
      en: ['The 📍 Location button (bottom left of the home page) shows the way on the map.', '"Contact" in the menu has the address and phone, and a form to send a message.'],
      bn: ['হোম পাতার নিচে বাঁদিকের 📍 "অবস্থান" বোতাম চাপলে মানচিত্রে পথ দেখা যায়।', 'মেনুর "যোগাযোগ"-এ ঠিকানা, ফোন আর বার্তা পাঠানোর ফর্ম আছে।'],
      hi: ['होम पेज पर नीचे बाईं ओर 📍 "स्थान" बटन से नक्शे पर रास्ता दिखता है।', 'मेनू में "संपर्क" में पता, फ़ोन और संदेश भेजने का फ़ॉर्म है।']
    } },
  { id: 'trouble', icon: '🛟',
    title: { en: 'If something does not work', bn: 'কিছু কাজ না করলে', hi: 'अगर कुछ काम न करे' },
    steps: {
      en: ['If a page looks old, reload it (on a computer: Ctrl+Shift+R, on a Mac: Cmd+Shift+R).', 'If recording does not start, allow the microphone in the browser\'s settings for this site, or simply type your words instead.', 'Still stuck? Send a message from the Contact form.'],
      bn: ['পাতা পুরনো দেখালে রিফ্রেশ করুন (কম্পিউটারে Ctrl+Shift+R, ম্যাকে Cmd+Shift+R)।', 'রেকর্ড শুরু না হলে ব্রাউজারের সেটিংসে এই সাইটের জন্য মাইক্রোফোন চালু করুন, অথবা কথাগুলো লিখে পাঠান।', 'তবুও সমস্যা? "যোগাযোগ" ফর্ম থেকে বার্তা পাঠান।'],
      hi: ['पेज पुराना दिखे तो रीफ़्रेश करें (कंप्यूटर पर Ctrl+Shift+R, मैक पर Cmd+Shift+R)।', 'रिकॉर्डिंग शुरू न हो तो ब्राउज़र सेटिंग में इस साइट के लिए माइक्रोफ़ोन चालू करें, या अपने शब्द लिखकर भेजें।', 'फिर भी समस्या? "संपर्क" फ़ॉर्म से संदेश भेजें।']
    } }
]
