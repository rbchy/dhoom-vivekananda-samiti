// Privacy policy: the /privacy page in Bangla and English, linked from the foot of every page
import { test, expect, chooseLanguage } from './fixtures.js'
import AxeBuilder from '@axe-core/playwright'

test('the privacy policy says what is collected, who sees it, where it is kept and the visitor\'s rights', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Privacy Policy')
  for (const heading of ['What we collect, and why', 'Who can see your information', 'Where it is kept', 'Your rights']) {
    await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible()
  }
  await expect(page.locator('.privacy-main')).toContainText('No name, IP address or cookie is kept')
  await chooseLanguage(page, 'বাংলা')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('গোপনীয়তা নীতি')
  await expect(page.getByRole('heading', { level: 2, name: 'আপনার অধিকার' })).toBeVisible()
  await expect(page.locator('.cal-hero')).toContainText('২৭ ডিসেম্বর, ২০২৬')
})

test('every footer links to the privacy policy', async ({ page }) => {
  await page.goto('/')
  await page.locator('.footer-copy').getByRole('link', { name: 'Privacy Policy' }).click()
  await expect(page).toHaveURL(/\/privacy$/)
  await page.goto('/calendar')
  await expect(page.locator('.org-foot').getByRole('link', { name: 'Privacy Policy' })).toBeVisible()
})

test('the privacy page passes the accessibility checks (WCAG 2.2 AA)', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.locator('.privacy-main h2').first()).toBeVisible()
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(results.violations.map(v => `${v.id}: ${v.help}`)).toEqual([])
})
