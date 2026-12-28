import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { describeDbError } from '../lib/dbErrors'
import '../admin-directory.css'

// Admin → Visitors: how many people opened the website (supabase/site-visits.sql).
// A visitor = one browser on one day; page views = every page shown. Committee members who sign
// in, test robots and search engines are not counted. Days are Bangladesh time.
const notSetUp = 'The visitor count is not set up yet — run supabase/site-visits.sql once in Supabase → SQL Editor. Counting starts from that day.'
const tableMissing = error => /relation|does not exist|schema cache/i.test(error?.message || '')
const PAGE_NAMES = { '/': 'Home page', '/prayers': 'Prayer songs', '/calendar': 'Festival calendar', '/committee': 'Committee', '/donors': 'Donors', '/smriti-stambha': 'Smriti Stambha', '/visits': 'Holy Visits', '/bhavadhara': 'Bhavadhara', '/blog': 'Blog', '/help': 'Help', '/disciple-registration': 'Disciple registration' }

const dhakaToday = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10)
const addDays = (iso, n) => new Date(Date.parse(iso) + n * 86400e3).toISOString().slice(0, 10)
const sum = (rows, key) => rows.reduce((s, r) => s + (r[key] || 0), 0)
const fmt = n => new Intl.NumberFormat('en-IN').format(n)

export default function SiteVisitsManagement() {
  const [days, setDays] = useState(null)
  const [pages, setPages] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('site_visit_days').select('day, visitors, page_views').order('day', { ascending: false })
      if (tableMissing(error)) { setMessage(notSetUp); setDays([]); return }
      if (error) { setMessage(describeDbError(error)); setDays([]); return }
      setDays(data || [])
      const since = addDays(dhakaToday(), -29)
      const p = await supabase.from('site_visit_pages').select('page, views').gte('day', since)
      if (!p.error) {
        const totals = Object.entries((p.data || []).reduce((acc, r) => ({ ...acc, [r.page]: (acc[r.page] || 0) + r.views }), {}))
        setPages(totals.sort((a, b) => b[1] - a[1]).slice(0, 15))
      }
    })()
  }, [])

  if (days === null) return <p>Loading…</p>
  const today = dhakaToday()
  const inRange = from => days.filter(d => d.day >= from)
  const cards = [
    ['Today', days.filter(d => d.day === today)],
    ['Last 7 days', inRange(addDays(today, -6))],
    ['This month', inRange(today.slice(0, 8) + '01')],
    ['All time', days]
  ]
  const recent = days.slice(0, 30)
  const peak = Math.max(1, ...recent.map(d => d.visitors))

  return <div className="site-visits">
    {message && <p className="event-message" role="status">{message}</p>}
    <p className="field-hint">A visitor is one phone or computer on one day; page views count every page opened. Committee members who have signed in, test robots and search engines are not counted. No names or addresses are kept. The total also shows at the foot of every page as "মোট দর্শক / Total visitors".{days.length > 0 && <> Counting since {days[days.length - 1].day}.</>}</p>
    <div className="visit-cards">{cards.map(([label, rows]) => <div key={label} className="visit-card">
      <span>{label}</span><strong>{fmt(sum(rows, 'visitors'))}</strong><small>visitors · {fmt(sum(rows, 'page_views'))} page views</small>
    </div>)}</div>
    {recent.length > 0 && <>
      <h4>Last 30 days</h4>
      <table className="visit-table"><thead><tr><th>Day</th><th>Visitors</th><th>Page views</th><th aria-hidden="true"></th></tr></thead>
        <tbody>{recent.map(d => <tr key={d.day}><td>{d.day}</td><td>{fmt(d.visitors)}</td><td>{fmt(d.page_views)}</td>
          <td aria-hidden="true"><span className="visit-bar" style={{ width: `${Math.round(d.visitors / peak * 100)}%` }} /></td></tr>)}</tbody></table>
    </>}
    {pages.length > 0 && <>
      <h4>Most-read pages (last 30 days)</h4>
      <table className="visit-table"><thead><tr><th>Page</th><th>Views</th></tr></thead>
        <tbody>{pages.map(([page, views]) => <tr key={page}><td>{PAGE_NAMES[page] || page} <code>{page}</code></td><td>{fmt(views)}</td></tr>)}</tbody></table>
    </>}
  </div>
}
