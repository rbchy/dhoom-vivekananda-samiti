import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { describeDbError } from '../lib/dbErrors'
import { PRAYERS } from '../prayers'
import { HELP_OPTIONS } from './DiscipleRegistrationPage'
import '../admin-directory.css'

// Admin → Disciples & Blog:
//   1. registrations sent from the website's /disciple-registration page (private — never shown on the website)
//   2. comments and advice sent from /blog (shown on the website only after "Approve & show")
const notSetUp = 'These tables are not set up yet — run supabase/disciples-and-blog.sql once in Supabase → SQL Editor.'
const tableMissing = error => /relation|does not exist|schema cache/i.test(error?.message || '')
const HELP_LABEL = { puja: 'Daily worship', seva: 'Service work', festival: 'Festivals', clinic: 'Community clinic', study: 'Study circle' }
const TABS = [['pending', 'Waiting'], ['approved', 'Accepted'], ['rejected', 'Hidden'], ['all', 'All']]

export default function DisciplesBlogManagement() {
  const [people, setPeople] = useState([])
  const [posts, setPosts] = useState([])
  const [peopleFilter, setPeopleFilter] = useState('pending')
  const [postFilter, setPostFilter] = useState('pending')
  const [message, setMessage] = useState('')

  async function loadAll() {
    const [r, b] = await Promise.all([
      supabase.from('disciple_registrations').select('*').order('created_at', { ascending: false }),
      supabase.from('blog_posts').select('*').order('created_at', { ascending: false })
    ])
    if (tableMissing(r.error) || tableMissing(b.error)) { setMessage(notSetUp); return }
    if (r.error || b.error) { setMessage(describeDbError(r.error || b.error)); return }
    setPeople(r.data || []); setPosts(b.data || [])
  }
  useEffect(() => { loadAll() }, [])

  async function setStatus(table, row, status, label) {
    const { error } = await supabase.from(table).update({ status }).eq('id', row.id)
    setMessage(error ? describeDbError(error) : `${label} — ${status === 'approved' ? (table === 'blog_posts' ? 'now shown on the website' : 'accepted') : status === 'rejected' ? 'hidden' : 'moved back to waiting'}.`)
    if (!error) await loadAll()
  }
  async function remove(table, row, label) {
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return
    const { error } = await supabase.from(table).delete().eq('id', row.id)
    setMessage(error ? describeDbError(error) : `${label} deleted.`)
    if (!error) await loadAll()
  }
  function downloadCsv() {
    const cols = ['created_at', 'status', 'full_name', 'guardian_name', 'date_of_birth', 'phone', 'email', 'address', 'occupation', 'is_initiated', 'diksha_guru', 'diksha_year', 'help_with', 'message']
    const cell = v => `"${String(Array.isArray(v) ? v.join('; ') : v ?? '').replace(/"/g, '""')}"`
    const csv = [cols.join(','), ...people.map(p => cols.map(c => cell(p[c])).join(','))].join('\r\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    link.download = `disciple-registrations-${new Date().toISOString().slice(0, 10)}.csv`
    link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  const tabs = (rows, filter, setFilter) => <div className="filter-tabs" role="tablist">{TABS.map(([key, label]) => <button type="button" key={key} role="tab" aria-selected={filter === key} className={filter === key ? 'active' : ''} onClick={() => setFilter(key)}>{label} ({key === 'all' ? rows.length : rows.filter(r => r.status === key).length})</button>)}</div>
  const shownPeople = people.filter(p => peopleFilter === 'all' || p.status === peopleFilter)
  const shownPosts = posts.filter(p => postFilter === 'all' || p.status === postFilter)
  const prayerName = id => PRAYERS.find(p => p.id === id)?.title || 'The whole page'

  return <div>
    {message && <p className="event-message" role="status">{message}</p>}

    <h3>Disciple / member registrations ({people.filter(p => p.status === 'pending').length} waiting)</h3>
    <p className="field-hint">Sent from the website's registration page (/disciple-registration). These details are private: only admins see them here, never on the website. Accept a registration after the Samiti has spoken to the person.</p>
    {people.length > 0 && <p><button type="button" onClick={downloadCsv}>Download all as CSV (Excel)</button></p>}
    {tabs(people, peopleFilter, setPeopleFilter)}
    {shownPeople.length === 0 ? <p>No registrations here.</p> : shownPeople.map(p => <article key={p.id} className={`admin-memory status-${p.status}`}>
      <header><strong>{p.full_name}</strong>{p.guardian_name && <> · {p.guardian_name}</>} <small>— {new Date(p.created_at).toLocaleString()}</small></header>
      <p>📞 {p.phone}{p.email && <> · ✉️ {p.email}</>}</p>
      <p>🏠 {p.address}</p>
      {(p.date_of_birth || p.occupation) && <p>{p.date_of_birth && <>Born {p.date_of_birth}</>}{p.date_of_birth && p.occupation && ' · '}{p.occupation}</p>}
      <p>{p.is_initiated ? `🙏 Initiated${p.diksha_guru ? ` by ${p.diksha_guru}` : ''}${p.diksha_year ? ` (${p.diksha_year})` : ''}` : 'Not initiated'}</p>
      {p.help_with?.length > 0 && <p>Would like to help with: {p.help_with.filter(k => HELP_OPTIONS.includes(k)).map(k => HELP_LABEL[k]).join(', ')}</p>}
      {p.message && <blockquote>{p.message}</blockquote>}
      <div className="row-actions">
        {p.status !== 'approved' && <button type="button" onClick={() => setStatus('disciple_registrations', p, 'approved', p.full_name)}>Accept</button>}
        {p.status !== 'rejected' && <button type="button" onClick={() => setStatus('disciple_registrations', p, 'rejected', p.full_name)}>Hide</button>}
        {p.status !== 'pending' && <button type="button" onClick={() => setStatus('disciple_registrations', p, 'pending', p.full_name)}>Back to waiting</button>}
        <button type="button" onClick={() => remove('disciple_registrations', p, `the registration of ${p.full_name}`)}>Delete</button>
      </div>
    </article>)}

    <h3>Devotees' blog — comments and advice ({posts.filter(p => p.status === 'pending').length} waiting)</h3>
    <p className="field-hint">Sent from the website's blog page (/blog). Read each post first: it shows on the website only after "Approve &amp; show".</p>
    {tabs(posts, postFilter, setPostFilter)}
    {shownPosts.length === 0 ? <p>No posts here.</p> : shownPosts.map(post => <article key={post.id} className={`admin-memory status-${post.status}`}>
      <header><strong>{post.author_name}</strong>{post.place && <> · {post.place}</>} · {post.kind === 'advice' ? 'Advice' : 'Comment'} <small>— {new Date(post.created_at).toLocaleString()}</small></header>
      <p className="admin-memory-visit">About: {prayerName(post.prayer_id)}</p>
      <blockquote>{post.message}</blockquote>
      <div className="row-actions">
        {post.status !== 'approved' && <button type="button" onClick={() => setStatus('blog_posts', post, 'approved', `The post from ${post.author_name}`)}>Approve &amp; show</button>}
        {post.status !== 'rejected' && <button type="button" onClick={() => setStatus('blog_posts', post, 'rejected', `The post from ${post.author_name}`)}>Hide</button>}
        {post.status !== 'pending' && <button type="button" onClick={() => setStatus('blog_posts', post, 'pending', `The post from ${post.author_name}`)}>Back to waiting</button>}
        <button type="button" onClick={() => remove('blog_posts', post, `the post from ${post.author_name}`)}>Delete</button>
      </div>
    </article>)}
  </div>
}
