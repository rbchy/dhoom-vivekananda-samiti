import { useEffect, useMemo, useState } from 'react'
import { History, Mail, Phone, Users } from 'lucide-react'
import { OFFICER_LABELS, PAST_COMMITTEES, PAST_COMMITTEES_HEADING } from '../past-committees'
import SubPageShell, { pickText, useSubPage, PageBanner } from '../components/SubPageShell'
import { localDigits } from '../components/StambhaPillar'
import { supabase } from '../lib/supabaseClient'
import { initials } from '../lib/smriti'
import { positionById } from '../lib/officials'
import '../visits.css'
import '../honours.css'

const rankOf = person => positionById(person.position)?.order ?? 200
const byRank = (a, b) => rankOf(a) - rankOf(b) || a.sort_order - b.sort_order || a.name_en.localeCompare(b.name_en)
const telHref = phone => `tel:${String(phone).replace(/[^\d+]/g, '')}`

// Public page: the Samiti's officials (/committee) — the current committee first, earlier ones below
export default function CommitteePage() {
  const page = useSubPage('cm_title')
  const { language, t, locale } = page
  const [people, setPeople] = useState(undefined)

  useEffect(() => {
    supabase.from('samiti_officials').select('*').eq('is_published', true).order('sort_order').order('name_en')
      .then(({ data }) => setPeople(data || []))
  }, [])

  const current = useMemo(() => (people || []).filter(p => p.is_current).sort(byRank), [people])
  // Same term written two ways ("2021– 2022", "2021 – 2022") counts once
  const termNow = [...new Set(current.map(p => (p.term || '').trim().replace(/\s*[-–—]\s*/g, ' – ')).filter(Boolean))].join(', ')
  const former = useMemo(() => {
    const map = new Map()
    for (const p of (people || []).filter(x => !x.is_current)) map.set(p.term || '—', [...(map.get(p.term || '—') || []), p])
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([term, list]) => [term, list.sort(byRank)])
  }, [people])

  const role = person => pickText(person, 'role', language) || (language === 'bn' ? positionById(person.position)?.bn : positionById(person.position)?.en) || ''
  const card = (person, big) => {
    const name = pickText(person, 'name', language)
    const about = pickText(person, 'about', language)
    return <li key={person.id} className={big ? 'cm-card cm-leader' : 'cm-card'}>
      <div className="dn-photo cm-photo">{person.photo_url ? <img src={person.photo_url} alt={name} loading="lazy" /> : <span aria-hidden="true">{initials(name)}</span>}</div>
      <p className="cm-role">{role(person)}</p>
      <h3>{name}</h3>
      {language !== 'bn' && person.name_bn && <p className="hv-name-bn" lang="bn">{person.name_bn}</p>}
      {about && <p className="cm-about">{about}</p>}
      {(person.phone || person.email) && <ul className="cm-contacts">
        {person.phone && <li><a href={telHref(person.phone)}><Phone size={14} /> {person.phone}</a></li>}
        {person.email && <li><a href={`mailto:${person.email}`}><Mail size={14} /> {person.email}</a></li>}
      </ul>}
    </li>
  }

  // Current committee in the same style as the earlier committees: office-bearers first, then numbered members
  const members = current.filter(p => p.position === 'member')
  const leadersAndOfficers = current.filter(p => p.position !== 'member')
  const officialDetails = person => {
    const name = pickText(person, 'name', language)
    const about = pickText(person, 'about', language)
    return <>
      <b className="pc-person">{person.photo_url && <img src={person.photo_url} alt="" loading="lazy" />}{name}</b>
      {language !== 'bn' && person.name_bn && <small lang="bn">{person.name_bn}</small>}
      {about && <small className="pc-about">{about}</small>}
      {(person.phone || person.email) && <div className="pc-contact">
        {person.phone && <a href={telHref(person.phone)}><Phone size={13} /> {person.phone}</a>}
        {person.email && <a href={`mailto:${person.email}`}><Mail size={13} /> {person.email}</a>}
      </div>}
    </>
  }

  return <SubPageShell page={page} className="cm-page">
    <PageBanner src="images/samiti-office-banner.webp" alt={t('brand_name')} position="center top" />
    <section className="hv-hero cm-hero">
      <div className="hv-hero-text">
        <span className="hv-kicker">{t('cm_kicker')}</span>
        <h1>{t('cm_title')}</h1>
        <p>{t('cm_intro')}</p>
      </div>
    </section>

    <main className="dn-main">
      {people === undefined && <p className="hv-empty">{t('hv_loading')}</p>}
      {people && current.length === 0 && former.length === 0 && <p className="hv-empty">{t('cm_empty')}</p>}
      {current.length > 0 && <section className="pc-section pc-now" aria-labelledby="cm-now">
        <article className="pc-card pc-current">
          <header id="cm-now">
            <span className="pc-badge"><Users size={17} /> {t('cm_current')}</span>
            {termNow && <p className="pc-note">{t('cm_term')} {localDigits(termNow, locale)}</p>}
          </header>
          {leadersAndOfficers.length > 0 && <dl className="pc-officers pc-officers-wide">
            {leadersAndOfficers.map(person => <div key={person.id}>
              <dt>{role(person)}</dt>
              <dd>{officialDetails(person)}</dd>
            </div>)}
          </dl>}
          {members.length > 0 && <>
            <h3 className="pc-members-title">{language === 'bn' ? OFFICER_LABELS.members.bn : 'Executive Members'}</h3>
            <ol className="pc-members pc-members-wide">
              {members.map((person, i) => <li key={person.id}><span>{localDigits(i + 1, locale)}</span><div>{officialDetails(person)}</div></li>)}
            </ol>
          </>}
        </article>
      </section>}
      {former.length > 0 && <section className="cm-former" aria-labelledby="cm-former">
        <h2 id="cm-former" className="cm-heading">{t('cm_former')}</h2>
        {former.map(([term, list], i) => <details key={term} open={current.length === 0 && i === 0}>
          <summary>{t('cm_term')} {localDigits(term, locale)} <small>({localDigits(list.length, locale)})</small></summary>
          <ul className="cm-grid">{list.map(p => card(p, false))}</ul>
        </details>)}
      </section>}
      {people !== undefined && <PastCommittees language={language} locale={locale} />}
    </main>
  </SubPageShell>
}

