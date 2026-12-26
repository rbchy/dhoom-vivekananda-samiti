// A page for each institution at /org/<id>
import { test, expect } from './fixtures.js'

const ORGS = {
  'dakshin-kalika': 'Sree Sree Dokkhin Kalika Mandir',
  durga: 'Sree Sree Basanti Durga Mandir',
  clinic: 'Dhoom Vivekananda Samiti Community Clinic',
  shiv: 'Sree Sree Shiv Mandir',
  ramakrishna: 'Sree Sree Ramakrishna Mandir',
  gourishankar: 'Sree Sree GouriShankar Funeral Temple'
}

for (const [id, name] of Object.entries(ORGS)) {
  test(`/org/${id} shows ${name} and marks it in the institution menu`, async ({ page }) => {
    await page.goto(`/org/${id}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
    await expect(page).toHaveTitle(`${name} · Dhoom Vivekananda Samiti`)
    const current = page.getByRole('navigation', { name: 'Institutions' }).locator('[aria-current="page"]')
    await expect(current).toHaveText(name)
  })
}

test('published page: full text in paragraphs, pranam mantra and only its own photos', async ({ page }) => {
  await page.goto('/org/ramakrishna')
  const article = page.locator('.org-article')
  await expect(article.locator('> p')).toHaveText(['Daily worship of Sri Ramakrishna.', 'Kathamrita is read every Friday evening.'])
  await expect(page.locator('.org-mantra')).toContainText('Om sthāpakāya cha dharmasya')
  const photos = page.locator('.org-photos img')
  await expect(photos).toHaveCount(2)
  await expect(page.locator('.org-photos')).not.toContainText('Ganga Devi')
})

test('an unpublished draft never reaches the public page', async ({ page }) => {
  await page.goto('/org/shiv')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sree Sree Shiv Mandir')
  await expect(page.getByText('DRAFT TEXT THAT MUST NOT SHOW')).toHaveCount(0)
})

test('Bangla page uses the Bangla text and mantra', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('temple-language', 'bn'))
  await page.goto('/org/ramakrishna')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('শ্রীশ্রী রামকৃষ্ণ মন্দির')
  await expect(page.locator('.org-mantra')).toContainText('ওঁ স্থাপকায় চ ধর্মস্য')
})

test('unknown institution goes back to the home page', async ({ page }) => {
  await page.goto('/org/no-such-temple')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to Dhoom Vivekananda Samiti')
})

test('moving between institutions with the menu', async ({ page }) => {
  await page.goto('/org/ramakrishna')
  await page.getByRole('navigation', { name: 'Institutions' }).getByRole('link', { name: ORGS.clinic }).click()
  await expect(page).toHaveURL(/\/org\/clinic$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGS.clinic)
})

test('Dakshin Kalika Mandir: the memorial pillar lists the 14 Nat Mandir donors and opens the marble plaque', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('temple-language', 'bn'))
  await page.goto('/org/dakshin-kalika')
  const pillar = page.locator('#smriti-stambha')
  await expect(pillar.locator('.stambha-title')).toHaveText('স্মৃতি স্তম্ভ')
  await expect(pillar.locator('.stambha-names li')).toHaveCount(14)
  await expect(pillar.locator('.stambha-names li').first()).toContainText('১.')
  await expect(pillar.locator('.stambha-names li').nth(11)).toContainText('স্বর্গীয় শ্রী জ্ঞানদা কুমার নাথ')
  await expect(pillar.locator('.stambha-names li').nth(11)).toContainText('স্মরণে তদীয় পুত্র নারায়ণ চন্দ্র নাথ, ধুম')
  await pillar.getByRole('button', { name: /জ্ঞানদা কুমার নাথ/ }).click()
  await expect(page.getByRole('dialog').locator('img')).toHaveAttribute('src', /jnanada-kumar-nath-plaque\.webp$/)
})

test('the memorial pillar belongs to the Dakshin Kalika Mandir only', async ({ page }) => {
  await page.goto('/org/shiv')
  await expect(page.getByRole('heading', { level: 1 })).toBeAttached()
  await expect(page.locator('#smriti-stambha')).toHaveCount(0)
})

test('Dakshin Kalika and Ramakrishna pages show their gate; Shiv Mandir has its own cover photo', async ({ page }) => {
  for (const [id, file] of [['dakshin-kalika', 'dakshin-kalika-gate.webp'], ['ramakrishna', 'ramakrishna-gate.webp']]) {
    await page.goto(`/org/${id}`)
    const gate = page.locator('.org-gate')
    await expect(gate.getByRole('heading', { name: 'Temple gate' })).toBeVisible()
    const img = gate.locator('img')
    await expect(img).toHaveAttribute('src', new RegExp(file))
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth)).toBeGreaterThan(0)
    await gate.getByRole('button').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
  }
  await page.goto('/org/shiv')
  await expect(page.locator('img[src*="shiv-mandir.webp"]').first()).toBeVisible()
  await expect(page.locator('.org-gate')).toHaveCount(0)
})
