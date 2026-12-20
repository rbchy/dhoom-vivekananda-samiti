// Website feedback: the "Feedback / মতামত দিন" tab on every public page, and Admin → Website feedback
import { test, expect, chooseLanguage } from './fixtures.js'
import AxeBuilder from '@axe-core/playwright'
import { deviceInfo } from '../../src/lib/device.js'

test('the feedback tab sends stars and a comment with the page and the device', async ({ page, db }) => {
  await page.goto('/prayers')
  await page.getByRole('button', { name: 'Feedback' }).click()
  const dialog = page.getByRole('dialog', { name: 'Your feedback on this website' })
  await expect(dialog).toBeVisible()
  // nothing chosen → a clear message, nothing sent
  await dialog.getByRole('button', { name: 'Send feedback' }).click()
  await expect(dialog.getByRole('alert')).toContainText('choose the stars')
  expect(db.writes.filter(w => w.table === 'site_feedback')).toHaveLength(0)
  // 4 stars + a comment
  await dialog.getByRole('radio', { name: 'Easy', exact: true }).check({ force: true })
  await expect(dialog.locator('.fb-star-word')).toHaveText('Easy')
  await dialog.getByLabel('Your comment (optional)').fill('The prayer text is clear, but the letters are small on my phone.')
  await dialog.getByRole('button', { name: 'Send feedback' }).click()
  await expect(dialog.getByRole('status')).toContainText('Thank you')
  const sent = db.writes.find(w => w.table === 'site_feedback').body
  expect(sent).toMatchObject({ rating: 4, page: '/prayers', status: 'pending', author_name: null, audio_url: null })
  expect(['iphone', 'ipad', 'android', 'mac', 'windows', 'linux', 'other']).toContain(sent.device)
  expect(sent.message).toContain('letters are small')
  await dialog.getByRole('button', { name: 'Close' }).last().click()
  await expect(dialog).toHaveCount(0)
})

test('stars alone are enough, and the form speaks Bangla', async ({ page, db }) => {
  await page.goto('/')
  await chooseLanguage(page, 'বাংলা')
  await page.getByRole('button', { name: 'মতামত দিন' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('radio', { name: 'খুব সহজ' }).check({ force: true })
  await dialog.getByRole('button', { name: 'মতামত পাঠান' }).click()
  await expect(dialog.getByRole('status')).toContainText('ধন্যবাদ')
  expect(db.writes.find(w => w.table === 'site_feedback').body).toMatchObject({ rating: 5, page: '/', language: 'bn', message: '' })
})

test('the feedback tab is not in the admin panel', async ({ page }) => {
  await page.goto('/admin/login')
  await expect(page.getByRole('button', { name: 'Feedback' })).toHaveCount(0)
})

test('admin sees the feedback with stars, page and device, and marks it dealt with', async ({ page, db }) => {
  db.tables.site_feedback = [
    { id: 'f0000000-0000-4000-8000-000000000001', rating: 2, message: 'Could not find the puja times.', page: '/', device: 'android', browser: 'Chrome', screen: '412x915', status: 'pending', created_at: '2026-12-19T10:00:00Z' },
    { id: 'f0000000-0000-4000-8000-000000000002', rating: 5, message: '', page: '/prayers', device: 'iphone', browser: 'Safari', status: 'pending', created_at: '2026-12-19T11:00:00Z' }
  ]
  await page.goto('/admin/login')
  await page.getByLabel('Email Address').fill('admin@example.com')
  await page.getByLabel('Password').fill('correct-horse')
  await page.getByRole('button', { name: /log ?in|sign in/i }).click()
  await expect(page).toHaveURL(/\/admin\/dashboard/)
  await page.getByRole('button', { name: /Website feedback/ }).first().click()
  await expect(page.locator('.fbm-summary')).toContainText('average 3.5 ★ from 2 ratings')
  const item = page.locator('article').filter({ hasText: 'Could not find the puja times.' })
  await expect(item).toContainText('Android')
  await item.getByRole('button', { name: '✓ Dealt with' }).click()
  const update = db.writes.find(w => w.table === 'site_feedback' && w.method === 'PATCH')
  expect(update.body).toEqual({ status: 'done' })
  expect(update.query.id).toBe('eq.f0000000-0000-4000-8000-000000000001')
})

test('device detection: phones, tablets and computers', () => {
  const ua = s => deviceInfo({ userAgent: s, maxTouchPoints: 0 }, { screen: { width: 390, height: 844 } })
  expect(ua('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1')).toEqual({ device: 'iphone', browser: 'Safari', screen: '390x844' })
  expect(ua('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36').device).toBe('android')
  expect(ua('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0').browser).toBe('Edge')
  expect(deviceInfo({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15', maxTouchPoints: 5 }, {}).device).toBe('ipad')
  expect(deviceInfo({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15', maxTouchPoints: 0 }, {}).device).toBe('mac')
})

test('the feedback form passes the accessibility checks (WCAG 2.2 AA)', async ({ page }) => {
  await page.goto('/help')
  await page.getByRole('button', { name: 'Feedback' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  const result = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(result.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([])
})
