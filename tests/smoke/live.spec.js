// Is the live website up and working? Read-only checks against the real site and database.
//   - every public page answers, with its own title (from src/seo-pages.js)
//   - the home page shows data from Supabase (worship times, events), without errors
//   - prayers, help and blog pages show their content; the admin login opens
//   - no JavaScript error and no failed request to Supabase on any page visited
import { test, expect } from '@playwright/test'
import { SEO_PAGES } from '../../src/seo-pages.js'

// Watch every page for script errors and for Supabase answering with an error
test.beforeEach(async ({ page }, testInfo) => {
  const problems = []
  page.on('pageerror', error => problems.push(`script error: ${error.message}`))
  page.on('response', response => {
    if (response.url().includes('.supabase.co') && response.status() >= 400) problems.push(`Supabase ${response.status()}: ${response.url().split('?')[0]}`)
  })
  testInfo.problems = problems
})
test.afterEach(async ({}, testInfo) => { // eslint-disable-line no-empty-pattern -- Playwright needs the object here
  expect(testInfo.problems, 'problems while the page was open').toEqual([])
})

const esc = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

test('every public page answers with its own title', async ({ request }) => {
  for (const { path, title } of SEO_PAGES) {
    const response = await request.get(path === '/' ? './' : `.${path}`)
    expect(response.status(), path).toBe(200)
    const html = await response.text()
    expect(html, `${path} title`).toContain(`<title>${esc(title.en)}`)
  }
})

test('robots.txt and sitemap.xml are published', async ({ request }) => {
  expect((await request.get('./robots.txt')).status()).toBe(200)
  const sitemap = await request.get('./sitemap.xml')
  expect(sitemap.status()).toBe(200)
  expect(await sitemap.text()).toContain('/prayers')
})

test('home page loads with live data from Supabase', async ({ page }) => {
  const supabase = page.waitForResponse(r => r.url().includes('.supabase.co/rest/v1/') && r.status() < 400, { timeout: 30_000 })
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await supabase // the database answered
  // no 'networkidle' here: the opening music and slideshow keep the network busy, so it never settles
  await expect(page.locator('#events')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('Events are temporarily unavailable')).toHaveCount(0)
  // the banner photo (a CSS background of .hero) is published and really is a picture
  const hero = page.locator('.hero').first()
  await expect(hero).toBeVisible()
  const url = await hero.evaluate(el => (getComputedStyle(el).backgroundImage.match(/url\("?([^")]+)"?\)/) || [])[1])
  expect(url, 'banner background image').toBeTruthy()
  const picture = await page.request.get(url)
  expect(picture.status(), url).toBe(200)
  expect(picture.headers()['content-type'], url).toMatch(/^image\//)
})

test('prayers, help and blog show their content', async ({ page }) => {
  await page.goto('./prayers')
  await expect(page.locator('.prayer-card').first()).toBeVisible()
  expect(await page.locator('.prayer-card').count()).toBeGreaterThanOrEqual(5)
  await page.goto('./help')
  await expect(page.locator('.help-card')).toHaveCount(12)
  await page.goto('./blog')
  await expect(page.locator('.bl-post, .bl-empty').first()).toBeVisible({ timeout: 20_000 })
  await expect(page.locator('.bl-form')).toBeVisible()
})

test('festival calendar and an institution page load', async ({ page }) => {
  await page.goto('./calendar')
  await expect(page.locator('.cal-grid')).toBeVisible()
  await page.goto('./org/clinic')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('admin login page opens', async ({ page }) => {
  await page.goto('./admin/login')
  await expect(page.locator('input[type="email"]')).toBeVisible()
  await expect(page.locator('input[type="password"]')).toBeVisible()
})
