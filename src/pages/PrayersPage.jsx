import { useEffect } from 'react'
import { Music } from 'lucide-react'
import SubPageShell, { useSubPage, PageBanner } from '../components/SubPageShell'
import { PRAYERS } from '../prayers'
import '../calendar.css'
import '../visits.css'
import '../prayers.css'

// Public page: /prayers — "Prayer and Music" (প্রার্থনা ও সঙ্গীত), under Worship & Festivals.
// The prayers are in Bangla in every language; the English name is shown under the title for other languages.
export default function PrayersPage() {
  const page = useSubPage('pr_title')
  const { t, language } = page

  // Open /prayers#<id> at that prayer
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  return <SubPageShell page={page} className="prayers-page">
    <PageBanner src="images/ramakrishna-mandir.webp" alt={t('pr_title')} framed fill="#f6e3c4" />

    <section className="cal-hero">
      <span className="section-eyebrow">{t('nav_puja')}</span>
      <h1><Music size={34} /> {t('pr_title')}</h1>
      <p>{t('pr_p')}</p>
    </section>

    <main className="prayers-main">
      {PRAYERS.length > 1 && <nav className="prayers-index" aria-label={t('pr_title')}>
        {PRAYERS.map(prayer => <a key={prayer.id} href={`#${prayer.id}`} lang="bn">{prayer.title}</a>)}
      </nav>}
      {PRAYERS.map(prayer => <article className="prayer-card" id={prayer.id} key={prayer.id}>
        <h2 lang="bn">{prayer.title}</h2>
        {language !== 'bn' && prayer.titleEn && <p className="prayer-en">{prayer.titleEn}</p>}
        <div className="prayer-text" lang="bn">
          {prayer.text.split(/\n\s*\n/).map((stanza, i) => <p key={i}>
            {stanza.split('\n').map((line, j) => <span key={j}>{line}</span>)}
          </p>)}
        </div>
        {prayer.author && <p className="prayer-by">— <span lang="bn">{prayer.author}</span>{language !== 'bn' && prayer.authorEn && ` (${prayer.authorEn})`}</p>}
      </article>)}
    </main>
  </SubPageShell>
}
