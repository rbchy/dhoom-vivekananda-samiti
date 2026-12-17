// Supabase Edge Function: e-mail the Samiti's admin when a visitor sends something from the website —
// a disciple / member registration, or a blog post (comment, advice or memory, written or spoken).
//
// Deploy (visitors are not logged in, so the function must not ask for a login token):
//   supabase functions deploy notify-admin --no-verify-jwt
// Secrets (RESEND_API_KEY and RECEIPT_EMAIL_FROM are the same ones the money receipts already use):
//   supabase secrets set ADMIN_NOTIFY_EMAIL="admin@example.com"      (several: separate with commas)
//   (optional) SITE_URL="https://rbchy.github.io/dhoom-vivekananda-samiti/"
//
// The website calls it right after saving: { table: 'disciple_registrations' | 'blog_posts', id }.
// It reads the row itself (so nobody can make it send made-up text), only for rows saved in the last
// 15 minutes that are still waiting and not yet notified, and marks them notified — one e-mail per row.
// The logic is in lib.js (tested by lib.test.mjs).
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { handleNotify } from './lib.js'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (request.method !== 'POST') return reply(405, { error: 'POST only' })
  const env = name => Deno.env.get(name) || ''
  let body
  try { body = await request.json() } catch { return reply(400, { error: 'Invalid JSON' }) }

  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
  const result = await handleNotify(body, {
    env,
    now: () => Date.now(),
    fetchFn: fetch,
    // Claim the row first, so two calls can never send two e-mails
    claim: async (table, id, since) => {
      const { data } = await db.from(table).update({ notified_at: new Date().toISOString() })
        .eq('id', id).eq('status', 'pending').is('notified_at', null).gte('created_at', since).select('*').maybeSingle()
      return data || null
    },
    release: async (table, id) => { await db.from(table).update({ notified_at: null }).eq('id', id) }
  })
  return reply(result.status, result.body)
})
