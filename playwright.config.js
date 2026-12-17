// End-to-end tests: npm run test:e2e
// Builds the real website against a fake Supabase address, serves it with `vite preview`
// and runs tests/e2e in Chromium on a desktop and a phone screen. No real database is used.
import { defineConfig, devices } from '@playwright/test'
import { SUPABASE_URL } from './tests/e2e/support/fakeSupabase.js'

const PORT = 4173
// Optional: a Chromium already on the machine (e.g. PW_CHROMIUM_PATH=/path/to/chrome)
const launchOptions = process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {}
// iPhone (Safari's engine, WebKit) and Firefox run in CI, or locally with PW_ALL_BROWSERS=1 after
// `npx playwright install webkit firefox`. They repeat the visitor journeys, not every check.
const crossBrowser = !!(process.env.CI || process.env.PW_ALL_BROWSERS)
const VISITOR_SPECS = /(home|menu|language|search|prayers|help-voice|calendar|forms|footer)\.spec\.js/

export default defineConfig({
  testDir: 'tests/e2e',
  // Visual tests (visual.spec.js): the expected pictures live in tests/e2e/__screenshots__/<platform>/<project>/.
  // They are made by GitHub Actions ("Update visual baselines"), because fonts draw slightly differently on each computer.
  expect: {
    toHaveScreenshot: {
      pathTemplate: '{testDir}/__screenshots__/{platform}/{projectName}/{arg}{ext}',
      maxDiffPixelRatio: 0.01, // up to 1% of the pixels may differ (anti-aliasing); a real change is far more
      animations: 'disabled',
      caret: 'hide'
    }
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }], ['github']] : [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'en-US',
    timezoneId: 'Asia/Dhaka',
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions } },
    { name: 'phone', use: { ...devices['Pixel 7'], launchOptions }, testMatch: /(home|search|menu|org-pages|visits-bhavadhara|donors-committee|hero|images|footer|a11y|visual)\.spec\.js/, grepInvert: /@desktop-only/ },
    ...(crossBrowser ? [
      { name: 'iphone', use: { ...devices['iPhone 14'] }, testMatch: VISITOR_SPECS, grepInvert: /@desktop-only|@chromium-only/ },
      { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: VISITOR_SPECS, grepInvert: /@chromium-only/ }
    ] : [])
  ],
  webServer: {
    command: `npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { VITE_SUPABASE_URL: SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY: 'e2e-publishable-key' }
  }
})
