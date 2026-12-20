// Unit tests for the notify-admin logic — run with:  node --test supabase/functions/notify-admin/lib.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { buildMail, esc, handleNotify, recipients, validateRequest, WINDOW_MINUTES } from './lib.js'

const ID = '0b0e2b2a-0000-4000-8000-000000000001'
const NOW = Date.parse('2026-12-14T12:00:00Z')
const ENV = { RESEND_API_KEY: 're_test', RECEIPT_EMAIL_FROM: 'Samiti <notice@example.org>', ADMIN_NOTIFY_EMAIL: 'admin@example.com, second@example.com' }
const POST = { id: ID, author_name: 'শ্রী পরীক্ষা ভক্ত', place: 'ধুম', kind: 'memory', message: 'সমিতির পুরনো দিনের স্মৃতি।', audio_url: null, status: 'pending' }
const PERSON = { id: ID, full_name: 'Test Shishya', guardian_name: 'Test Father', phone: '01700000000', email: 'shishya@example.com', address: 'Dhoom, Mirsharai', is_initiated: true, diksha_guru: 'Test Swami', diksha_year: 2015, message: null }

// A fake database row that can be claimed once, and a fake e-mail service
function fakes({ row = POST, env = ENV, emailOk = true, emailThrows = false } = {}) {
  const state = { notified: false, claims: [], releases: 0, mails: [] }
  return { state, deps: {
    env: name => env[name] || '',
    now: () => NOW,
    claim: async (table, id, since) => { state.claims.push({ table, id, since }); if (!row || state.notified) return null; state.notified = true; return row },
    release: async () => { state.releases++; state.notified = false },
    fetchFn: async (url, options) => {
      if (emailThrows) throw new Error('network down')
      state.mails.push({ url, ...JSON.parse(options.body), auth: options.headers.Authorization })
      return { ok: emailOk, status: emailOk ? 200 : 422, json: async () => ({}) }
    }
  } }
}

test('only the three visitor tables and a real id are accepted', () => {
  assert.equal(validateRequest({ table: 'blog_posts', id: ID }), '')
  assert.equal(validateRequest({ table: 'site_feedback', id: ID }), '')
  assert.equal(validateRequest({ table: 'disciple_registrations', id: ID }), '')
  assert.equal(validateRequest({ table: 'donations', id: ID }), 'Bad request')
  assert.equal(validateRequest({ table: 'blog_posts', id: '1 or 1=1' }), 'Bad request')
  assert.equal(validateRequest(null), 'Bad request')
})

test('recipients: comma separated, broken addresses dropped', () => {
  assert.deepEqual(recipients(' a@example.com ,b@example.org,,not-an-email'), ['a@example.com', 'b@example.org'])
  assert.deepEqual(recipients(''), [])
})

test('a new blog post sends one e-mail to every admin address', async () => {
  const { state, deps } = fakes()
  const result = await handleNotify({ table: 'blog_posts', id: ID }, deps)
  assert.deepEqual(result, { status: 200, body: { sent: true } })
  assert.equal(state.mails.length, 1)
  const mail = state.mails[0]
  assert.equal(mail.url, 'https://api.resend.com/emails')
  assert.equal(mail.auth, 'Bearer re_test')
  assert.deepEqual(mail.to, ['admin@example.com', 'second@example.com'])
  assert.match(mail.subject, /ব্লগে নতুন স্মৃতি: শ্রী পরীক্ষা ভক্ত/)
  assert.match(mail.text, /সমিতির পুরনো দিনের স্মৃতি।/)
})

test('only rows from the last 15 minutes are claimed', async () => {
  const { state, deps } = fakes()
  await handleNotify({ table: 'blog_posts', id: ID }, deps)
  assert.equal(state.claims[0].since, new Date(NOW - WINDOW_MINUTES * 60000).toISOString())
})

test('a second call for the same post sends nothing', async () => {
  const { state, deps } = fakes()
  await handleNotify({ table: 'blog_posts', id: ID }, deps)
  const again = await handleNotify({ table: 'blog_posts', id: ID }, deps)
  assert.deepEqual(again.body, { skipped: 'Nothing new to tell' })
  assert.equal(state.mails.length, 1)
})

test('an old, approved or unknown row sends nothing', async () => {
  const { state, deps } = fakes({ row: null })
  const result = await handleNotify({ table: 'blog_posts', id: ID }, deps)
  assert.equal(result.status, 200)
  assert.equal(state.mails.length, 0)
})

