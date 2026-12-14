// Prayers and songs for the "Prayer and Music" page (/prayers), under Worship & Festivals.
// Each prayer: id (used in the link /prayers#<id>), title, verses (blank-line separated stanzas,
// one line per line of the prayer), author, and listen (optional: a page where a recording can be heard).
// Add new prayers to the end of the list.
//
// Recordings: the "Arati Songs" episodes of the Vedanta and Yoga podcast (sung in the Ramakrishna Order tradition),
// and the Vedanta Society of Portland's arati songs on SoundCloud (LISTEN_ALL). They open on those websites.

export const LISTEN_ALL = 'https://soundcloud.com/user-350874388/sets/arati-songs'

export const PRAYERS = [
  {
    id: 'ramakrishna-vandana',
    listen: 'https://playpodcasts.com/podcasts/vedanta-and-yoga/arati-song-1-khandana-bhava-bandhana',
    title: 'শ্রীশ্রীরামকৃষ্ণ বন্দনা',
    titleEn: 'Sri Sri Ramakrishna Vandana (Khandana Bhava Bandhana)',
    author: 'স্বামী বিবেকানন্দ',
    authorEn: 'Swami Vivekananda',
    text: `খণ্ডন-ভব-বন্ধন, জগ-বন্দন, বন্দি তোমায় ।
নিরঞ্জন, নররূপধর, নির্গুণ, গুণময়॥
মোচন-অঘদূষণ, জগভূষণ, চিদ্‌ঘনকায় ।
জ্ঞানাঞ্জন-বিমল-নয়ন, বীক্ষণে মোহ যায়॥

ভাস্বর ভাব-সাগর, চির-উন্মাদ প্রেম-পাথার ।
ভক্তার্জন-যুগলচরণ, তারণ-ভব-পার॥
জৃম্ভিত-যুগ-ঈশ্বর, জগদীশ্বর, যোগসহায় ।
নিরোধন, সমাহিত-মন, নিরখি তব কৃপায়॥

ভঞ্জন-দুঃখগঞ্জন, করুণাঘন, কর্মকঠোর ।
প্রাণার্পণ-জগত-তারণ, কৃন্তন-কলিডোর॥
বঞ্চন-কামকাঞ্চন, অতিনিন্দিত-ইন্দ্রিয়-রাগ ।
ত্যাগীশ্বর হে নরবর! দেহ পদে অনুরাগ॥

নির্ভয়, গতসংশয়, দৃঢ়নিশ্চয় মানসবান্ ।
নিষ্কারণ-ভকত-শরণ, ত্যজি জাতি-কুল-মান॥
সম্পদ তব শ্রীপদ, ভব-গোষ্পদ বারি যথায় ।
প্রেমার্পণ, সমদরশন, জগজন-দুঃখ যায়॥

নমো নমো প্রভু! বাক্য-মনাতীত,
মনোবচনৈকাধার ।
জ্যোতির জ্যোতি উজল-হৃদিকন্দর
তুমি তমো ভঞ্জনহার॥

ধে ধে ধে, লঙ্গ রঙ্গ ভঙ্গ, বাজে অঙ্গ সঙ্গ মৃদঙ্গ,
গাইছে ছন্দ ভকতবৃন্দ, আরতি তোমার॥

(জয় জয় আরতি তোমার, হর হর আরতি তোমার, শিব শিব আরতি তোমার ।)
খণ্ডন-ভব-বন্ধন, জগ-বন্দন, বন্দি তোমায় ।
জয় শ্রীগুরুমহারাজ-জী কী জয় ।`
  },
  {
    id: 'ramakrishna-stotram',
    listen: 'https://playpodcasts.com/podcasts/vedanta-and-yoga/arati-song-2-om-hrim-rtam',
    title: 'শ্রীরামকৃষ্ণস্তোত্রম্',
    titleEn: 'Sri Ramakrishna Stotram',
    author: 'স্বামী বিবেকানন্দ',
    authorEn: 'Swami Vivekananda',
    text: `ওঁ হ্রীং-ঋতং ত্বমচলো গুণজিৎ গুণেড্যঃ
ন-ক্তন্দিবং সকরুণং তব পাদপদ্মম্ ।
মো-হঙ্কষং বহুকৃতং ন ভজে যতো'হং
তস্মাত্ত্বমেব শরণং মম দীনবন্ধো॥

ভ-ক্তির্ভগশ্চ ভজনং ভবভেদকারি
গ-চ্ছন্ত্যলং সুবিপুলং গমনায় তত্ত্বম্ ।
ব-ক্ত্রোদ্ধৃতন্তু হৃদি মে ন চ ভাতি কিঞ্চিৎ
তস্মাত্ত্বমেব শরণং মম দীনবন্ধো॥

তে-জস্তরন্তি তরসা ত্বয়ি তৃপ্ততৃষ্ণাঃ
রা-গে কৃতে ঋতপথে ত্বয়ি রামকৃষ্ণে ।
ম-র্ত্যামৃতং তব পদং মরণোর্মিনাশং
তস্মাত্ত্বমেব শরণং মম দীনবন্ধো॥

কৃ-ত্যং করোতি কলুষং কুহকান্তকারি
ষ্ণা-ন্তং শিবং সুবিমলং তব নাম নাথ ।
য়-স্মাদহং ত্বশরণো জগদেকগম্য
তস্মাত্ত্বমেব শরণং মম দীনবন্ধো॥`
  },
  {
    id: 'ramakrishna-pranam',
    listen: 'https://playpodcasts.com/podcasts/vedanta-and-yoga/arati-song-2-om-hrim-rtam',
    title: 'শ্রীরামকৃষ্ণ-প্রণাম মন্ত্রম্',
    titleEn: 'Sri Ramakrishna Pranam Mantra',
    author: 'স্বামী বিবেকানন্দ',
    authorEn: 'Swami Vivekananda',
    text: `ওঁ স্থাপকায় চ ধর্মস্য সর্বধর্মস্বরূপিণে ।
অবতারবরিষ্ঠায় রামকৃষ্ণায় তে নমঃ॥

ওঁ নমঃ শ্রীভগবতে রামকৃষ্ণায় নমো নমঃ ।
ওঁ নমঃ শ্রীভগবতে রামকৃষ্ণায় নমো নমঃ ।
ওঁ নমঃ শ্রীভগবতে রামকৃষ্ণায় নমো নমঃ ।`
  },
  {
    id: 'devi-pranam',
    listen: 'https://playpodcasts.com/podcasts/vedanta-and-yoga/arati-song-3-sarva-mangala',
    title: 'দেবী প্রণাম',
    titleEn: 'Devi Pranam',
    author: 'শ্রীশ্রীচণ্ডী',
    authorEn: 'Sri Sri Chandi',
    text: `সর্বমঙ্গলমঙ্গল্যে শিবে সর্বার্থসাধিকে ।
শরণ্যে ত্র্যম্বকে গৌরি নারায়ণি নমো'স্তুতে॥

সৃষ্টিস্থিতিবিনাশানাং শক্তিভূতে সনাতনি ।
গুণাশ্রয়ে গুণময়ে নারায়ণি নমো'স্তুতে॥

শরণাগতদীনার্ত-পরিত্রাণ-পরায়ণে ।
সর্বস্যার্তি হরে দেবি নারায়ণি নমো'স্তুতে॥

জয় নারায়ণি নমো'স্তুতে, জয় নারায়ণি নমো'স্তুতে॥
জয় নারায়ণি নমো'স্তুতে, জয় নারায়ণি নমো'স্তুতে॥`
  },
  {
    id: 'jayadhvani',
    title: 'জয়ধ্বনি',
    titleEn: 'Jayadhvani (Victory Chant)',
    text: `জয়ঃ
জয় মহামায়ী কী জয় ।
জয় ভগবান শ্রীরামকৃষ্ণদেব কী জয় ।
জয় স্বামীজী মহারাজজী কী জয় ।`
  }
]
