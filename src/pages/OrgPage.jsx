import { useEffect, useState } from 'react'
import VisitorCount from '../components/VisitorCount'
import HelpButton from '../components/HelpButton'
import PrayerMusicButton from '../components/PrayerMusicButton'
import SearchButton from '../components/SearchButton'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, CalendarDays, Clock, DoorOpen, Flame, HeartHandshake, Images, Landmark, MapPin, Stethoscope } from 'lucide-react'
import LanguageSwitcher from '../components/LanguageSwitcher'
import Modal from '../components/Modal'
import { supabase } from '../lib/supabaseClient'
import { getInitialLanguage, getLanguage, saveLanguage, translate } from '../i18n'
import { ACTIVITIES, ORGANISATIONS, pageOf, pagePath } from '../i18n-org'
import '../org-page.css'
import '../smriti.css'
import { StambhaMonument } from '../components/StambhaPillar'
import BackToMenuButton from '../components/BackToMenuButton'

const ICONS = { temple: Landmark, clinic: Stethoscope, cremation: Flame, service: HeartHandshake }
const home = `${import.meta.env.BASE_URL}`

// Bangla text for Bangla, English text for every other language (falls back to the other one)
const pick = (item, field, language) => (language === 'bn' ? item?.[`${field}_bn`] || item?.[`${field}_en`] : item?.[`${field}_en`] || item?.[`${field}_bn`]) || ''

