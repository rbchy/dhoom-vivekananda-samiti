// The picture above "Stand by the temple" shows the Samiti's temples, whole, with a phone version
import { test, expect } from './fixtures.js'

test('the donate section shows the picture of the Samiti’s temples, uncropped', async ({ page }) => {
  await page.goto('/')
  const img = page.locator('#donate .donate-photo img')
  await img.scrollIntoViewIfNeeded()
  await expect(img).toHaveAttribute('alt', /Ramakrishna Temple.*Basanti Durga.*Dakshin Kalika.*Gourishankar.*Shiv Temple/)
  await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth)).toBeGreaterThan(0)
  const src = await img.evaluate(el => el.currentSrc)
  const wide = (page.viewportSize()?.width ?? 1280) > 640
  expect(src).toContain(wide ? 'samiti-temples-wide.webp' : 'samiti-temples-tall.webp')
  // shown at the picture's own shape, so no temple or name is cut off
  const box = await img.boundingBox()
  expect(Math.abs(box.width / box.height - (wide ? 8 / 3 : 4 / 5))).toBeLessThan(0.05)
  await page.screenshot({ path: `test-results/donate-photo-${wide ? 'wide' : 'phone'}.png`, clip: { x: 0, y: box.y - 20 + await page.evaluate(() => window.scrollY), width: page.viewportSize().width, height: box.height + 220 }, fullPage: true })
})
