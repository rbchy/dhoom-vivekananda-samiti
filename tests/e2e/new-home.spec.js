// The trial home page at /new-home: same data as the home page, new arrangement (design draft).
// The classic home page at / stays as it is.
import { test, expect, chooseLanguage } from './fixtures.js'
import AxeBuilder from '@axe-core/playwright'

test('the new home page shows today’s times, this month’s events and the sayings', async ({ page }) => {
  await page.goto('/new-home')
  await expect(page.getByRole('note')).toContainText('trial of the new home page')
  const hero = page.locator('.nh-hero')
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('The Samiti’s doors are open to everyone')
  // 20 Nov 2026 is a Friday: the two daily aartis plus Friday's Kathamrita, earliest first
  await expect(hero.locator('.nh-status')).toHaveText('Temple open today')
  await expect(hero.locator('.nh-times li')).toHaveCount(3)
  await expect(hero.locator('.nh-times li').first()).toContainText('Morning aarti')
  await expect(hero.locator('.nh-times li').last()).toContainText('Kathamrita reading')
  // events: Gita Jayanti (1 Dec) and Kalpataru (1 Jan) are within the coming month; the draft is not shown
  const month = page.locator('#events')
  await expect(month.getByRole('heading', { level: 2 })).toHaveText('Coming up at the Samiti')
  await expect(month.locator('.nh-event')).toHaveCount(2)
  await expect(month.locator('.nh-event').first()).toContainText('Sri Sri Gita Jayanti')
  await expect(month.locator('.nh-event').first().locator('.nh-date b')).toHaveText('1')
  await expect(page.getByText('Unpublished draft event')).toHaveCount(0)
  // three sayings: Thakur, Ma, Swamiji
  await expect(page.locator('.nh-quotes figure')).toHaveCount(3)
  // the classic sections the main menu jumps to are still here
  for (const id of ['about', 'worship', 'organisations', 'gallery', 'donate', 'contact']) await expect(page.locator(`#${id}`)).toHaveCount(1)
  // the link back to the current home page
  await page.getByRole('link', { name: 'Open the current home page' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('.nh-hero')).toHaveCount(0)
})

test('the media tabs switch between videos, prayers and photos', async ({ page }) => {
  await page.goto('/new-home')
  const media = page.locator('#media')
  await expect(media.getByRole('tab', { name: 'Videos' })).toHaveAttribute('aria-selected', 'true')
  await expect(media.getByRole('tabpanel')).toContainText('Videos will be added soon')
  await media.getByRole('tab', { name: 'Songs and prayers' }).click()
  await expect(media.getByRole('tabpanel').getByRole('link').first()).toHaveAttribute('href', /\/prayers#/)
  await media.getByRole('tab', { name: 'Photos' }).click()
  await media.getByRole('tabpanel').getByRole('button').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('the new home page speaks Bangla and opens the donation form', async ({ page }) => {
  await page.goto('/new-home')
  await chooseLanguage(page, 'বাংলা')
  await expect(page.locator('.nh-hero h1')).toHaveText('সকলের জন্য সমিতির দুয়ার খোলা')
  await expect(page.locator('.nh-status')).toHaveText('আজ মন্দির খোলা')
  await expect(page.getByRole('heading', { name: 'অমৃত বাণী' })).toBeVisible()
  await page.locator('#donate .nh-btn.maroon').click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('the new home page is kept out of search engines and passes the accessibility check', async ({ page }) => {
  await page.goto('/new-home')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).include('main').analyze()
  expect(results.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([])
})

test('the new home page fits a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto('/new-home')
  await expect(page.locator('.nh-hero h1')).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
})