// Public page of one institution: /org/<id>
export default function OrgPage() {
  const { orgId } = useParams()
  // an institution (/org/…) or a service work with its own page (/service/…)
  const org = pageOf(orgId)
  const isService = org?.type === 'service'
  const [language, setLanguage] = useState(getInitialLanguage)
  const [content, setContent] = useState(undefined) // undefined = loading, null = no published page yet
  const [photos, setPhotos] = useState([])
  const [deities, setDeities] = useState([])
  const [lightbox, setLightbox] = useState(null)
  const t = key => translate(language, key)
  const current = getLanguage(language)
  const name = org ? (language === 'bn' ? org.name_bn : org.name_en) : ''

  useEffect(() => {
    if (!org) return
    setContent(undefined); setPhotos([]); setDeities([])
    window.scrollTo(0, 0)
    Promise.all([
      supabase.from('temple_content').select('*').eq('slug', `org-${org.id}`).eq('is_published', true).maybeSingle(),
      supabase.from('gallery').select('*').eq('is_published', true).eq('organisation', org.id).order('created_at', { ascending: false }),
      org.deities ? supabase.from('temple_highlights').select('*').eq('kind', 'deity').eq('is_active', true).order('sort_order') : Promise.resolve({ data: [] })
    ]).then(([page, gallery, highlights]) => {
      setContent(page.data || null)
      setPhotos(gallery.data || [])
      // the temple's own deities, in the order the words are listed (e.g. Shiva first, then Ma Ganga)
      const all = highlights.data || []
      const found = []
      ;(org.deities || []).forEach(word => all.forEach(d => { if (`${d.title_en} ${d.title_bn}`.toLowerCase().includes(word) && !found.includes(d)) found.push(d) }))
      setDeities(found)
    })
  }, [orgId])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = current.rtl ? 'rtl' : 'ltr'
    if (org) document.title = `${name} · ${t('brand_name')}`
    saveLanguage(language)
  }, [language, orgId])

  if (!org) return <Navigate to="/" replace />

  const Icon = ICONS[org.type] || Landmark
  // A fixed cover photo (org.cover, e.g. the clinic building) wins; otherwise the first gallery photo
  const cover = org.cover ? `${home}${org.cover}` : photos[0]?.image_url || `${home}temple-photo.webp`
  const logo = `${home}logos/${org.id}.svg`
  // Text: the published page from Admin, otherwise the short description we already have
  const title = pick(content, 'title', language) || name
  const shortText = pick(org, 'desc', language) || t(`act_${org.id}_d`)
  const body = pick(content, 'body', language) || shortText
  const mantra = language === 'bn' ? content?.mantra_bn || content?.mantra_en : content?.mantra_en || content?.mantra_bn
  const others = ORGANISATIONS.filter(o => o.id !== org.id)
  // service work that is not an institution itself (institutions are listed above it)
  const serviceLinks = ACTIVITIES.filter(a => !ORGANISATIONS.some(o => o.id === a.id))

  return <div className="org-page">
    <header className="org-bar org-bar--titled">
      <Link to="/" className="org-bar-brand" aria-label={t('brand_name')}><img src={`${home}emblem.svg`} alt="" width="48" height="48" /><span>{t('brand_name')}</span></Link>
      {/* The institution's own name, in the middle of the same line as the Samiti's name */}
      <p className="org-bar-title"><img className="org-bar-logo" src={logo} alt="" width="44" height="44" /><span>{title}</span></p>
      <div className="org-bar-actions">
        <LanguageSwitcher language={language} onChange={setLanguage} label={t('choose_language')} />
        <HelpButton t={t} />
        <PrayerMusicButton t={t} />
        <SearchButton t={t} />
        <Link to="/" state={{ restoreScroll: true }} className="org-back"><ArrowLeft size={17} aria-hidden="true" /> <span className="back-word">{t('smriti_back')}</span></Link>
      </div>
    </header>

    {/* coverFit 'full': the whole photo, uncropped — the cover in code, or else the newest gallery photo */}
    {/* 'screen': the same, but the photo fills the whole first screen, edge to edge */}
    {(org.coverFit === 'full' || org.coverFit === 'screen') && (org.cover || photos[0]) ? <section className={org.coverFit === 'screen' ? 'org-hero-full org-hero-screen' : 'org-hero-full'}>
      <figure>
        <img src={cover} alt={pick(org, 'cover_title', language) || title} />
        {/* optional caption for the cover photo (cover_title_en/bn, cover_caption_en/bn) */}
        {(org.cover_title_en || org.cover_caption_en) && <figcaption>
          {pick(org, 'cover_title', language) && <strong>{pick(org, 'cover_title', language)}</strong>}
          {pick(org, 'cover_caption', language) && <span>{pick(org, 'cover_caption', language)}</span>}
        </figcaption>}
      </figure>
      <h1 className="sr-only">{title}</h1>
    </section> :
    <section className={org.cover && org.coverFit === 'contain' ? 'org-hero org-hero-contain' : org.cover && org.coverFit === 'tall' ? 'org-hero org-hero-tall' : 'org-hero'} style={org.cover && org.coverFit === 'contain'
      ? { '--cover': `url("${cover}")`, '--cover-position': org.coverPosition || 'center' }
      : { backgroundImage: `linear-gradient(180deg,rgba(30,8,6,.15),rgba(30,8,6,.82)),url("${cover}")`, ...(org.cover && org.coverPosition ? { backgroundPosition: org.coverPosition } : {}) }}>
      {/* The name and logo are in the top bar; the photo stays clear */}
      <h1 className="sr-only">{title}</h1>
    </section>}

    <nav className="org-switch" aria-label={t('nav_institutions')}>
      {ORGANISATIONS.map(o => <Link key={o.id} to={`/org/${o.id}`} className={o.id === org.id ? 'active' : ''} aria-current={o.id === org.id ? 'page' : undefined}>{language === 'bn' ? o.name_bn : o.name_en}</Link>)}
    </nav>

    {/* Memorial pillar of the temple: the same board as in the cover photo, large enough to read */}
    {org.memorial && <section className="org-memorial" id="smriti-stambha" aria-label={pick(org.memorial, 'title', language)}>
      <StambhaMonument title={pick(org.memorial, 'title', language)} dedication={pick(org.memorial, 'heading', language)} locale={language === 'bn' ? 'bn-BD' : 'en'}
        people={org.memorial.people.map(p => ({ id: p.id, name: pick(p, 'name', language), role: pick(p, 'kin', language) }))}>
        <div className="org-plaques">{org.memorial.plaques.map(p => <button key={p.image} type="button" aria-label={pick(p, 'title', language)}
          onClick={() => setLightbox({ image_url: `${home}${p.image}`, title_en: p.title_en, title_bn: p.title_bn })}>
          <img src={`${home}${p.image}`} alt={pick(p, 'title', language)} width={p.width} height={p.height} loading="lazy" />
        </button>)}</div>
      </StambhaMonument>
    </section>}

    <main className="org-main">
      <article className="org-article">
        <span className="section-eyebrow">{isService ? t('org_type_service') : t('nav_institutions')}</span>
        <h2>{name}</h2>
        {content === undefined ? <p className="org-loading">…</p> : body.split(/\n\s*\n/).map((para, i) => <p key={i}>{para.trim()}</p>)}

        {deities.length > 0 && <section className="org-deities" aria-label={t('org_deities')}>
          <h3>🙏 {t('org_deities')}</h3>
          <div className="org-deity-grid">{deities.map(d => {
            const pranam = language === 'bn' ? d.pranam_bn || d.pranam_en : d.pranam_en || d.pranam_bn
            return <article key={d.id} className="org-deity">
              {d.image_url && <button type="button" className="org-deity-img" onClick={() => setLightbox({ image_url: d.image_url, title_en: d.title_en, title_bn: d.title_bn })}><img src={d.image_url} alt={pick(d, 'title', language)} loading="lazy" /></button>}
              <h4>{pick(d, 'title', language)}</h4>
              {pick(d, 'subtitle', language) && <p className="org-deity-time">{pick(d, 'subtitle', language)}</p>}
              {pranam && <blockquote lang={language === 'bn' || !d.pranam_en ? 'bn' : 'sa-Latn'}>{pranam.split('\n').map((line, i) => <span key={i}>{line}</span>)}</blockquote>}
            </article>
          })}</div>
        </section>}

        {mantra && <figure className="org-mantra">
          <figcaption>🙏 {t('pranam_label')}</figcaption>
          <blockquote lang={language === 'bn' || !content?.mantra_en ? 'bn' : 'sa-Latn'}>{mantra.split('\n').map((line, i) => <span key={i}>{line}</span>)}</blockquote>
        </figure>}

        {org.gate && <section className="org-gate" aria-label={t('org_gate')}>
          <h3><DoorOpen size={20} /> {t('org_gate')}</h3>
          <button type="button" onClick={() => setLightbox({ image_url: `${home}${org.gate}`, title_en: `${org.name_en} — gate`, title_bn: `${org.name_bn} — প্রবেশদ্বার` })} aria-label={`${t('org_gate')}: ${name}`}>
            <img src={`${home}${org.gate}`} alt={`${t('org_gate')}: ${name}`} loading="lazy" />
          </button>
        </section>}

        {org.registration && <section className="org-registration" aria-label={t('reg_title')}>
          <h3><BadgeCheck size={20} /> {t('reg_title')}</h3>
          <p className="org-reg-cert">{t('reg_cert')}</p>
          <dl className="org-reg-facts">
            <div><dt>{t('reg_no')}</dt><dd>{language === 'bn' ? org.registration.number_bn : org.registration.number_en}</dd></div>
            <div><dt>{t('reg_date')}</dt><dd>{new Intl.DateTimeFormat(current.locale || (language === 'bn' ? 'bn-BD' : 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${org.registration.date}T00:00:00`))}</dd></div>
          </dl>
          <button type="button" className="org-reg-image" onClick={() => setLightbox({ image_url: `${home}${org.registration.image}`, title_en: 'Enlistment Certificate', title_bn: 'তালিকাভুক্তির সনদ' })} aria-label={t('reg_view')}>
            <img src={`${home}${org.registration.image}`} alt={t('reg_cert')} loading="lazy" width="1600" height="1180" />
          </button>
          <small>{t('reg_view')}</small>
        </section>}

        {photos.length > 0 && <section className="org-photos" aria-label={t('gallery_title')}>
          <h3><Images size={20} /> {isService ? t('org_photos_title') : t('gallery_title')} <small>({photos.length})</small></h3>
          <div className="org-photo-grid">{photos.map(photo => { const caption = pick(photo, 'title', language); return <figure key={photo.id}>
            <button type="button" onClick={() => setLightbox(photo)} aria-label={caption || t('gallery_title')}><img src={photo.image_url} alt={caption || name} loading="lazy" /></button>
            {caption && <figcaption>{caption}</figcaption>}
          </figure> })}</div>
        </section>}
      </article>

      <aside className="org-side">
        <div className="org-card-box">
          <h3>{t('visit_title')}</h3>
          <a className="org-side-link" href={`${home}#worship`}><Clock size={18} /> {t('hours_title')}</a>
          <a className="org-side-link" href={`${home}#events`}><CalendarDays size={18} /> {t('events_title')}</a>
          <Link className="org-side-link" to="/calendar"><CalendarDays size={18} /> {t('cal_title')}</Link>
          <a className="org-side-link" href={`${home}#contact`}><MapPin size={18} /> {t('visit_btn')}</a>
          <a className="org-side-link donate" href={`${home}#donate`}><HeartHandshake size={18} /> {t('donate_title')}</a>
        </div>
        <div className="org-card-box">
          <h3>{t('menu_all_orgs')}</h3>
          <ul className="org-others">{others.map(o => <li key={o.id}><Link to={`/org/${o.id}`}><img className="org-others-logo" src={`${home}logos/${o.id}.svg`} alt="" width="30" height="30" loading="lazy" /> {language === 'bn' ? o.name_bn : o.name_en}</Link></li>)}</ul>
          {serviceLinks.length > 0 && <>
            <h3 className="org-sub-h">{t('nav_service')}</h3>
            <ul className="org-others">{serviceLinks.filter(a => a.id !== org.id).map(a => <li key={a.id}>{pageOf(a.id) ? <Link to={pagePath(a.id)}><img className="org-others-logo" src={`${home}logos/${a.id}.svg`} alt="" width="30" height="30" loading="lazy" /> {pick(pageOf(a.id), 'name', language)}</Link> : <a href={`${home}#act-${a.id}`}><HeartHandshake size={17} /> {t(`act_${a.id}_t`)}</a>}</li>)}</ul>
          </>}
        </div>
      </aside>
    </main>

    <BackToMenuButton label={t('back_to_menu')} />
    <footer className="org-foot">© {new Date().getFullYear()} RbcTcsWorld <span>·</span> {t('rights')} <span>·</span> <Link to="/privacy">{t('privacy_title')}</Link> <VisitorCount t={t} /></footer>

    {lightbox && <Modal title={pick(lightbox, 'title', language) || name} closeLabel={t('close')} onClose={() => setLightbox(null)}>
      <figure className="lightbox"><img src={lightbox.image_url} alt={pick(lightbox, 'title', language) || name} />{pick(lightbox, 'description', language) && <figcaption><span>{pick(lightbox, 'description', language)}</span></figcaption>}</figure>
    </Modal>}
  </div>
}
