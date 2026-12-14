// Supabase Edge Function: e-mail the Samiti's admin when a visitor sends something from the website —
// a disciple / member registration, or a blog post (comment, advice or memory, written or spoken).
//
// Deploy (visitors are not logged in, so the function must not ask for a login token):
//   supabase functions deploy notify-admin --no-verify-jwt
// Secrets (RESEND_API_KEY and RECEIPT_EMAIL_FROM are the same ones the money receipts already use):
//   supabase secrets set ADMIN_NOTIFY_EMAIL="admin@example.com"
//   (optional) SITE_URL="https://rbchy.github.io/dhoom-vivekananda-samiti/"
//
// The website calls it right after saving: { table: 'disciple_registrations' | 'blog_posts', id }.
// It reads the row itself (so nobody can make it send made-up text), only for rows saved in the last
// 15 minutes that are still waiting and not yet notified, and marks them notified — one e-mail per row.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const KIND_BN = { comment: 'মন্তব্য', advice: 'পরামর্শ', memory: 'স্মৃতি' }

export function buildMail(table, row, siteUrl) {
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
  const kind = KIND_BN[row.kind] || 'লেখা'
  return {
    subject: `ব্লগে নতুন ${kind}${row.audio_url ? ' (ভয়েস)' : ''}: ${row.author_name}`,
    text: `${row.author_name}${row.place ? `, ${row.place}` : ''}\n\n${row.message || '(শুধু ভয়েস)'}${row.audio_url ? `\n\nভয়েস: ${row.audio_url}` : ''}\n\nঅনুমোদন না দিলে ওয়েবসাইটে দেখা যাবে না। অ্যাডমিন প্যানেল → Disciples & Blog: ${admin}`,
    html: `<h2>ব্লগে নতুন ${esc(kind)}</h2><p><b>${esc(row.author_name)}</b>${row.place ? `, ${esc(row.place)}` : ''}</p><blockquote style="white-space:pre-line">${esc(row.message || '(শুধু ভয়েস)')}</blockquote>${row.audio_url ? `<p>🎙️ <a href="${esc(row.audio_url)}">ভয়েস রেকর্ডিং শুনুন</a></p>` : ''}<p>অনুমোদন না দিলে ওয়েবসাইটে দেখা যাবে না। <a href="${esc(admin)}">অ্যাডমিন প্যানেল → Disciples &amp; Blog</a></p>`
  }
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (request.method !== 'POST') return reply(405, { error: 'POST only' })
  const env = name => Deno.env.get(name) || ''
  let body
  try { body = await request.json() } catch { return reply(400, { error: 'Invalid JSON' }) }
  const { table, id } = body || {}
  if (!['disciple_registrations', 'blog_posts'].includes(table) || !/^[0-9a-f-]{36}$/i.test(String(id || ''))) return reply(400, { error: 'Bad request' })
  if (!env('RESEND_API_KEY') || !env('RECEIPT_EMAIL_FROM') || !env('ADMIN_NOTIFY_EMAIL')) return reply(200, { skipped: 'E-mail is not set up' })

  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
  const since = new Date(Date.now() - 15 * 60 * 1000).toISOString()
  // Claim the row first, so two calls can never send two e-mails
  const { data: row } = await db.from(table).update({ notified_at: new Date().toISOString() })
    .eq('id', id).eq('status', 'pending').is('notified_at', null).gte('created_at', since).select('*').maybeSingle()
  if (!row) return reply(200, { skipped: 'Nothing new to tell' })

  const mail = buildMail(table, row, env('SITE_URL') || 'https://rbchy.github.io/dhoom-vivekananda-samiti/')
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env('RECEIPT_EMAIL_FROM'), to: env('ADMIN_NOTIFY_EMAIL').split(',').map(s => s.trim()).filter(Boolean), subject: mail.subject, html: mail.html, text: mail.text })
  })
  if (!res.ok) {
    await db.from(table).update({ notified_at: null }).eq('id', id) // let a later call try again
    return reply(502, { error: 'E-mail service failed' })
  }
  return reply(200, { sent: true })
})
