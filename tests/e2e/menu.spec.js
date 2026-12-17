// Main menu: dropdowns on a desktop, accordion on a phone; Smriti Stambha page
import { test, expect } from './fixtures.js'

const INSTITUTIONS = ['Sree Sree Dokkhin Kalika Mandir', 'Sree Sree Basanti Durga Mandir', 'Dhoom Vivekananda Samiti Community Clinic',
  'Sree Sree Shiv Mandir', 'Sree Sree Ramakrishna Mandir', 'Sree Sree GouriShankar Funeral Temple']

test('the Institutions menu lists all six and opens one', async ({ page, isMobile }) => {
  await page.goto('/')
  if (isMobile) await page.getByRole('button', { name: 'Toggle navigation' }).click()
  await page.getByRole('button', { name: 'Institutions' }).first().click()
  // inside the open menu (the banner also has a moving strip with the same names)
  const menu = page.locator('#menu-orgs')
  for (const name of INSTITUTIONS) await expect(menu.getByRole('link', { name, exact: true })).toBeVisible()
  await menu.getByRole('link', { name: 'Sree Sree Basanti Durga Mandir', exact: true }).click()
  await expect(page).toHaveURL(/\/org\/durga$|#org-durga$/)
})

test('Smriti Stambha lists the published founders in their order', async ({ page }) => {
  await page.goto('/smriti-stambha')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Smriti Stambha')
  // the names come from the database a moment after the heading: wait for them
  await expect(page.getByText('Sri Gopal Chandra Nath').first()).toBeVisible()
  const body = await page.locator('body').innerText()
  expect(body.indexOf('Sri Haripada Chowdhury')).toBeLessThan(body.indexOf('Sri Gopal Chandra Nath'))
  await expect(page.getByText('Hidden Draft Name')).toHaveCount(0)
})

test('the About menu leads to Holy Visits and the Bhavadhara directory', async ({ page, isMobile }) => {
  await page.goto('/')
  if (isMobile) await page.getByRole('button', { name: 'Toggle navigation' }).click()
  await page.getByRole('button', { name: 'About' }).first().click()
  await expect(page.getByRole('link', { name: 'Bhavadhara Worldwide', exact: true }).first()).toBeVisible()
  await page.getByRole('link', { name: 'Holy Visits', exact: true }).first().click()
  await expect(page).toHaveURL(/\/visits$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Holy Visits')
})

// The header must fit on small phones too, or the menu button is pushed off the screen
for (const width of [320, 360, 390]) {
  test(`menu button is on screen and opens the menu on a ${width}px phone`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 })
    await page.goto('/')
    const toggle = page.locator('.menu-toggle')
    const box = await toggle.boundingBox()
    expect(box.x + box.width).toBeLessThanOrEqual(width)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await toggle.click()
    await expect(page.locator('nav.nav-open')).toBeVisible()
  })
}

test('a menu opened by the mouse stays open when its button is then clicked', async ({ page, browserName }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop' && testInfo.project.name !== 'firefox', 'needs a mouse (hover)')
  await page.goto('/')
  const button = page.getByRole('button', { name: 'Institutions' }).first()
  await button.hover()
  await expect(page.locator('#menu-orgs')).toBeVisible()
  await button.click()
  await expect(page.locator('#menu-orgs'), `${browserName}: the click must not close a menu the mouse just opened`).toBeVisible()
  await page.waitForTimeout(800)
  await button.click() // a later click closes it as before
  await expect(page.locator('#menu-orgs')).toBeHidden()
})
