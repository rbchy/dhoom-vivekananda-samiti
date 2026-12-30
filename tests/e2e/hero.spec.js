// Banner slideshow: Thakur, Ma and Swamiji take turns; the caption follows in Bangla
import { statSync } from 'node:fs'
import { test, expect, chooseLanguage } from './fixtures.js'

test('the banner turns to Ma and Swamiji, and the dots choose a picture', async ({ page }) => {
  await page.goto('/')
  await page.clock.install({ time: new Date('2026-11-20T10:00:00+06:00') })
  await page.reload()
  const dots = page.locator('.hero-dots button')
  await expect(dots).toHaveCount(3)
  await expect(page.locator('.hero-slide.active')).toHaveCount(0)
  await page.clock.runFor(7500)
  await expect(page.locator('.hero-slide.active')).toHaveAttribute('style', /hero-banner-sarada/)
  await page.getByRole('button', { name: 'Swami Vivekananda' }).click()
  await expect(page.locator('.hero-slide.active')).toHaveAttribute('style', /hero-banner-vivekananda/)
  await page.getByRole('button', { name: 'Sri Ramakrishna' }).click()
  await expect(page.locator('.hero-slide.active')).toHaveCount(0)
})

test('in Bangla the caption under the banner follows the picture', async ({ page }) => {
  await page.goto('/')
  await chooseLanguage(page, 'বাংলা')
  await expect(page.locator('.hero-caption')).toContainText('যত মত')
  await page.getByRole('button', { name: 'শ্রীশ্রী মা সারদা দেবী' }).click()
  await expect(page.locator('.hero-caption')).toContainText('কেউ পর নয়, মা')
})

test('the sayings are translated: Hindi caption follows the picture', async ({ page }) => {
  await page.goto('/')
  await chooseLanguage(page, 'हिन्दी')
  await expect(page.locator('.hero-caption')).toContainText('जितने मत')
  await page.getByRole('button', { name: 'स्वामी विवेकानन्द' }).click()
  await expect(page.locator('.hero-caption')).toContainText('उठो, जागो')
  await page.getByRole('button', { name: 'श्री माँ सारदा देवी' }).click()
  await expect(page.locator('.hero-caption')).toContainText('कोई पराया नहीं है')
})

test('changing the language keeps the picture that is showing', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Swami Vivekananda' }).click()
  await chooseLanguage(page, 'বাংলা')
  await expect(page.locator('.hero-slide.active')).toHaveAttribute('style', /hero-banner-vivekananda/)
  await expect(page.locator('.hero-caption')).toContainText('ওঠো, জাগো')
})

test('each time a picture comes back it shows the next saying', async ({ page }) => {
  await page.goto('/')
  const quote = page.locator('.hero-quote')
  await expect(quote).toContainText('As many faiths')
  await page.getByRole('button', { name: 'Sri Sarada Devi' }).click()
  await expect(quote).toContainText('no one is a stranger')
  await page.getByRole('button', { name: 'Sri Ramakrishna' }).click()
  await expect(quote).toContainText('service to them as Shiva')
  await page.getByRole('button', { name: 'Sri Sarada Devi' }).click()
  await expect(quote).toContainText('do not find fault with others')
})

test('the Bangla caption follows the new saying, and the next visit carries on', async ({ page }) => {
  await page.goto('/')
  await chooseLanguage(page, 'বাংলা')
  await page.getByRole('button', { name: 'স্বামী বিবেকানন্দ' }).click()
  await page.getByRole('button', { name: 'শ্রীরামকৃষ্ণ' }).click()
  await page.getByRole('button', { name: 'স্বামী বিবেকানন্দ' }).click()
  await expect(page.locator('.hero-caption')).toContainText('যারা অপরের জন্য বাঁচে')
  await page.reload()
  await expect(page.locator('.hero-caption')).toContainText('ঈশ্বরলাভই')
})

test('each picture comes in with a different movement, and leaves the same way back to Thakur', async ({ page }) => {
  await page.goto('/')
  const dots = page.locator('.hero-dots button')
  await dots.nth(1).click()
  const first = await page.locator('.hero-slide.active').getAttribute('class')
  expect(first).toMatch(/fx-(wipe-right|slide-up|zoom|slide-down|circle|wipe-down)/)
  await dots.nth(2).click()
  const second = await page.locator('.hero-slide.active').getAttribute('class')
  expect(second).toMatch(/fx-/)
  expect(second.match(/fx-[a-z-]+/)[0]).not.toBe(first.match(/fx-[a-z-]+/)[0])
  // Ma stays underneath while Swamiji comes in over her
  await expect(page.locator('.hero-slide.under')).toHaveAttribute('style', /hero-banner-sarada/)
  await dots.nth(0).click()
  await expect(page.locator('.hero-slide.active')).toHaveCount(0)
  await expect(page.locator('.hero-slide.leaving')).toHaveAttribute('style', /hero-banner-vivekananda/)
})

test('the opening music stays paused until the visitor presses Play', async ({ page }) => {
  await page.goto('/')
  const player = page.locator('.welcome-bhajan')
  await expect(player).toContainText('Instrumental')
  await expect(player).toHaveClass(/paused/)
  // touching the page does not start it
  await page.locator('.hero-actions').click({ position: { x: 5, y: 5 } })
  await page.waitForTimeout(400)
  expect(await player.locator('audio').evaluate(a => a.paused)).toBe(true)
  await expect(player.getByRole('button', { name: /Play/ })).toBeVisible()
  // pressing Play starts it
  await player.getByRole('button').click()
  await expect(player).toHaveClass(/playing/)
  expect(await player.locator('audio').evaluate(a => a.paused)).toBe(false)
  await expect(player.locator('audio')).toHaveAttribute('src', /audio\/welcome-instrumental\.m4a$/)
  // the real file is in the site (the tests play one second of silence in its place)
  expect(statSync(new URL('../../public/audio/welcome-instrumental.m4a', import.meta.url)).size).toBeGreaterThan(1_000_000)
})

test('a song chosen by the admin plays instead of the instrumental', async ({ page }) => {
  await page.route('**/rest/v1/site_settings?*', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([
    { key: 'ticker_audio_url', value_en: 'https://example.org/bhajan.mp3', value_bn: null },
    { key: 'bhajan_autoplay', value_en: 'on', value_bn: null }]) }))
  await page.route('https://example.org/**', route => route.fulfill({ status: 404, body: '' }))
  await page.goto('/')
  await expect(page.locator('.welcome-bhajan audio')).toHaveAttribute('src', 'https://example.org/bhajan.mp3')
  await expect(page.locator('.welcome-bhajan')).toHaveCount(1)
})
