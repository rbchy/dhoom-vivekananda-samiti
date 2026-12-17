// Visual regression: each main page is compared with its expected picture, so an accidental change of
// colour, size or layout (a section turning dark, a button jumping, a photo cut off) fails the build.
//
// The expected pictures are made by GitHub Actions: Actions → "Update visual baselines" → Run workflow.
// Until they exist, these tests are skipped. After an intended design change, run that workflow again.
// Moving parts (banner slideshow, scrolling ticker, photo slideshow) are hidden from the comparison.
import fs from 'node:fs'
import { test, expect } from './fixtures.js'

const PAGES = [
  ['home', '/'],
  ['prayers', '/prayers'],
  ['help', '/help'],
  ['blog', '/blog'],
  ['calendar', '/calendar'],
  ['registration', '/disciple-registration'],
  ['committee', '/committee'],
  ['clinic', '/org/clinic']
]

for (const [name, path] of PAGES) {
  test(`looks as expected: ${path}`, async ({ page }, testInfo) => {
    const file = `${name}.png`
    const updating = testInfo.config.updateSnapshots === 'all' || testInfo.config.updateSnapshots === 'changed'
    test.skip(!updating && !fs.existsSync(testInfo.snapshotPath(file, { kind: 'screenshot' })), 'no expected picture yet — run the "Update visual baselines" workflow')
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(500)
    await expect(page).toHaveScreenshot(file, {
      fullPage: true,
      mask: [page.locator('.hero-ticker, .hero-slides, .page-slideshow, .photo-slideshow, .welcome-bhajan, video, audio, iframe')]
    })
  })
}
