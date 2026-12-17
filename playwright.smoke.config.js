// Smoke tests of the LIVE website (tests/smoke): run after every deploy and every morning
// by .github/workflows/smoke.yml. They use the real site and the real Supabase, read only,
// and never send a form. Run by hand with:  npm run test:smoke
import { defineConfig, devices } from '@playwright/test'

export const SITE = process.env.SMOKE_URL || 'https://rbchy.github.io/dhoom-vivekananda-samiti/'
const launchOptions = process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {}

export default defineConfig({
  testDir: 'tests/smoke',
  timeout: 60_000,
  retries: 2, // the internet can hiccup; a real outage fails all three tries
  workers: 2,
  reporter: process.env.CI ? [['list'], ['github']] : [['list']],
  use: { baseURL: SITE, locale: 'en-US', trace: 'retain-on-failure', screenshot: 'only-on-failure', serviceWorkers: 'block' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions } },
    { name: 'phone', use: { ...devices['Pixel 7'], launchOptions } }
  ]
})
