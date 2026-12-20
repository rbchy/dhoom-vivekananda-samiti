import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, Clock, HeartHandshake, Images, Landmark, MapPinHouse, Music, PlayCircle, Repeat, Stethoscope } from 'lucide-react'
import { PRAYERS } from '../prayers'
import { HERO_SLIDES } from './HeroSlides'
import SocialLinks from './SocialLinks'
import '../new-home.css'

// Pieces of the trial home page at /new-home (the layout drawn in the design draft):
// today's times first, then this month's events, the sayings, media, and a connect/donate band.
// They take their data from the home page (App in main.jsx), so both pages always show the same facts.

const BASE = import.meta.env.BASE_URL

export function PreviewNote({ t }) {
  return <p className="nh-preview" role="note">
    <span>{t('nh_preview')}</span>
    <Link to="/">{t('nh_old')} →</Link>
  </p>
}

// Banner: whether the temple is open today and today's worship times
export function HeroToday({ t, today, formatTime, locale, pickTitle, ticker }) {
  const rows = today ? [...today.morning, ...today.evening] : []
  const known = Boolean(today)
  return <section className="nh-hero" id="home" style={{ backgroundImage: `url(${BASE}hero-banner-belur.webp)` }}>
    <div className="nh-hero-shade" aria-hidden="true" />
    {ticker}
    <div className="nh-wrap nh-hero-inner">
      {known && <p className={today.closed ? 'nh-status closed' : 'nh-status'}>{t(today.closed ? 'nh_closed_today' : 'nh_open_today')}</p>}
      <h1>{t('nh_hero_title')}</h1>
      <p className="nh-hero-sub"><Clock size={18} aria-hidden="true" /> {t('nh_hero_p')}</p>
      {rows.length > 0 ? <ul className="nh-times">{rows.slice(0, 4).map(row => <li key={row.id}>
        {pickTitle(row) && <span>{pickTitle(row)}</span>}
        <b>{formatTime(row.start_time, locale)}{row.end_time ? ` – ${formatTime(row.end_time, locale)}` : ''}</b>
      </li>)}</ul> : <p className="nh-times-none">{t(known && today.closed ? 'hours_closed' : 'hours_none')}</p>}
      <div className="nh-hero-actions">
        <a className="nh-btn gold" href="#events"><CalendarDays size={18} aria-hidden="true" /> {t('nh_btn_events')}</a>
        <a className="nh-btn outline" href="#contact"><MapPinHouse size={18} aria-hidden="true" /> {t('visit_btn')}</a>
        <a className="nh-btn outline" href="#worship">{t('nh_all_hours')}</a>
      </div>
    </div>
  </section>
}

const TILES = [
  { key: 'about', href: '#about', Icon: Landmark },
  { key: 'prayers', to: '/prayers', Icon: Music },
  { key: 'calendar', to: '/calendar', Icon: CalendarDays },
  { key: 'clinic', to: '/org/clinic', Icon: Stethoscope }
]

export function QuickTiles({ t }) {
  return <nav className="nh-tiles" aria-label={t('nh_tiles_label')}><ul className="nh-wrap">
    {TILES.map(({ key, href, to, Icon }) => {
      const inner = <><span className="nh-tile-icon"><Icon size={22} aria-hidden="true" /></span><span><b>{t(`nh_tile_${key}`)}</b><small>{t(`nh_tile_${key}_d`)}</small></span></>
      return <li key={key}>{to ? <Link to={to}>{inner}</Link> : <a href={href}>{inner}</a>}</li>
    })}
  </ul></nav>
}

// Upcoming events with a big date block; "This month" when they all fall within the next month
export function MonthEvents({ t, events, status, locale, pick, language, formatTime }) {
  const shown = events.slice(0, 6)
  const soon = new Date(); soon.setDate(soon.getDate() + 31)
  const thisMonth = shown.length > 0 && shown.every(e => e.event_date && new Date(`${String(e.event_date).slice(0, 10)}T00:00:00`) <= soon)
  const part = (value, options) => new Intl.DateTimeFormat(locale, options).format(new Date(`${String(value).slice(0, 10)}T00:00:00`))
  return <section className="nh-section nh-month" id="events">
    <div className="nh-wrap">
      <div className="nh-head">
        <div><span className="nh-eyebrow">{t('nh_month_eyebrow')}</span><h2>{t(thisMonth ? 'nh_month_title' : 'nh_next_title')}</h2></div>
        <Link className="nh-btn line" to="/calendar"><CalendarDays size={17} aria-hidden="true" /> {t('nh_full_calendar')} →</Link>
      </div>
      {status === 'loading' && <p className="nh-empty">{t('events_loading')}</p>}
      {status === 'unavailable' && <p className="nh-empty">{t('events_unavailable')}</p>}
      {status === 'ready' && shown.length === 0 && <p className="nh-empty">{t('events_none')}</p>}
      {shown.length > 0 && <div className="nh-grid3">{shown.map(event => {
        const title = pick(event, 'title', language)
        const time = event.puja_starts_at || event.opens_at
        return <article className="nh-event" id={`event-${event.id}`} key={event.id}>
          {event.event_date ? <time className="nh-date" dateTime={String(event.event_date).slice(0, 10)}>
            <b>{part(event.event_date, { day: 'numeric' })}</b><span>{part(event.event_date, { month: 'long' })}</span><small>{part(event.event_date, { weekday: 'long' })}</small>
          </time> : <span className="nh-date"><b>—</b><small>{t('date_tba')}</small></span>}
          <div>
            <h3>{title}</h3>
            {pick(event, 'subtitle', language) && <p>{pick(event, 'subtitle', language)}</p>}
            {(time || event.location) && <p className="nh-event-meta">{time && <>{t(event.puja_starts_at ? 'ev_puja' : 'ev_opens')} {formatTime(time, locale)}</>}{time && event.location && ' · '}{event.location}</p>}
          </div>
        </article>
      })}</div>}
    </div>
  </section>
}

