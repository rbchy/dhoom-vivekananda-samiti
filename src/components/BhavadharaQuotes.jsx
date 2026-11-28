import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react'

import { BHAVADHARA_QUOTES } from '../bhavadhara-quotes'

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
  const text = q[language] || q.en
  const shownIn = q[language] ? language : 'en'
  const name = t(`hero_name_${q.by}`)

  return <div role="region" className={`bd-quotes bd-quotes-${q.by}`} aria-roledescription="carousel" aria-label={t('bd_quotes_title')} ref={box}
    onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
    onFocus={() => setPaused(true)} onBlur={e => { if (!box.current?.contains(e.relatedTarget)) setPaused(false) }}>
    <h2 className="bd-quotes-title">{t('bd_quotes_title')}</h2>
    <figure className="bd-quote" key={`${order[pos]}-${pos}`} aria-live={paused ? 'polite' : 'off'}>
      <blockquote>
        <p className="bd-quote-main" lang={shownIn}>“{text}”</p>
      </blockquote>
      <figcaption>— {name}</figcaption>
    </figure>
    <div className="bd-quote-controls">
      <button type="button" onClick={() => go(-1)} aria-label={t('bd_quote_prev')}><ChevronLeft size={18} /></button>
      <button type="button" className="bd-quote-random" onClick={random}><Shuffle size={16} /> {t('bd_quote_another')}</button>
      <button type="button" onClick={() => go(1)} aria-label={t('bd_quote_next')}><ChevronRight size={18} /></button>
    </div>
  </div>
}
