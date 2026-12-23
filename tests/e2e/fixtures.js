// Shared set-up for every test:
//   - the fake Supabase is installed before the page loads (fixture `db`)
//   - the clock is frozen at TODAY so dates in the tests never drift
//   - any other internet request (maps, fonts, social widgets) is blocked, so the run is offline
//   - the home page's opening music is replaced by one second of silence
//   - an uncaught JavaScript error on the page fails the test
//   - the first-visit welcome note is marked as seen (except in tests named "first visit …")
import { test as base, expect } from '@playwright/test'
import { installFakeSupabase, SUPABASE_URL } from './support/fakeSupabase.js'
import { TODAY } from './support/data.js'

export const test = base.extend({
  db: [async ({ page }, use, testInfo) => {
    await page.route(url => !['localhost', '127.0.0.1'].includes(url.hostname) && !url.href.startsWith(SUPABASE_URL), route => route.abort())
    // the 3½-minute opening music would keep streaming and the page would never be "idle": tests get one second of silence
    await page.route('**/audio/welcome-instrumental.m4a', route => route.fulfill({ path: new URL('./support/silence.m4a', import.meta.url).pathname, contentType: 'audio/mp4' }))
    const db = await installFakeSupabase(page)
    await page.clock.setFixedTime(new Date(TODAY))
    // the first-visit welcome note is tested on its own (help-voice.spec.js); elsewhere it is already "seen"
    if (!testInfo.title.includes('first visit')) await page.addInitScript(() => { try { localStorage.setItem('dvs-help-seen', '1') } catch { /* no storage */ } })
    await use(db)
  }, { auto: true }],

  pageErrors: [async ({ page }, use) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await use(errors)
    expect(errors, 'uncaught errors on the page').toEqual([])
  }, { auto: true }]
})

export { expect }

// Open the language menu and choose a language by its own name (e.g. "বাংলা")
export async function chooseLanguage(page, nativeName) {
  await page.locator('.lang-button').first().click()
  await page.locator('.lang-option').filter({ hasText: nativeName }).first().click()
}
