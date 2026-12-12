import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import './photo-slideshow.css'
import { BHAVADHARA_QUOTES } from '../bhavadhara-quotes'

const SLIDE_MS = 7000 // each photo stays about 7 seconds (slow, calm "video")

// Slow photo film made from the published gallery photos:
// each photo gently zooms (Ken Burns effect) and fades into the next one.
// Sayings (bani) of Sri Ramakrishna, Holy Mother and Swamiji shown on the left and right of each photo:
// photo 1 gets sayings 1 and 2, photo 2 gets 3 and 4, and so on, round and round, so every saying is shown
function Bani({ quote, side, language, t }) {
  const text = quote[language] || quote.en
  return <blockquote className={`slide-bani slide-bani-${side} bani-${quote.by}`} lang={quote[language] ? language : 'en'}>
    <span className="bani-mark" aria-hidden="true">“</span>
    <p>{text}</p>
    <cite className="bani-by">— {t(`hero_name_${quote.by}`)}</cite>
  </blockquote>
}

export default function PhotoSlideshow({ photos, t, getTitle, getOrg, language = 'en' }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  // Each photo's own size (pixels), learnt when it loads: the frame takes the shape of the photo on screen,
  // so the whole photo shows, never stretched and never enlarged past its real size
  const [sizes, setSizes] = useState({})
  const remember = (id, img) => { if (img.naturalWidth && !sizes[id]) setSizes(old => ({ ...old, [id]: { w: img.naturalWidth, h: img.naturalHeight } })) }
  const reduceMotion = useRef(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const count = photos.length

  useEffect(() => { if (index >= count) setIndex(0) }, [count, index])

  useEffect(() => {
    if (!playing || hovered || count < 2) return
    const timer = setTimeout(() => setIndex(i => (i + 1) % count), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [index, playing, hovered, count])

  // Load the next photo early so the change is smooth
  useEffect(() => {
    if (count < 2) return
    const next = new Image()
    const photo = photos[(index + 1) % count]
    next.onload = () => remember(photo.id, next)
    next.src = photo.image_url
  }, [index, count, photos])

  if (!count) return null
  const size = sizes[photos[Math.min(index, count - 1)].id]
  const go = step => setIndex(i => (i + step + count) % count)

  return <section className="slideshow-section" id="slideshow" aria-label={t('slides_title')}>
    <span className="section-eyebrow">{t('slides_eyebrow')}</span>
    <h2>{t('slides_title')}</h2>
    <div className="slideshow" style={size ? { '--ratio': size.w / size.h, '--photo-w': `${size.w}px`, '--photo-h': `${size.h}px` } : undefined} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      {photos.map((photo, i) => {
        const visible = i === index
        // only the current, previous and next photos are kept on the page
        const near = visible || i === (index + 1) % count || i === (index - 1 + count) % count
        if (!near) return null
        return <figure key={photo.id} className={`slide${visible ? ' active' : ''}${i % 2 ? ' zoom-left' : ' zoom-right'}${reduceMotion.current ? ' still' : ''}`} aria-hidden={!visible}>
          <img src={photo.image_url} alt="" onLoad={event => remember(photo.id, event.currentTarget)}
            style={{ animationDuration: `${SLIDE_MS + 1500}ms`, ...(sizes[photo.id] ? { maxWidth: sizes[photo.id].w, maxHeight: sizes[photo.id].h } : {}) }} />
          <div className="slide-backdrop" style={{ backgroundImage: `url("${photo.image_url}")` }} />
          <Bani quote={BHAVADHARA_QUOTES[(2 * i) % BHAVADHARA_QUOTES.length]} side="left" language={language} t={t} />
          <Bani quote={BHAVADHARA_QUOTES[(2 * i + 1) % BHAVADHARA_QUOTES.length]} side="right" language={language} t={t} />
        </figure>
      })}
      {count > 1 && <>
        <button type="button" className="slide-nav prev" onClick={() => go(-1)} aria-label={t('slides_prev')}><ChevronLeft size={26} /></button>
        <button type="button" className="slide-nav next" onClick={() => go(1)} aria-label={t('slides_next')}><ChevronRight size={26} /></button>
        <button type="button" className="slide-play" onClick={() => setPlaying(p => !p)} aria-label={playing ? t('slides_pause') : t('slides_play')}>{playing ? <Pause size={18} /> : <Play size={18} />}</button>
        <div className="slide-progress"><span key={`${index}-${playing && !hovered}`} className={playing && !hovered ? 'run' : ''} style={{ animationDuration: `${SLIDE_MS}ms` }} /></div>
      </>}
    </div>
    {/* caption under the photo, so nothing covers the picture */}
    <div className="slide-caption" aria-live="polite">
        <strong>{getTitle(photos[index])}</strong>
        {getOrg(photos[index]) && <span>{getOrg(photos[index])}</span>}
      </div>
    {count > 1 && <div className="slide-dots" role="group" aria-label={t('slides_title')}>{photos.map((photo, i) => <button type="button" key={photo.id} className={i === index ? 'active' : ''} onClick={() => setIndex(i)} aria-label={`${i + 1} / ${count}`} aria-current={i === index} />)}</div>}
  </section>
}
