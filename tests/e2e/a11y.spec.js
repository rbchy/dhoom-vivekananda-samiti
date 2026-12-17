// Accessibility (WCAG 2.2 A and AA) checked by axe-core — on the main pages in English and in Bangla,
// and in the admin panel. A "serious" or "critical" problem fails the test: missing labels, text too
// faint to read, buttons too small to tap or without a name, images without alt text, wrong ARIA use …
import AxeBuilder from '@axe-core/playwright'
import { test, expect, chooseLanguage } from './fixtures.js'

const PAGES = ['/', '/prayers', '/blog', '/help', '/calendar', '/disciple-registration', '/visits', '/bhavadhara', '/committee', '/donors', '/org/clinic', '/smriti-stambha', '/admin/login']
const BANGLA_PAGES = ['/', '/prayers', '/blog', '/help', '/calendar', '/disciple-registration']

async function expectNoProblems(page, where) {
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(400) // let fades and lazy parts settle
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  const bad = result.violations.filter(v => ['serious', 'critical'].includes(v.impact))
  // A short report: the rule, then up to 5 places with the reason
  const report = bad.map(v => `${v.impact}: ${v.id} — ${v.help}\n${v.nodes.slice(0, 5).map(n => `  ${n.target.join(' ')} → ${(n.failureSummary || '').split('\n').slice(1, 2).join(' ').trim()}`).join('\n')}`).join('\n')
  expect(report, `accessibility problems on ${where}`).toBe('')
}

for (const path of PAGES) {
  test(`accessibility: ${path}`, async ({ page }) => {
    await page.goto(path)
    await expectNoProblems(page, path)
  })
}

for (const path of BANGLA_PAGES) {
  test(`accessibility in Bangla: ${path}`, async ({ page }) => {
    await page.goto(path)
    await chooseLanguage(page, 'বাংলা')
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
    await expectNoProblems(page, `${path} (বাংলা)`)
  })
}

test('accessibility: admin dashboard and a form', async ({ page }) => {
  await page.goto('/admin/login')
  await page.getByLabel('Email Address').fill('admin@example.com')
  await page.getByLabel('Password').fill('correct-horse')
  await page.getByRole('button', { name: /log ?in|sign in/i }).click()
  await expect(page).toHaveURL(/\/admin\/dashboard/)
  await expectNoProblems(page, 'admin dashboard')
  await page.getByRole('button', { name: /Events/ }).first().click()
  await expectNoProblems(page, 'admin → Events form')
})
