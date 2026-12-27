import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Headphones, MessagesSquare, Music, UserPlus } from 'lucide-react'
import SubPageShell, { useSubPage, PageBanner } from '../components/SubPageShell'
import { LISTEN_ALL, PRAYERS } from '../prayers'
import '../calendar.css'
import '../visits.css'
import '../prayers.css'

// Public page: /prayers — "Prayer and Music" (প্রার্থনা ও সঙ্গীত), under Worship & Festivals.
// The prayers are in Bangla in every language; the English name is shown under the title for other languages.
// Each prayer ends with a link back to the top of the page and, where there is one, a link to hear it sung.
export default function PrayersPage() {
  const page = useSubPage('pr_title')
  const { t, language } = page

  // Open /prayers#<id> at that prayer
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  const toTop = event => {
    event.preventDefault()
    document.getElementById('prayers-top')?.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }

  return <SubPageShell page={page} className="prayers-page">
    <PageBanner src="images/ramakrishna-mandir.webp" alt={t('pr_title')} framed fill="#f6e3c4" />

    <section className="cal-hero" id="prayers-top">
      <span className="section-eyebrow">{t('nav_puja')}</span>
      <h1><Music size={34} /> {t('pr_title')}</h1>
      <p>{t('pr_p')}</p>
      <div className="prayers-actions">
        <Link className="prayers-btn" to="/disciple-registration"><UserPlus size={18} /> {t('pr_register')}</Link>
        <Link className="prayers-btn" to="/blog"><MessagesSquare size={18} /> {t('pr_blog')}</Link>
        <a className="prayers-btn light" href={LISTEN_ALL} target="_blank" rel="noopener noreferrer"><Headphones size={18} /> {t('pr_listen_all')}</a>
      </div>
    </section>

    <main className="prayers-main">
      {PRAYERS.length > 1 && <nav className="prayers-index" aria-label={t('pr_title')}>
        {PRAYERS.map(prayer => <a key={prayer.id} href={`#${prayer.id}`} lang="bn">{prayer.title}</a>)}
      </nav>}
      {PRAYERS.map(prayer => <article className="prayer-card" id={prayer.id} key={prayer.id}>
        <h2 lang="bn">{prayer.title}</h2>
        {language !== 'bn' && prayer.titleEn && <p className="prayer-en">{prayer.titleEn}</p>}
        {!prayer.text && <p className="prayer-text-soon">{t('pr_words_soon')}</p>}
        {prayer.text && <div className="prayer-text" lang="bn">
          {prayer.text.split(/\n\s*\n/).map((stanza, i) => <p key={i}>
            {stanza.split('\n').map((line, j) => <span key={j}>{line}</span>)}
          </p>)}
        </div>}
        {prayer.author && <p className="prayer-by">— <span lang="bn">{prayer.author}</span>{language !== 'bn' && prayer.authorEn && ` (${prayer.authorEn})`}</p>}
        {prayer.audio && <div className="prayer-audio"><span>🎵 {t('pr_our_recording')}</span><audio controls preload="none" src={`${import.meta.env.BASE_URL}${prayer.audio}`} /></div>}
        {prayer.meaning && <details className="prayer-meaning">
          <summary>{t('pr_meaning')}</summary>
          <div lang="bn">{prayer.meaning.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}</div>
        </details>}
        <div className="prayer-foot">
          {prayer.listen && <a className="prayer-listen" href={prayer.listen} target="_blank" rel="noopener noreferrer"><Headphones size={17} /> {t('pr_listen')} <small>{t('pr_listen_note')}</small></a>}
          <a className="prayer-back" href="#prayers-top" onClick={toTop}><ArrowUp size={17} /> {t('pr_back')}</a>
        </div>
      </article>)}
    </main>
  </SubPageShell>
}
