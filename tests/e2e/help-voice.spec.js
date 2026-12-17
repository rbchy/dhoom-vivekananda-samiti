// Help page (/help), the round record button on every page, and the blog's Abahan Sangeet
import { test, expect, chooseLanguage } from './fixtures.js'

test('help page: every section in English, and in Bangla after switching language', async ({ page }) => {
  await page.goto('/help')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Help')
  await expect(page.locator('.help-card')).toHaveCount(12)
  await expect(page.locator('#voice')).toContainText('Start recording')
  await expect(page.getByRole('button', { name: /Print/ })).toBeVisible()
  await chooseLanguage(page, 'বাংলা')
  await expect(page.locator('#voice h2')).toContainText('মুখে বলে স্মৃতি জানানো')
})

test('the record button opens the voice form on any page, and is not shown on the blog', async ({ page, db }) => {
  await page.goto('/calendar')
  await page.getByRole('button', { name: /Record your words/ }).click()
  const dialog = page.getByRole('dialog')
  // a browser that cannot record sound shows a note to type instead (Playwright's WebKit; a real iPhone records)
  await expect(dialog.getByRole('button', { name: 'Start recording' }).or(dialog.getByText('This browser cannot record sound'))).toBeVisible()
  await dialog.getByLabel(/Full name/).fill('Test Visitor')
  await dialog.getByLabel(/Your words/).fill('A test memory of the Samiti from long ago.')
  await dialog.getByRole('button', { name: 'Send' }).click()
  await expect(dialog.getByRole('status')).toContainText('Thank you')
  expect(db.writes.find(w => w.table === 'blog_posts').body).toMatchObject({ author_name: 'Test Visitor', kind: 'memory', status: 'pending' })
  await page.goto('/blog')
  await expect(page.locator('.bl-form')).toBeVisible()
  await expect(page.getByRole('button', { name: /Record your words/ })).toHaveCount(0)
})

test('blog plays the Abahan Sangeet when the admin has set its link', async ({ page }) => {
  await page.route('**/rest/v1/site_settings?*', route => route.request().url().includes('blog_abahan')
    ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([
        { key: 'blog_abahan_url', value_en: 'https://example.org/abahan.mp3', value_bn: null },
        { key: 'blog_abahan_title', value_en: 'Abahan of Sri Ramakrishna', value_bn: 'শ্রীরামকৃষ্ণ আবাহন' }]) })
    : route.fallback())
  await page.route('https://example.org/**', route => route.fulfill({ status: 404, body: '' }))
  await page.goto('/blog')
  const player = page.locator('.welcome-bhajan')
  await expect(player).toBeVisible()
  await expect(player).toContainText('Abahan Sangeet')
  await expect(player.locator('audio')).toHaveAttribute('src', 'https://example.org/abahan.mp3')
})

test('without a recording set, the blog plays the Samiti\'s own tanpura and temple bell', async ({ page }) => {
  await page.goto('/blog')
  const player = page.locator('.welcome-bhajan')
  await expect(player).toContainText('Tanpura and temple bell')
  await expect(player.locator('audio')).toHaveAttribute('src', /audio\/abahan-sangeet-tanpura\.mp3$/)
})

test('first visit: a welcome note points to the help page once, and not again', async ({ page }) => {
  await page.goto('/')
  const note = page.getByRole('dialog', { name: /First time here/ })
  await expect(note).toBeVisible()
  await expect(note).toContainText('Speak')
  await note.getByRole('link', { name: 'See the help' }).click()
  await expect(page).toHaveURL(/\/help$/)
  await page.goto('/')
  await page.waitForTimeout(2000)
  await expect(page.getByRole('dialog', { name: /First time here/ })).toHaveCount(0)
})

test('a Help button sits beside the language button on every page', async ({ page }) => {
  for (const path of ['/', '/calendar', '/prayers', '/org/clinic']) {
    await page.goto(path)
    const help = page.locator('.help-button').first()
    await expect(help, path).toBeVisible()
    await expect(help).toHaveAttribute('href', /\/help$/)
  }
  await page.locator('.help-button').first().click()
  await expect(page).toHaveURL(/\/help$/)
  await expect(page.locator('.help-button')).toHaveAttribute('aria-current', 'page')
})
