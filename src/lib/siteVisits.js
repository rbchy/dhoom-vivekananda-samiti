import { supabase } from './supabaseClient'

// Visitor count (supabase/site-visits.sql). Every page the website shows is counted once, with a
// random number kept in this browser so one person reading five pages is one visitor. Nothing
// personal is sent: only the page's path and that random number.
//
// Not counted: committee members (a browser that has ever signed in to Admin), test robots
// (navigator.webdriver: Playwright, the live-site check), search-engine bots, the local dev server.

const BROWSER_KEY = 'dvs-visitor-id'
const STAFF_KEY = 'dvs-not-counted'
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|whatsapp|telegram/i

const store = {
  get: key => { try { return localStorage.getItem(key) } catch { return null } },
  set: (key, value) => { try { localStorage.setItem(key, value) } catch { /* private mode: count anyway */ } }
}

// A browser that signs in to Admin is never counted again, even after signing out
supabase.auth.onAuthStateChange((event, session) => { if (session) store.set(STAFF_KEY, '1') })

function browserId() {
  let id = store.get(BROWSER_KEY)
  if (!/^[0-9a-f-]{36}$/i.test(id || '')) {
    id = crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16))
    store.set(BROWSER_KEY, id)
  }
  return id
}

export function shouldCount(path) {
  if (import.meta.env.DEV || import.meta.env.MODE === 'demo') return false
  if (navigator.webdriver || BOT.test(navigator.userAgent || '')) return false
  if (store.get(STAFF_KEY) === '1') return false
  return !path.startsWith('/admin')
}

let last = ''
export async function recordVisit(path) {
  if (path === last || !shouldCount(path)) return
  last = path
  try {
    const { data } = await supabase.auth.getSession()
    if (data?.session) { store.set(STAFF_KEY, '1'); return }
    await supabase.rpc('record_site_visit', { p_page: path, p_browser: browserId() })
  } catch { /* counting must never break the page */ }
}

// Total for the foot of every page, asked once per page load
let total
export function visitTotal() {
  total ||= supabase.rpc('site_visit_total').then(({ data, error }) => (error || !data ? null : data), () => null)
  return total
}
