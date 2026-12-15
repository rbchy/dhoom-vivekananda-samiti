import { useEffect } from 'react'
import { LifeBuoy, Printer } from 'lucide-react'
import SubPageShell, { useSubPage, PageBanner } from '../components/SubPageShell'
import { HELP_LANGS, HELP_SECTIONS } from '../help'
import '../calendar.css'
import '../visits.css'
import '../prayers.css'

// Public page: /help — how to use the whole website, in English, Bangla and Hindi (other languages: English).
// "Print / save as PDF" turns it into a help file to keep or share.
export default function HelpPage() {
  const page = useSubPage('help_title')
  const { t, language } = page
  const lang = HELP_LANGS.includes(language) ? language : 'en'

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  return <SubPageShell page={page} className="help-page">
    <PageBanner src="images/ramakrishna-mandir.webp" alt={t('brand_name')} framed fill="#f6e3c4" />
    <section className="cal-hero" id="help-top">
      <h1><LifeBuoy size={34} /> {t('help_title')}</h1>
      <p>{t('help_intro')}</p>
      <div className="prayers-actions help-no-print">
        <button type="button" className="prayers-btn" onClick={() => window.print()}><Printer size={18} /> {t('help_print')}</button>
      </div>
      {!HELP_LANGS.includes(language) && <p className="help-note">{t('help_lang_note')}</p>}
    </section>
    <main className="help-main" lang={lang}>
      <nav className="prayers-index help-no-print" aria-label={t('help_contents')}>
        {HELP_SECTIONS.map(s => <a key={s.id} href={`#${s.id}`}>{s.icon} {s.title[lang]}</a>)}
      </nav>
      {HELP_SECTIONS.map(s => <section key={s.id} id={s.id} className="help-card">
        <h2><span aria-hidden="true">{s.icon}</span> {s.title[lang]}</h2>
        <ol>{s.steps[lang].map((step, i) => <li key={i}>{step}</li>)}</ol>
        <a className="prayer-back help-no-print" href="#help-top">↑ {t('help_contents')}</a>
      </section>)}
    </main>
  </SubPageShell>
}
