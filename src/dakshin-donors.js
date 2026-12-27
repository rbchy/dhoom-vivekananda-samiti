// Memorial board of Sree Sree Dakshin Kalika Mandir: the donors who gave Tk 5,000 each for the new Nat Mandir.
// name = the person remembered, kin = who gave in their memory. Bangla as supplied by the Samiti (Dec 2026).
const LIST = [
  ['স্বর্গীয় শ্রী ডা. চিত্তহরণ দত্ত', 'স্মরণে তদীয় পুত্র শ্রী পারিজাত দত্ত, ধুম', 'Late Sri Dr. Chittaharan Dutta', 'in memory, by his son Sri Parijat Dutta, Dhoom'],
  ['স্বর্গীয় শ্রী ধীরেন্দ্র কুমার দত্ত', 'স্মরণে তদীয় কন্যা রত্না রায়, আমেরিকা', 'Late Sri Dhirendra Kumar Dutta', 'in memory, by his daughter Ratna Roy, America'],
  ['স্বর্গীয় শ্রী প্রমোদ গোপাল দত্ত', 'স্মরণে তদীয় পুত্র পিযুষ কান্তি দত্ত, ধুম', 'Late Sri Pramod Gopal Dutta', 'in memory, by his son Pijush Kanti Dutta, Dhoom'],
  ['স্বর্গীয় শ্রী সন্তোষ কুমার ঘোষ', 'স্মরণে তদীয় পুত্র রতন চন্দ্র ঘোষ, ধুম', 'Late Sri Santosh Kumar Ghosh', 'in memory, by his son Ratan Chandra Ghosh, Dhoom'],
  ['স্বর্গীয় শ্রী রোহিণী কুমার আচার্য‍্য', 'স্মরণে তদীয় কন্যা কল্পনা আচার্য‍্য, ভারত', 'Late Sri Rohini Kumar Acharya', 'in memory, by his daughter Kalpana Acharya, India'],
  ['স্বর্গীয়া শ্রীমতি মাখন বালা আচার্য‍্য', 'স্মরণে তদীয় পুত্র সুশীল আচার্য‍্য, ধুম', 'Late Srimati Makhan Bala Acharya', 'in memory, by her son Sushil Acharya, Dhoom'],
  ['স্বর্গীয় শ্রী রজনীকান্ত ভৌমিক', 'স্মরণে তদীয় কন্যা যশোদা সুন্দরী দেবী, পূর্ব সৈয়দপুর', 'Late Sri Rajanikanta Bhowmik', 'in memory, by his daughter Jashoda Sundari Devi, East Syedpur'],
  ['স্বর্গীয়া শ্রীমতি মুক্তা সুন্দরী ভৌমিক', 'স্মরণে তদীয় পুত্র বিনোদ বন্ধু ভৌমিক, ধুম', 'Late Srimati Mukta Sundari Bhowmik', 'in memory, by her son Binod Bandhu Bhowmik, Dhoom'],
  ['স্বর্গীয় শ্রী দ্বারিকা মোহন নাথ', 'স্মরণে তদীয় পুত্র অধ্যাপক দুলাল চন্দ্র নাথ, ধুম', 'Late Sri Dwarika Mohan Nath', 'in memory, by his son Prof. Dulal Chandra Nath, Dhoom'],
  ['স্বর্গীয়া শ্রীমতি নিরদা সুন্দরী দেবী', 'স্মরণে তদীয় পুত্র গোপাল চন্দ্র নাথ, ধুম', 'Late Srimati Nirada Sundari Devi', 'in memory, by her son Gopal Chandra Nath, Dhoom'],
  ['স্বর্গীয়া শ্রীমতি মোহমায়া বণিক', 'স্মরণে তদীয় পুত্র ধ্রুব বণিক, আজমনগর', 'Late Srimati Mohamaya Banik', 'in memory, by her son Dhruba Banik, Azamnagar'],
  ['স্বর্গীয় শ্রী জ্ঞানদা কুমার নাথ', 'স্মরণে তদীয় পুত্র নারায়ণ চন্দ্র নাথ, ধুম', 'Late Sri Jnanada Kumar Nath', 'in memory, by his son Narayan Chandra Nath, Dhoom'],
  ['স্বর্গীয় শ্রী রেবতী মোহন আচার্য‍্য', 'স্মরণে তদীয় পুত্র বাদল, নেপাল, শিবু ও তারাপদ আচার্য‍্য, ধুম', 'Late Sri Rebati Mohan Acharya', 'in memory, by his sons Badal, Nepal, Shibu and Tarapada Acharya, Dhoom'],
  ['স্বর্গীয় শ্রী সূর্য্য কুমার পাল', 'স্মরণে তদীয় পুত্র দিলীপ পাল, ফতেপুর', 'Late Sri Surya Kumar Pal', 'in memory, by his son Dilip Pal, Fatehpur']
]

export const NAT_MANDIR_BOARD = {
  title_bn: 'স্মৃতি স্তম্ভ', title_en: 'Smriti Stambha',
  heading_bn: 'শ্রীশ্রী দক্ষিণকালিকা দেবীর মন্দিরের নবনির্মিত নাট মন্দির নির্মাণে ৫০০০/- (পাঁচ হাজার) টাকা দাতাদের তালিকা',
  heading_en: 'Donors of Tk 5,000 (five thousand) each for the newly built Nat Mandir of Sree Sree Dakshin Kalika Mandir',
  // marble plaques on the temple; the first one is set into the pillar
  plaques: [
    { image: 'images/memorial/jnanada-kumar-nath-plaque.webp', width: 1200, height: 744,
      title_bn: 'স্বর্গীয় জ্ঞানদা কুমার নাথ এর স্মরণে উৎসর্গ (১লা বৈশাখ ১৪১০ বাং)', title_en: 'Dedicated to the memory of Late Jnanada Kumar Nath (1 Baishakh 1410)' },
    { image: 'images/memorial/nat-mandir-donor-plaque.webp', width: 1050, height: 1600,
      title_bn: 'নাট মন্দিরে স্থাপিত মূল দাতা ফলক (৯ নং-এ খোদাই করা "দুলাল কান্তি নাথ" হলেন অধ্যাপক দুলাল চন্দ্র নাথ)', title_en: 'The original donor plaque at the Nat Mandir (the "Dulal Kanti Nath" carved at no. 9 is Prof. Dulal Chandra Nath)' }
  ],
  people: LIST.map(([name_bn, kin_bn, name_en, kin_en], i) => ({ id: `nat-${i + 1}`, name_bn, kin_bn, name_en, kin_en }))
}
