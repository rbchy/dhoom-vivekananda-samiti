// Accessibility (WCAG 2.1 A and AA) on the main pages, checked by axe-core.
// A "serious" or "critical" problem fails the test: missing labels, text too faint to read,
// buttons without a name, images without alt text, wrong heading or ARIA use …
import AxeBuilder from '@axe-core/playwright'
import { test, expect } from './fixtures.js'

const PAGES = ['/', '/prayers', '/blog', '/help', '/calendar', '/disciple-registration', '/visits', '/bhavadhara', '/committee', '/donors', '/org/clinic', '/smriti-stambha', '/admin/login']

for (const path of PAGES) {
  test(`accessibility: ${path}`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(400) // let fades and lazy parts settle
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    const bad = result.violations.filter(v => ['serious', 'critical'].includes(v.impact))
    // A short report: the rule, then up to 5 places with the reason
    const report = bad.map(v => `${v.impact}: ${v.id} — ${v.help}\n${v.nodes.slice(0, 5).map(n => `  ${n.target.join(' ')} → ${(n.failureSummary || '').split('\n').slice(1, 2).join(' ').trim()}`).join('\n')}`).join('\n')
    expect(report, `accessibility problems on ${path}`).toBe('')
  })
}