test('when e-mail is not set up, nothing is claimed or sent', async () => {
  for (const missing of ['RESEND_API_KEY', 'RECEIPT_EMAIL_FROM', 'ADMIN_NOTIFY_EMAIL']) {
    const { state, deps } = fakes({ env: { ...ENV, [missing]: '' } })
    const result = await handleNotify({ table: 'blog_posts', id: ID }, deps)
    assert.deepEqual(result.body, { skipped: 'E-mail is not set up' }, missing)
    assert.equal(state.claims.length, 0, missing)
  }
})

test('if the e-mail service fails, the row is released so it can be tried again', async () => {
  for (const opts of [{ emailOk: false }, { emailThrows: true }]) {
    const { state, deps } = fakes(opts)
    const result = await handleNotify({ table: 'blog_posts', id: ID }, deps)
    assert.equal(result.status, 502)
    assert.equal(state.releases, 1)
    assert.equal(state.notified, false)
  }
})

test('a bad request is refused before anything else happens', async () => {
  const { state, deps } = fakes()
  const result = await handleNotify({ table: 'admin_profiles', id: ID }, deps)
  assert.equal(result.status, 400)
  assert.equal(state.claims.length, 0)
})

test('registration e-mail lists the details and the initiation', () => {
  const mail = buildMail('disciple_registrations', PERSON)
  assert.equal(mail.subject, 'নতুন শিষ্য / সদস্য নিবন্ধন: Test Shishya')
  assert.match(mail.text, /ফোন: 01700000000/)
  assert.match(mail.text, /দীক্ষা: হ্যাঁ — Test Swami \(2015\)/)
  assert.doesNotMatch(mail.text, /বার্তা:/) // empty fields are left out
  assert.match(mail.text, /https:\/\/rbchy\.github\.io\/dhoom-vivekananda-samiti\/admin\/login/)
})

test('a voice post says so and links the recording', () => {
  const mail = buildMail('blog_posts', { ...POST, message: '', audio_url: 'https://x.supabase.co/storage/v1/object/public/voice-notes/blog/a.webm' })
  assert.match(mail.subject, /\(ভয়েস\)/)
  assert.match(mail.text, /\(শুধু ভয়েস\)/)
  assert.match(mail.html, /voice-notes\/blog\/a\.webm/)
})

test('visitor text cannot inject HTML into the admin e-mail', () => {
  const mail = buildMail('blog_posts', { ...POST, author_name: '<script>alert(1)</script>', message: '<img src=x onerror=alert(1)>' })
  assert.doesNotMatch(mail.html, /<script>|<img/)
  assert.match(mail.html, /&lt;script&gt;/)
  assert.equal(esc('"a" & <b>'), '&quot;a&quot; &amp; &lt;b&gt;')
})

test('SITE_URL changes the admin link', async () => {
  const { state, deps } = fakes({ env: { ...ENV, SITE_URL: 'https://example.org/samiti/' } })
  await handleNotify({ table: 'blog_posts', id: ID }, deps)
  assert.match(state.mails[0].text, /https:\/\/example\.org\/samiti\/admin\/login/)
})

test('website feedback: stars, page, device and comment in the e-mail, HTML escaped', () => {
  const mail = buildMail('site_feedback', { id: ID, rating: 4, page: '/prayers', device: 'iphone', browser: 'Safari', screen: '390x844', author_name: null, message: '<b>Text</b> too small', audio_url: null })
  assert.match(mail.subject, /মতামত 4\/5: \/prayers/)
  assert.match(mail.text, /★★★★☆ \(4\/5\)/)
  assert.match(mail.text, /iPhone · Safari · 390x844/)
  assert.ok(mail.html.includes('&lt;b&gt;Text&lt;/b&gt;'))
  assert.ok(!mail.html.includes('<b>Text</b>'))
})

test('website feedback with only a recording links to it', () => {
  const mail = buildMail('site_feedback', { id: ID, rating: null, page: '/', device: 'android', message: '', audio_url: 'https://x.supabase.co/storage/v1/object/public/voice-notes/feedback/a.webm' })
  assert.match(mail.subject, /\(ভয়েস\)/)
  assert.ok(mail.html.includes('voice-notes/feedback/a.webm'))
})