// The Samiti's earlier committees (1st, founded 1923, to 3rd), shown under the current committee
function PastCommittees({ language, locale }) {
  const pick = value => (language === 'bn' ? value.bn : value.en)
  return <section className="pc-section" aria-labelledby="pc-title">
    <div className="fd-head">
      <span className="fd-kicker"><History size={14} /> {pick(PAST_COMMITTEES_HEADING.kicker)}</span>
      <h2 id="pc-title">{pick(PAST_COMMITTEES_HEADING.title)}</h2>
      <p>{pick(PAST_COMMITTEES_HEADING.text)}</p>
    </div>
    <ol className="pc-list">
      {PAST_COMMITTEES.map(c => <li key={c.id} className={`pc-card pc-${c.id}`}>
        <header>
          <span className="pc-badge">{pick(c.label)}</span>
          {c.note && <p className="pc-note">{pick(c.note)}</p>}
        </header>
        <dl className="pc-officers">
          {c.officers.map(([post, person]) => <div key={post}>
            <dt>{pick(OFFICER_LABELS[post])}</dt>
            <dd>{pick(person)}{language !== 'bn' && <small lang="bn">{person.bn}</small>}</dd>
          </div>)}
        </dl>
        <h3 className="pc-members-title">{pick(OFFICER_LABELS.members)}</h3>
        <ol className="pc-members">
          {c.members.map((m, i) => <li key={m.en}><span>{localDigits(i + 1, locale)}</span> {pick(m)}</li>)}
        </ol>
      </li>)}
    </ol>
  </section>
}
