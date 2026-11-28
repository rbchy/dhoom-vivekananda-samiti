import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react'

// Sayings (bani) of Sri Ramakrishna, Holy Mother Sri Sarada Devi and Swami Vivekananda,
// in English and Bangla. Shown in a random order on the Bhavadhara Worldwide page.
export const BHAVADHARA_QUOTES = [
  // Sri Ramakrishna
  { by: 'ramakrishna', en: 'As many faiths, so many paths.', bn: 'যত মত, তত পথ।' },
  { by: 'ramakrishna', en: 'Not pity for living beings, but service to them as Shiva.', bn: 'জীবে দয়া নয়, শিবজ্ঞানে জীবসেবা।' },
  { by: 'ramakrishna', en: 'The goal of human life is to realise God.', bn: 'ঈশ্বরলাভই মানবজীবনের উদ্দেশ্য।' },
  { by: 'ramakrishna', en: 'Make your mind and your words one.', bn: 'মন মুখ এক করো।' },
  { by: 'ramakrishna', en: 'Do your work with one hand, and hold on to God with the other.', bn: 'এক হাতে সংসারের কাজ করো, আর এক হাতে ঈশ্বরকে ধরে থাকো।' },
  { by: 'ramakrishna', en: 'Live in the world like a maidservant in a rich man’s house.', bn: 'বড়লোকের বাড়ির দাসীর মতো সংসারে থাকবে।' },
  { by: 'ramakrishna', en: 'Call on Him with a yearning heart, and He will surely hear you.', bn: 'ব্যাকুল হয়ে ডাকলে তিনি শুনবেনই।' },
  { by: 'ramakrishna', en: 'It is the mind that binds, and the mind that frees.', bn: 'মনেই বদ্ধ, মনেই মুক্ত।' },
  { by: 'ramakrishna', en: 'You are the operator, I am the machine.', bn: 'তুমি যন্ত্রী, আমি যন্ত্র।' },
  { by: 'ramakrishna', en: 'When the “I” dies, all troubles cease.', bn: 'আমি মলে ঘুচিবে জঞ্জাল।' },
  // Holy Mother Sri Sarada Devi
  { by: 'sarada', en: 'If you want peace, do not find fault with others; rather see your own faults.', bn: 'যদি শান্তি চাও, মা, কারও দোষ দেখো না। দোষ দেখবে নিজের।' },
  { by: 'sarada', en: 'Learn to make the whole world your own. No one is a stranger, my child; the whole world is your own.', bn: 'জগৎকে আপনার করে নিতে শেখো। কেউ পর নয়, মা, জগৎ তোমার।' },
  { by: 'sarada', en: 'I am the mother of the good, and the mother of the wicked too.', bn: 'আমি সতেরও মা, অসতেরও মা।' },
  { by: 'sarada', en: 'One must always work. Work keeps body and mind well.', bn: 'মানুষকে সর্বদা কাজ করতে হয়। কাজে দেহ-মন ভালো থাকে।' },
  { by: 'sarada', en: 'Forgiveness is the true austerity.', bn: 'ক্ষমাই তপস্যা।' },
  { by: 'sarada', en: 'As the wind blows away the clouds, the name of God drives away the clouds of worldliness.', bn: 'হাওয়া যেমন মেঘ উড়িয়ে নিয়ে যায়, ভগবানের নামও তেমনি বিষয়-মেঘ উড়িয়ে দেয়।' },
  { by: 'sarada', en: 'Whenever you are in trouble, remember: “I have a Mother.”', bn: 'যখনই বিপদে পড়বে, মনে রেখো — আমার মা আছেন।' },
  // Swami Vivekananda
  { by: 'vivekananda', en: 'Arise, awake, and stop not till the goal is reached.', bn: 'ওঠো, জাগো, লক্ষ্যে না পৌঁছানো পর্যন্ত থেমো না।' },
  { by: 'vivekananda', en: 'They alone live who live for others.', bn: 'যারা অপরের জন্য বাঁচে, তারাই প্রকৃত বাঁচে।' },
  { by: 'vivekananda', en: 'Strength is life; weakness is death.', bn: 'শক্তিই জীবন, দুর্বলতাই মৃত্যু।' },
  { by: 'vivekananda', en: 'Each soul is potentially divine.', bn: 'প্রত্যেক আত্মাই অব্যক্ত ব্রহ্ম।' },
  { by: 'vivekananda', en: 'He who loves all beings is serving God.', bn: 'জীবে প্রেম করে যেই জন, সেই জন সেবিছে ঈশ্বর।' },
  { by: 'vivekananda', en: 'Education is the manifestation of the perfection already in man.', bn: 'মানুষের মধ্যে যে পূর্ণতা আগে থেকেই আছে, তার প্রকাশই শিক্ষা।' },
  { by: 'vivekananda', en: 'Religion is the manifestation of the Divinity already in man.', bn: 'মানুষের অন্তর্নিহিত দেবত্বের বিকাশই ধর্ম।' },
  { by: 'vivekananda', en: 'You cannot believe in God until you believe in yourself.', bn: 'নিজের উপর বিশ্বাস না এলে ঈশ্বরে বিশ্বাস আসে না।' },
  { by: 'vivekananda', en: 'Take up one idea. Make that one idea your life.', bn: 'একটি ভাব গ্রহণ করো, সেই ভাবকেই তোমার জীবন করে তোলো।' },
  { by: 'vivekananda', en: 'For one’s own liberation, and for the welfare of the world.', bn: 'আত্মনো মোক্ষার্থং জগদ্ধিতায় চ।' }
]

