// The logic of the notify-admin Edge Function, kept free of Deno and Supabase so it can be tested
// with plain Node (lib.test.mjs). index.js only connects it to the database and the network.
//
// handleNotify(body, deps): e-mail the admin about ONE new visitor submission, at most once.
//   deps.env(name)                       → secret value ('' when not set)
//   deps.claim(table, id, sinceIso)      → the row, if it is still waiting, not yet notified and newer than sinceIso,
//                                          after marking it notified (so a second call finds nothing) — else null
//   deps.release(table, id)              → undo the mark, so a later call may try again
//   deps.fetchFn                         → fetch
//   deps.now()                           → current time in ms (tests freeze it)
// Returns { status, body } for the HTTP reply.

export const TABLES = ['disciple_registrations', 'blog_posts', 'site_feedback']
export const WINDOW_MINUTES = 15
const KIND_BN = { comment: 'মন্তব্য', advice: 'পরামর্শ', memory: 'স্মৃতি' }
const DEVICE_BN = { iphone: 'iPhone', ipad: 'iPad', android: 'Android', mac: 'Mac', windows: 'Windows', linux: 'Linux', other: 'অন্য' }
const DEFAULT_SITE = 'https://rbchy.github.io/dhoom-vivekananda-samiti/'

export const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

export function validateRequest(body) {
  const { table, id } = body || {}
  if (!TABLES.includes(table)) return 'Bad request'
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id || ''))) return 'Bad request'
  return ''
}

export function recipients(value) {
  return String(value || '').split(',').map(s => s.trim()).filter(s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s))
}

export function buildMail(table, row, siteUrl = DEFAULT_SITE) {
  const admin = `${siteUrl.replace(/\/$/, '')}/admin/login`
  if (table === 'disciple_registrations') {
    const lines = [['নাম', row.full_name], ['পিতা / স্বামী', row.guardian_name], ['ফোন', row.phone], ['ইমেইল', row.email], ['ঠিকানা', row.address],
      ['দীক্ষা', row.is_initiated ? `হ্যাঁ${row.diksha_guru ? ` — ${row.diksha_guru}` : ''}${row.diksha_year ? ` (${row.diksha_year})` : ''}` : 'না'], ['বার্তা', row.message]].filter(([, v]) => v)
    return {
      subject: `নতুন শিষ্য / সদস্য নিবন্ধন: ${row.full_name}`,
      text: `${lines.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nঅ্যাডমিন প্যানেল → Disciples & Blog: ${admin}`,
      html: `<h2>নতুন শিষ্য / সদস্য নিবন্ধন</h2><table>${lines.map(([k, v]) => `<tr><th align="left">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table><p><a href="${esc(admin)}">অ্যাডমিন প্যানেল → Disciples &amp; Blog</a></p>`
    }
  }
  if (table === 'site_feedback') {
    const stars = row.rating ? `${'★'.repeat(row.rating)}${'☆'.repeat(5 - row.rating)} (${row.rating}/5)` : ''
    const lines = [['তারা', stars], ['পাতা', row.page], ['যন্ত্র', [DEVICE_BN[row.device] || row.device, row.browser, row.screen].filter(Boolean).join(' · ')],
      ['নাম', row.author_name], ['মতামত', row.message]].filter(([, v]) => v)
    return {
      subject: `ওয়েবসাইট নিয়ে নতুন মতামত${row.rating ? ` ${row.rating}/5` : ''}${row.audio_url ? ' (ভয়েস)' : ''}: ${row.page}`,
      text: `${lines.map(([k, v]) => `${k}: ${v}`).join('\n')}${row.audio_url ? `\nভয়েস: ${row.audio_url}` : ''}\n\nএটা ওয়েবসাইটে দেখা যায় না। অ্যাডমিন প্যানেল → Website feedback: ${admin}`,
      html: `<h2>ওয়েবসাইট নিয়ে নতুন মতামত</h2><table>${lines.map(([k, v]) => `<tr><th align="left">${esc(k)}</th><td style="white-space:pre-line">${esc(v)}</td></tr>`).join('')}</table>${row.audio_url ? `<p>🎙️ <a href="${esc(row.audio_url)}">ভয়েস রেকর্ডিং শুনুন</a></p>` : ''}<p>এটা ওয়েবসাইটে দেখা যায় না। <a href="${esc(admin)}">অ্যাডমিন প্যানেল → Website feedback</a></p>`
    }
  }
  const kind = KIND_BN[row.kind] || 'লেখা'
  return {
    subject: `ব্লগে নতুন ${kind}${row.audio_url ? ' (ভয়েস)' : ''}: ${row.author_name}`,
    text: `${row.author_name}${row.place ? `, ${row.place}` : ''}\n\n${row.message || '(শুধু ভয়েস)'}${row.audio_url ? `\n\nভয়েস: ${row.audio_url}` : ''}\n\nঅনুমোদন না দিলে ওয়েবসাইটে দেখা যাবে না। অ্যাডমিন প্যানেল → Disciples & Blog: ${admin}`,
    html: `<h2>ব্লগে নতুন ${esc(kind)}</h2><p><b>${esc(row.author_name)}</b>${row.place ? `, ${esc(row.place)}` : ''}</p><blockquote style="white-space:pre-line">${esc(row.message || '(শুধু ভয়েস)')}</blockquote>${row.audio_url ? `<p>🎙️ <a href="${esc(row.audio_url)}">ভয়েস রেকর্ডিং শুনুন</a></p>` : ''}<p>অনুমোদন না দিলে ওয়েবসাইটে দেখা যাবে না। <a href="${esc(admin)}">অ্যাডমিন প্যানেল → Disciples &amp; Blog</a></p>`
  }
}

export async function handleNotify(body, deps) {
  const problem = validateRequest(body)
  if (problem) return { status: 400, body: { error: problem } }
  const to = recipients(deps.env('ADMIN_NOTIFY_EMAIL'))
  if (!deps.env('RESEND_API_KEY') || !deps.env('RECEIPT_EMAIL_FROM') || !to.length) return { status: 200, body: { skipped: 'E-mail is not set up' } }

  const since = new Date(deps.now() - WINDOW_MINUTES * 60 * 1000).toISOString()
  const row = await deps.claim(body.table, body.id, since)
  if (!row) return { status: 200, body: { skipped: 'Nothing new to tell' } }

  const mail = buildMail(body.table, row, deps.env('SITE_URL') || DEFAULT_SITE)
  let ok = false
  try {
    const res = await deps.fetchFn('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${deps.env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: deps.env('RECEIPT_EMAIL_FROM'), to, subject: mail.subject, html: mail.html, text: mail.text })
    })
    ok = res.ok
  } catch { ok = false }
  if (!ok) {
    await deps.release(body.table, body.id) // let a later call try again
    return { status: 502, body: { error: 'E-mail service failed' } }
  }
  return { status: 200, body: { sent: true } }
}
