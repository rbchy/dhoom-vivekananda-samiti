// "Prayer and Music" page (/prayers), opened from Worship & Festivals
import { test, expect } from './fixtures.js'

test('prayer page shows Sri Sri Ramakrishna Vandana with its stanzas and author', async ({ page }) => {
  await page.goto('/prayers')
  await expect(page.getByRole('heading', { level: 1, name: /Prayer and Music/i })).toBeVisible()
  const card = page.locator('#ramakrishna-vandana')
  await expect(card.getByRole('heading', { name: 'শ্রীশ্রীরামকৃষ্ণ বন্দনা' })).toBeVisible()
  await expect(card).toContainText('খণ্ডন-ভব-বন্ধন, জগ-বন্দন, বন্দি তোমায় ।')
  await expect(card).toContainText('জয় শ্রীগুরুমহারাজ-জী কী জয় ।')
  await expect(card.locator('.prayer-text p')).toHaveCount(7)
  await expect(card.locator('.prayer-by')).toContainText('স্বামী বিবেকানন্দ')
})

test('all prayers are listed in order with a jump index', async ({ page }) => {
  await page.goto('/prayers')
  await expect(page.locator('.prayer-card h2')).toHaveText(['শ্রীশ্রীরামকৃষ্ণ বন্দনা', 'শ্রীরামকৃষ্ণস্তোত্রম্', 'শ্রীরামকৃষ্ণ-প্রণাম মন্ত্রম্', 'দেবী প্রণাম', 'জয়ধ্বনি'])
  await expect(page.locator('#ramakrishna-stotram')).toContainText('তস্মাত্ত্বমেব শরণং মম দীনবন্ধো॥')
  await expect(page.locator('#devi-pranam .prayer-by')).toContainText('শ্রীশ্রীচণ্ডী')
  await page.locator('.prayers-index a', { hasText: 'দেবী প্রণাম' }).click()
  await expect(page).toHaveURL(/#devi-pranam$/)
})