const SHOW_MS = 9000

// A random order in which no teacher speaks twice in a row
function shuffled(list, avoidFirst) {
  const rest = [...list.keys()]
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]] }
  const order = []
  while (rest.length) {
    const last = order.length ? list[order[order.length - 1]].by : avoidFirst
    const at = rest.findIndex(i => list[i].by !== last)
    order.push(rest.splice(at < 0 ? 0 : at, 1)[0])
  }
  return order
}

export default function BhavadharaQuotes({ language, t }) {
  const [order, setOrder] = useState(() => shuffled(BHAVADHARA_QUOTES))
  const [pos, setPos] = useState(0)
  const [paused, setPaused] = useState(false)
  const box = useRef(null)
  const still = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, [])

  function go(step) {
    const next = pos + step
    if (next >= order.length) { setOrder(shuffled(BHAVADHARA_QUOTES, BHAVADHARA_QUOTES[order[pos]].by)); setPos(0) }
    else setPos(next < 0 ? order.length - 1 : next)
  }
  function random() {
    setOrder(shuffled(BHAVADHARA_QUOTES, BHAVADHARA_QUOTES[order[pos]].by)); setPos(0)
  }

  useEffect(() => {
    if (paused || still) return undefined
    const timer = setTimeout(() => go(1), SHOW_MS)
    return () => clearTimeout(timer)
  }, [pos, order, paused, still])

  const q = BHAVADHARA_QUOTES[order[pos]]
  const bnFirst = language === 'bn'
  const main = bnFirst ? q.bn : q.en
  const other = bnFirst ? q.en : q.bn
  const name = t(`hero_name_${q.by}`)

  return <section className={`bd-quotes bd-quotes-${q.by}`} aria-roledescription="carousel" aria-label={t('bd_quotes_title')} ref={box}
    onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
    onFocus={() => setPaused(true)} onBlur={e => { if (!box.current?.contains(e.relatedTarget)) setPaused(false) }}>
    <h2 className="bd-quotes-title">{t('bd_quotes_title')}</h2>
    <figure className="bd-quote" key={`${order[pos]}-${pos}`} aria-live={paused ? 'polite' : 'off'}>
      <blockquote>
        <p className="bd-quote-main" lang={bnFirst ? 'bn' : 'en'}>“{main}”</p>
        <p className="bd-quote-other" lang={bnFirst ? 'en' : 'bn'}>{other}</p>
      </blockquote>
      <figcaption>— {name}</figcaption>
    </figure>
    <div className="bd-quote-controls">
      <button type="button" onClick={() => go(-1)} aria-label={t('bd_quote_prev')}><ChevronLeft size={18} /></button>
      <button type="button" className="bd-quote-random" onClick={random}><Shuffle size={16} /> {t('bd_quote_another')}</button>
      <button type="button" onClick={() => go(1)} aria-label={t('bd_quote_next')}><ChevronRight size={18} /></button>
    </div>
  </section>
}
