// Help page (/help), the round record button on every page, and no music on the blog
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

test('the blog plays no music when it opens', async ({ page }) => {
  await page.goto('/blog')
  await expect(page.locator('.bl-form')).toBeVisible()
  await expect(page.locator('.welcome-bhajan')).toHaveCount(0)
  await expect(page.locator('audio[src*="abahan"]')).toHaveCount(0)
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
