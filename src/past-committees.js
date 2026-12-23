// Earlier committees of Dhoom Vivekananda Samiti, from the Samiti's own record (Bangla) with English spellings.
const late = (bn, en) => ({ bn: `স্বর্গীয় ${bn}`, en: `Late ${en}` })
const p = (bn, en) => ({ bn, en })

export const PAST_COMMITTEES_HEADING = {
  kicker: { bn: 'আমাদের ইতিহাস', en: 'Our history' },
  title: { bn: 'সমিতির পূর্ববর্তী কমিটিসমূহ', en: 'Earlier Committees of the Samiti' },
  text: {
    bn: '১৯২৩ সালে প্রতিষ্ঠার পর থেকে যাঁরা সমিতির দায়িত্ব কাঁধে নিয়ে মন্দির, পূজা ও সেবাকাজকে এগিয়ে নিয়ে গেছেন, তাঁদের আমরা শ্রদ্ধার সঙ্গে স্মরণ করি।',
    en: 'Since its founding in 1923, these devotees carried the Samiti forward — its temples, its worship and its service. We remember them with respect.'
  }
}

export const PAST_COMMITTEES = [
  {
    id: 'first',
    label: { bn: '১ম কমিটি', en: '1st Committee' },
    note: { bn: 'প্রতিষ্ঠাকালীন কমিটি · বাংলা ১৩৩০ / ইংরেজি ১৯২৩ সাল', en: 'Founding committee · Bengali year 1330 / 1923' },
    officers: [
      ['president', late('চিত্তহরণ দত্ত', 'Chittaharan Dutta')],
      ['vice', late('ননী গোপাল দত্ত', 'Noni Gopal Dutta')],
      ['secretary', late('রুহিনী কুমার আচার্য‍্য', 'Ruhini Kumar Acharya')],
      ['treasurer', late('ধীরেন্দ্র কুমার দত্ত', 'Dhirendra Kumar Dutta')]
    ],
    members: [
      late('বিপিন আচার্য‍্য', 'Bipin Acharya'), late('সারদা আচার্য‍্য', 'Sarada Acharya'), late('রজনী আচার্য‍্য', 'Rajani Acharya'),
      late('রজনী কুমার ভৌমিক', 'Rajani Kumar Bhowmik'), late('রেবতী আচার্য‍্য', 'Rebati Acharya'),
      late('নব গোপাল দত্ত', 'Nabo Gopal Dutta'), late('দ্বিজ গোপাল দত্ত', 'Dwija Gopal Dutta')
    ]
  },
  {
    id: 'second',
    label: { bn: '২য় কমিটি', en: '2nd Committee' },
    officers: [
      ['president', late('মুকুল কর চৌধুরী', 'Mukul Kar Chowdhury')],
      ['vice', late('প্রমোদ গোপাল দত্ত', 'Pramod Gopal Dutta')],
      ['secretary', p('নিখিল চন্দ্র আচার্য‍্য', 'Nikhil Chandra Acharya')],
      ['treasurer', p('নিত্য গোপাল দত্ত', 'Nitya Gopal Dutta')]
    ],
    members: [
      p('বিনোদ বন্ধু ভৌমিক', 'Binod Bandhu Bhowmik'), p('পারিজাত দত্ত', 'Parijat Dutta'), p('নারায়ন নাথ', 'Narayan Nath'),
      p('মনোজ কুমার দত্ত', 'Monoj Kumar Dutta'), p('সন্তোষ আচার্য‍্য', 'Santosh Acharya'), p('সুধীর আচার্য‍্য', 'Sudhir Acharya'),
      p('পিযুষ কুমার দত্ত', 'Piyush Kumar Dutta')
    ]
  },
  {
    id: 'third',
    label: { bn: '৩য় কমিটি', en: '3rd Committee' },
    officers: [
      ['president', p('মনোজ কুমার দত্ত', 'Monoj Kumar Dutta')],
      ['vice', p('অধ্যাপক দুলাল কান্তি নাথ', 'Professor Dulal Kanti Nath')],
      ['secretary', p('বিনোদ বন্ধু ভৌমিক', 'Binod Bandhu Bhowmik')],
      ['treasurer', p('সন্তোষ আচার্য‍্য', 'Santosh Acharya')]
    ],
    members: [
      p('সুধীর আচার্য‍্য', 'Sudhir Acharya'), p('নারায়ন নাথ', 'Narayan Nath'), p('করুনা রঞ্জন নাথ', 'Karuna Ranjan Nath'),
      p('বলরাম আচার্য‍্য', 'Balaram Acharya'), p('বলাই পাল', 'Balai Pal'), p('শম্ভু চরন আচার্য‍্য', 'Shambhu Charan Acharya')
    ]
  }
]

export const OFFICER_LABELS = {
  president: { bn: 'সভাপতি', en: 'President' },
  vice: { bn: 'সহ-সভাপতি', en: 'Vice-President' },
  secretary: { bn: 'সম্পাদক', en: 'Secretary' },
  treasurer: { bn: 'কোষাধ্যক্ষ', en: 'Treasurer' },
  members: { bn: 'সদস্য', en: 'Members' }
}
