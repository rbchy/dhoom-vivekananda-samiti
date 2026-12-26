// "Prayer songs" button beside Help and Search: a player that goes through all the prayers from start to end
import { test, expect, chooseLanguage } from './fixtures.js'
import { PRAYERS } from '../../src/prayers.js'

test('the Prayer songs button is in the header of the home page and of other pages', async ({ page }) => {
  for (const path of ['/', '/org/shiv', '/calendar', '/prayers']) {
    await page.goto(path)
    await expect(page.getByRole('button', { name: 'Prayer songs' }).first()).toBeVisible()
  }
})

test('the player shows each prayer in turn, plays, moves on and lists every prayer', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Prayer songs' }).first().click()
  const dialog = page.getByRole('dialog', { name: /Prayer songs/ })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('h3')).toHaveText(PRAYERS[0].title)
  await expect(dialog.getByText(`1 / ${PRAYERS.length}`)).toBeVisible()
  await expect(dialog.locator('.pp-words')).toContainText(PRAYERS[0].text.split('\n')[0].trim())
  // no recording yet: the note says the tanpura plays
  if (!PRAYERS[0].audio) await expect(dialog.locator('.pp-note')).toBeVisible()
  await dialog.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(dialog.getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Next prayer' }).click()
  await expect(dialog.locator('h3')).toHaveText(PRAYERS[1].title)
  await dialog.getByRole('button', { name: 'Previous prayer' }).click()
  await expect(dialog.locator('h3')).toHaveText(PRAYERS[0].title)
  // the list of all prayers jumps straight to one
  await dialog.getByText('All prayers').click()
  await dialog.locator('.pp-list button').last().click()
  await expect(dialog.locator('h3')).toHaveText(PRAYERS[PRAYERS.length - 1].title)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('a prayer with no recording moves on to the next after its reading time', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'Prayer songs' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Play', exact: true }).click()
  const seconds = Math.max(40, PRAYERS[0].text.split('\n').filter(l => l.trim()).length * 6)
  for (let s = 0; s <= seconds; s += 5) await page.clock.runFor(5000)
  await expect(dialog.locator('h3')).toHaveText(PRAYERS[1].title)
})

test('the button and player speak Bangla, and on a phone the button fits as an icon', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/')
  await chooseLanguage(page, 'বাংলা')
  const button = page.getByRole('button', { name: 'প্রার্থনা সঙ্গীত' }).first()
  await expect(button).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
  await button.click()
  await expect(page.getByRole('dialog')).toContainText('এখন বাজছে')
})
