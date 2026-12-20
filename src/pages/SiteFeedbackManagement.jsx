import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { describeDbError } from '../lib/dbErrors'
import '../admin-directory.css'

// Admin → Website feedback: what testers and visitors sent with the "মতামত দিন / Feedback" tab —
// stars, a comment (typed or spoken), the page and the kind of device. Private: never on the website.
// "Dealt with" moves an item out of the New list; the CSV opens in Excel for a summary.
const notSetUp = 'The feedback table is not set up yet — run supabase/site-feedback.sql once in Supabase → SQL Editor.'
const tableMissing = error => /relation|does not exist|schema cache/i.test(error?.message || '')
const DEVICE = { iphone: 'iPhone', ipad: 'iPad', android: 'Android', mac: 'Mac', windows: 'Windows', linux: 'Linux', other: 'Other' }
const TABS = [['pending', 'New'], ['done', 'Dealt with'], ['all', 'All']]
const COLS = ['created_at', 'status', 'rating', 'page', 'device', 'browser', 'screen', 'language', 'author_name', 'message', 'audio_url', 'admin_note']

export default function SiteFeedbackManagement() {
  const [rows, setRows] = useState([])
  const [filter, setFilter] = useState('pending')
  const [message, setMessage] = useState('')

  async function load() {
    const { data, error } = await supabase.from('site_feedback').select('*').order('created_at', { ascending: false })
    if (tableMissing(error)) { setMessage(notSetUp); return }
    if (error) { setMessage(describeDbError(error)); return }
    setRows(data || [])
  }
  useEffect(() => { load() }, [])

  async function setStatus(row, status) {
    const { error } = await supabase.from('site_feedback').update({ status }).eq('id', row.id)
    setMessage(error ? describeDbError(error) : status === 'done' ? 'Marked as dealt with.' : 'Moved back to New.')
    if (!error) await load()
  }
  async function saveNote(row, note) {
    const { error } = await supabase.from('site_feedback').update({ admin_note: note.trim() || null }).eq('id', row.id)
    setMessage(error ? describeDbError(error) : 'Note saved.')
    if (!error) await load()
  }
  async function remove(row) {
    if (!window.confirm(`Delete this feedback${row.audio_url ? ' and its voice recording' : ''}? This cannot be undone.`)) return
    const { error } = await supabase.from('site_feedback').delete().eq('id', row.id)
    if (!error && row.audio_url) {
      const path = decodeURIComponent(row.audio_url.split('/voice-notes/')[1] || '')
      if (path) await supabase.storage.from('voice-notes').remove([path])
    }
    setMessage(error ? describeDbError(error) : 'Feedback deleted.')
    if (!error) await load()
  }
  function downloadCsv() {
    const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`
    const csv = [COLS.join(','), ...rows.map(r => COLS.map(c => cell(r[c])).join(','))].join('\r\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
    link.download = `website-feedback-${new Date().toISOString().slice(0, 10)}.csv`
    link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  const rated = rows.filter(r => r.rating)
  const average = rated.length ? (rated.reduce((sum, r) => sum + r.rating, 0) / rated.length).toFixed(1) : null
  const byDevice = Object.entries(rows.reduce((acc, r) => ({ ...acc, [r.device]: (acc[r.device] || 0) + 1 }), {}))
  const shown = rows.filter(r => filter === 'all' || r.status === filter)

  return <div>
    {message && <p className="event-message" role="status">{message}</p>}
    <p className="field-hint">From the "মতামত দিন / Feedback" tab on every page of the website. Only admins see it. Mark an item "Dealt with" once you have acted on it.</p>
    {rows.length > 0 && <p className="fbm-summary">
      <strong>{rows.length}</strong> feedback · {average ? <>average <strong>{average} ★</strong> from {rated.length} ratings</> : 'no ratings yet'} · {byDevice.map(([d, n]) => `${DEVICE[d] || d} ${n}`).join(', ')}
      {' '}<button type="button" onClick={downloadCsv}>Download all as CSV (Excel)</button>
    </p>}
    <div className="filter-tabs" role="tablist">{TABS.map(([key, label]) => <button type="button" key={key} role="tab" aria-selected={filter === key} className={filter === key ? 'active' : ''} onClick={() => setFilter(key)}>{label} ({key === 'all' ? rows.length : rows.filter(r => r.status === key).length})</button>)}</div>
    {shown.length === 0 ? <p>No feedback here.</p> : shown.map(r => <article key={r.id} className={`admin-memory status-${r.status === 'done' ? 'approved' : 'pending'}`}>
      <header>{r.rating ? <strong aria-label={`${r.rating} of 5 stars`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</strong> : <strong>No stars</strong>}
        {' '}· page <code>{r.page}</code> · {DEVICE[r.device] || r.device}{r.browser && <> · {r.browser}</>}{r.screen && <> · {r.screen}</>}
        {r.author_name && <> · {r.author_name}</>} <small>— {new Date(r.created_at).toLocaleString()}</small></header>
      {r.audio_url && <p>🎙️ <audio controls preload="none" src={r.audio_url} style={{ verticalAlign: 'middle', maxWidth: '100%' }} /> <a href={r.audio_url} target="_blank" rel="noopener noreferrer" download>Download</a></p>}
      {r.message ? <blockquote>{r.message}</blockquote> : !r.audio_url && <p><em>(stars only)</em></p>}
      <label className="fbm-note">Note (what was done){' '}
        <input defaultValue={r.admin_note || ''} maxLength={500} onBlur={e => { if ((e.target.value || '') !== (r.admin_note || '')) saveNote(r, e.target.value) }} /></label>
      <div className="row-actions">
        {r.status === 'pending' ? <button type="button" onClick={() => setStatus(r, 'done')}>✓ Dealt with</button> : <button type="button" onClick={() => setStatus(r, 'pending')}>Back to New</button>}
        <button type="button" onClick={() => remove(r)}>Delete</button>
      </div>
    </article>)}
  </div>
}
