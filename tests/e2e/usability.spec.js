// Usability for every age: the Search button is easy to see and works from every page, nothing needs
// sideways scrolling on a very small phone (320px, also what 400% zoom looks like), the keyboard focus
// can always be seen, and moving pictures stay still for people who ask their phone for less motion.
import { test, expect, chooseLanguage } from './fixtures.js'

const PAGES = ['/', '/prayers', '/blog', '/help', '/calendar', '/disciple-registration', '/org/clinic', '/smriti-stambha']
const searchDialog = page => page.getByRole('dialog', { name: /Search|খুঁজুন/ })

test.describe('the Search button', () => {
  for (const path of PAGES) {
    test(`shows the word "Search" and is big enough to tap: ${path}`, async ({ page }) => {
      await page.goto(path)
      const button = page.locator('.search-button').first()
      await expect(button).toBeVisible()
      await expect(button).toHaveText('Search')
      const box = await button.boundingBox()
      expect(box.width).toBeGreaterThanOrEqual(24)
      expect(box.height).toBeGreaterThanOrEqual(24)
    })
  }

  test('on the home page it opens the search box at once', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Search' }).click()
    await expect(searchDialog(page).getByRole('searchbox')).toBeFocused()
  })

  test('on another page it leads to the home page with the search box open', async ({ page }) => {
    await page.goto('/prayers')
    await page.getByRole('link', { name: 'Search' }).click()
    await expect(searchDialog(page).getByRole('searchbox')).toBeFocused()
    await expect(page).toHaveURL(url => !url.search.includes('search')) // the address is tidied
    await searchDialog(page).getByRole('searchbox').fill('help')
    await expect(page.getByRole('option').first()).toBeVisible()
  })

  test('speaks Bangla when the site is in Bangla', async ({ page }) => {
    await page.goto('/')
    await chooseLanguage(page, 'বাংলা')
    await expect(page.locator('.search-button')).toHaveText('খুঁজুন')
    await page.locator('.search-button').click()
    await expect(searchDialog(page)).toBeVisible()
  })
})

test.describe('very small screens', () => {
  test.use({ viewport: { width: 320, height: 640 } })
  for (const path of PAGES) {
    test(`no sideways scrolling at 320px: ${path}`, async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))
      expect(scroll, `page is ${scroll - client}px wider than the screen`).toBeLessThanOrEqual(client + 1)
      // The magnifier and the word "Search" sit side by side, and all header buttons share one line
      const layout = await page.evaluate(() => {
        const btn = document.querySelector('.search-button')
        const c = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 }
        const bar = [...document.querySelectorAll('.lang-button,.help-button,.search-button,.org-back,.smriti-bar .smriti-back,.menu-toggle')].filter(e => e.offsetParent)
        return { iconVsWord: Math.abs(c(btn.querySelector('svg')) - c(btn.querySelector('span'))), spread: Math.max(...bar.map(c)) - Math.min(...bar.map(c)) }
      })
      expect(layout.iconVsWord, 'icon and word on one line').toBeLessThan(6)
      expect(layout.spread, 'header buttons on one line').toBeLessThan(8)
      // Language, Help and Search stay on screen and visible
      for (const sel of ['.help-button', '.search-button']) {
        const box = await page.locator(sel).first().boundingBox()
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(321)
      }
    })
  }
})

test('the keyboard focus is always visible (first 15 Tab stops on the home page)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones have no Tab key')
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab')
    const seen = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return { ok: true }
      const s = getComputedStyle(el)
      const ok = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none')
      return { ok, what: el.outerHTML.slice(0, 120) }
    })
    expect(seen.ok, `no visible focus on ${seen.what}`).toBe(true)
  }
})

test.describe('less motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('the home-page pictures do not change by themselves', async ({ page }) => {
    await page.goto('/')
    const active = page.locator('.hero-dots button[aria-pressed="true"]')
    const first = await active.getAttribute('aria-label')
    await page.clock.runFor(20000)
    await expect(active).toHaveAttribute('aria-label', first)
  })
})