// The first saying of Thakur, Ma and Swamiji side by side (translated into every language)
export function AmritaBani({ t }) {
  return <section className="nh-section nh-quotes" aria-labelledby="nh-quotes-title">
    <div className="nh-wrap">
      <h2 id="nh-quotes-title">{t('nh_quotes_title')}</h2>
      <div className="nh-grid3">{HERO_SLIDES.map(slide => <figure key={slide.id}>
        <img src={`${BASE}${slide.image.replace(/^\//, '')}`} alt="" loading="lazy" />
        <blockquote>{t(slide.q1)} {t(slide.q2)}</blockquote>
        <figcaption>{t(slide.by)}</figcaption>
      </figure>)}</div>
    </div>
  </section>
}

// Videos · songs and prayers · photos in one place
export function MediaTabs({ t, youtube, gallery, pick, language, onOpenPhoto }) {
  const [tab, setTab] = useState('video')
  const tabs = [['video', 'nh_tab_video', PlayCircle], ['prayers', 'nh_tab_prayers', BookOpen], ['photos', 'nh_tab_photos', Images]]
  return <section className="nh-section nh-media" id="media">
    <div className="nh-wrap">
      <h2>{t('nh_media_title')}</h2>
      <p className="nh-lead">{t('nh_media_p')}</p>
      <div className="nh-tabs" role="tablist" aria-label={t('nh_media_title')}>
        {tabs.map(([id, key, Icon]) => <button type="button" role="tab" id={`nh-tab-${id}`} aria-controls="nh-media-panel" aria-selected={tab === id} key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}><Icon size={18} aria-hidden="true" /> {t(key)}</button>)}
      </div>
      <div className="nh-panel" id="nh-media-panel" role="tabpanel" aria-labelledby={`nh-tab-${tab}`}>
        {tab === 'video' && <div className="nh-video">
          <PlayCircle size={40} aria-hidden="true" />
          <p>{t(youtube ? 'nh_video_p' : 'nh_video_none')}</p>
          {youtube && <a className="nh-btn maroon" href={youtube} target="_blank" rel="noopener noreferrer">{t('nh_video_btn')}</a>}
        </div>}
        {tab === 'prayers' && <><ul className="nh-grid3 nh-prayers">{PRAYERS.slice(0, 6).map(prayer => <li key={prayer.id}>
          <Link to={`/prayers#${prayer.id}`}><b lang="bn">{prayer.title}</b>{language !== 'bn' && prayer.titleEn && <small>{prayer.titleEn}</small>}<span>{prayer.audio ? `🎵 ${t('nh_listen')}` : t('nh_read')} →</span></Link>
        </li>)}</ul><Link className="nh-btn line nh-more" to="/prayers">{t('nh_prayers_btn')} →</Link></>}
        {tab === 'photos' && (gallery.length === 0 ? <img className="nh-photo-fallback" src={`${BASE}temple-photo.webp`} alt={t('welcome_img_alt')} /> : <><div className="nh-photos">{gallery.slice(0, 6).map(item => <button type="button" key={item.id} onClick={() => onOpenPhoto(item)} aria-label={pick(item, 'title', language) || t('gallery_title')}><img src={item.image_url} alt="" loading="lazy" /></button>)}</div>
          <a className="nh-btn line nh-more" href="#gallery">{t('nh_photos_all')} →</a></>)}
      </div>
    </div>
  </section>
}

// Stay in touch (WhatsApp and the follow buttons) beside the donate box
export function ConnectBand({ t, socialLinks, onDonate, onMonthly }) {
  const digits = String(socialLinks.whatsapp || '').replace(/\D/g, '')
  return <section className="nh-section nh-connect" id="donate">
    <div className="nh-wrap nh-grid2">
      <div className="nh-card green">
        <h2>{t('nh_wa_title')}</h2>
        <p>{t('nh_wa_p')}</p>
        {digits && <a className="nh-btn wa" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">{t('nh_wa_btn')}</a>}
        <SocialLinks links={socialLinks} t={t} showTitle={false} />
      </div>
      <div className="nh-card cream">
        <h2>{t('nh_donate_title')}</h2>
        <p>{t('nh_donate_p')}</p>
        <div className="nh-card-actions">
          <button type="button" className="nh-btn maroon" onClick={onDonate}><HeartHandshake size={18} aria-hidden="true" /> {t('donate_online_btn')}</button>
          <button type="button" className="nh-btn line" onClick={onMonthly}><Repeat size={18} aria-hidden="true" /> {t('donate_monthly_btn')}</button>
        </div>
        <p className="nh-small">{t('donate_office_note')}</p>
      </div>
    </div>
  </section>
}
