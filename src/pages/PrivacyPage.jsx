import { ShieldCheck } from 'lucide-react'
import SubPageShell, { useSubPage } from '../components/SubPageShell'
import { PRIVACY, PRIVACY_UPDATED } from '../privacy'
import '../calendar.css'
import '../prayers.css'

// Public page: /privacy — what the website collects, who sees it, where it is kept, and the visitor's rights
export default function PrivacyPage() {
  const page = useSubPage('privacy_title')
  const { t, language, locale } = page
  const sections = PRIVACY[language] || PRIVACY.en
  const updated = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${PRIVACY_UPDATED}T12:00:00`))
  return <SubPageShell page={page} className="privacy-page">
    <section className="cal-hero">
      <h1><ShieldCheck size={34} aria-hidden="true" /> {t('privacy_title')}</h1>
      <p>{t('privacy_updated')}: {updated}</p>
    </section>
    <main className="privacy-main">
      {sections.map(([heading, paragraphs], i) => <section key={heading} id={`privacy-${i + 1}`}>
        <h2>{heading}</h2>
        {paragraphs.map(p => <p key={p}>{p}</p>)}
      </section>)}
    </main>
  </SubPageShell>
}
