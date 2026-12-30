// Visitor count: every page shown is counted (not for robots or committee members), the total shows
// at the foot of every page, and Admin → Visitors shows the days and the most-read pages
import { test, expect, chooseLanguage } from './fixtures.js'

// Playwright is a test robot (navigator.webdriver), which the site never counts; these tests act as a person
const asPerson = page => page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }))
const recorded = db => db.calls.filter(c => c.name === 'record_site_visit')

test('a visitor is counted once per page, with a random browser number and nothing else', async ({ page, db }) => {
  await asPerson(page)
  await page.goto('/')
  await expect.poll(() => recorded(db).length).toBe(1)
  const first = recorded(db)[0].args
  expect(Object.keys(first).sort()).toEqual(['p_browser', 'p_page'])
  expect(first.p_page).toBe('/')
  expect(first.p_browser).toMatch(/^[0-9a-f-]{36}$/)
  await page.goto('/prayers')
  await expect.poll(() => recorded(db).length).toBe(2)
  expect(recorded(db)[1].args).toEqual({ p_page: '/prayers', p_browser: first.p_browser })
})

test('test robots are not counted', async ({ page, db }) => {
  await page.goto('/')
  await expect(page.locator('.site-footer')).toBeVisible()
  await page.waitForTimeout(500)
  expect(recorded(db)).toHaveLength(0)
})

test('a browser that signed in to Admin is not counted again, even after signing out', async ({ page, db }) => {
  await asPerson(page)
  await page.goto('/admin/login')
  await page.getByLabel('Email Address').fill('admin@example.com')
  await page.getByLabel('Password').fill('correct-horse')
  await page.getByRole('button', { name: /log ?in|sign in/i }).click()
  await expect(page).toHaveURL(/\/admin\/dashboard/)
  await page.evaluate(() => { for (const key of Object.keys(localStorage)) if (key.startsWith('sb-')) localStorage.removeItem(key) })
  await page.goto('/')
  await expect(page.locator('.site-footer')).toBeVisible()
  await page.waitForTimeout(500)
  expect(recorded(db)).toHaveLength(0)
})

test('the home page shows the total visitors under the banner, in Bangla digits in Bangla; other pages at their foot', async ({ page, db }) => {
  db.rpcAnswers.site_visit_total = { visitors: 12345, page_views: 40000, since: '2026-11-01' }
  await page.goto('/')
  const badge = page.locator('.hero-actions .visitor-badge')
  await expect(badge).toBeVisible()
  await expect(badge).toHaveText(/Total visitors\s*12,345/)
  await expect(page.locator('.site-footer .visitor-count')).toHaveCount(0)
  await chooseLanguage(page, 'বাংলা')
  await expect(badge).toHaveText(/মোট দর্শক\s*১২,৩৪৫/)
  await page.goto('/prayers')
  await expect(page.locator('.org-foot .visitor-count')).toContainText('১২,৩৪৫')
})

test('no line at the foot while the count is not set up', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.site-footer .footer-copy')).toBeVisible()
  await expect(page.locator('.visitor-count, .visitor-badge')).toHaveCount(0)
})

test('Admin → Visitors shows today, the week, the month, all time and the most-read pages', async ({ page, db }) => {
  db.tables.site_visit_days = [
    { day: '2026-11-20', visitors: 12, page_views: 40 },
    { day: '2026-11-19', visitors: 30, page_views: 95 },
    { day: '2026-10-30', visitors: 8, page_views: 20 }
  ]
  db.tables.site_visit_pages = [
    { day: '2026-11-20', page: '/', views: 25 }, { day: '2026-11-19', page: '/', views: 60 },
    { day: '2026-11-19', page: '/prayers', views: 30 }, { day: '2026-11-20', page: '/org/shiv-mandir', views: 15 }
  ]
  await page.goto('/admin/login')
  await page.getByLabel('Email Address').fill('admin@example.com')
  await page.getByLabel('Password').fill('correct-horse')
  await page.getByRole('button', { name: /log ?in|sign in/i }).click()
  await expect(page).toHaveURL(/\/admin\/dashboard/)
  await page.getByRole('button', { name: /Visitors/ }).first().click()
  const cards = page.locator('.visit-card')
  await expect(cards.nth(0)).toContainText('Today12visitors · 40 page views')
  await expect(cards.nth(1)).toContainText('42')
  await expect(cards.nth(2)).toContainText('42')
  await expect(cards.nth(3)).toContainText('50')
  await expect(page.getByText('Counting since 2026-10-30')).toBeVisible()
  const top = page.locator('.visit-table').nth(1).locator('tbody tr')
  await expect(top.first()).toContainText('Home page')
  await expect(top.first()).toContainText('85')
})
