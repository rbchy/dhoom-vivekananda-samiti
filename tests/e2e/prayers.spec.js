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
  await expect(page.locator('.prayer-card h2')).toHaveText(['শ্রীশ্রীরামকৃষ্ণ বন্দনা', 'শ্রীরামকৃষ্ণস্তোত্রম্', 'শ্রীরামকৃষ্ণ-প্রণাম মন্ত্রম্', 'দেবী প্রণাম', 'গুরু বন্দনা (ভবসাগর তারণ কারণ হে)', 'শ্রীসারদা স্তোত্রম্ (প্রকৃতিং পরমামভয়াং বরদাম্)', 'শ্রীবিবেকানন্দ স্তোত্রম্ (মূর্তমহেশ্বরমুজ্জ্বলভাস্করম্)', 'শ্রীরামকৃষ্ণ স্তোত্রম্ (আচণ্ডালাপ্রতিহতরয়ো)', 'রামকৃষ্ণ শরণম্', 'জয়ধ্বনি'])
  await expect(page.locator('#ramakrishna-stotram')).toContainText('তস্মাত্ত্বমেব শরণং মম দীনবন্ধো॥')
  await expect(page.locator('#devi-pranam .prayer-by')).toContainText('শ্রীশ্রীচণ্ডী')
  await page.locator('.prayers-index a', { hasText: 'দেবী প্রণাম' }).click()
  await expect(page).toHaveURL(/#devi-pranam$/)
})

test('every prayer ends with a way back to the top; recordings open on another website', async ({ page }) => {
  await page.goto('/prayers#devi-pranam')
  const card = page.locator('#devi-pranam')
  await expect(card.getByRole('link', { name: /Listen/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=3MLsPWY9hig')
  await expect(card.getByRole('link', { name: /Listen/ })).toHaveAttribute('target', '_blank')
  await expect(page.locator('#jayadhvani .prayer-listen')).toHaveCount(0)
  await expect(page.locator('.prayer-back')).toHaveCount(10)
  await card.getByRole('link', { name: 'Back to Prayer and Music' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /Prayer and Music/ })).toBeInViewport()
})

test('disciple registration: checks the form, then sends it as pending', async ({ page, db }) => {
  await page.goto('/prayers')
  await page.getByRole('link', { name: 'Disciple / Member Registration' }).click()
  await expect(page).toHaveURL(/\/disciple-registration$/)
  await page.getByRole('button', { name: 'Register' }).click()
  await expect(page.locator('.form-error-summary')).toBeVisible()
  await expect(page.getByText('Please tick the box to agree before sending.')).toBeVisible()
  await page.getByLabel(/Full name/).fill('Test Shishya')
  await page.getByLabel(/Phone number/).fill('01700 000000')
  await page.getByLabel(/Address/).fill('Test Village, Mirsharai')
  // on a narrow phone the sticky top bar can sit over a box: bring each box to the middle first
  const tick = async label => { const box = page.getByLabel(label); await box.evaluate(el => el.scrollIntoView({ block: 'center' })); await box.check() }
  await tick('I have taken initiation (diksha)')
  await page.getByLabel('Initiated by').fill('Test Swami')
  await page.getByLabel('Year of initiation').fill('2015')
  await tick('Festivals')
  await tick(/I have read the/)
  await page.getByRole('button', { name: 'Register' }).click()
  await expect(page.getByRole('status')).toContainText('Thank you')
  const sent = db.writes.find(w => w.table === 'disciple_registrations')
  expect(sent.body).toMatchObject({ full_name: 'Test Shishya', phone: '01700 000000', is_initiated: true, diksha_guru: 'Test Swami', diksha_year: 2015, help_with: ['festival'], status: 'pending' })
})

// Test-only blog rows (invented names); the fake database answers with the approved one only, as the real one would
const BLOG_ROWS = [{ id: 'bp-1', author_name: 'Test Bhakta', place: 'Test Village', kind: 'advice', prayer_id: 'devi-pranam', message: 'An approved test advice for the prayer page.', status: 'approved', created_at: '2026-11-01T00:00:00Z' }]

test('blog: approved posts show; a new post is sent as pending', async ({ page, db }) => {
  await page.route('**/rest/v1/blog_posts?*', route => route.request().method() === 'GET'
    ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(BLOG_ROWS) })
    : route.fallback())
  await page.goto('/blog')
  await expect(page.locator('.bl-post')).toHaveCount(1)
  await expect(page.locator('.bl-post')).toContainText('An approved test advice')
  await expect(page.locator('.bl-post')).toContainText('দেবী প্রণাম')
  await page.getByLabel(/Full name/).fill('Test Writer')
  await page.getByLabel('Type').selectOption('advice')
  await page.getByLabel(/About which prayer/).selectOption('ramakrishna-stotram')
  await page.getByLabel(/Your words/).fill('Please add the meaning of each stotram.')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByRole('status')).toContainText('Thank you')
  expect(db.writes.find(w => w.table === 'blog_posts').body).toMatchObject({ author_name: 'Test Writer', kind: 'advice', prayer_id: 'ramakrishna-stotram', status: 'pending' })
})

test('each prayer has its meaning in simple Bangla, folded until opened', async ({ page }) => {
  await page.goto('/prayers')
  const meaning = page.locator('#ramakrishna-stotram .prayer-meaning')
  await expect(meaning.locator('summary')).toHaveText('Meaning in simple Bangla')
  await expect(meaning.getByText('দীনবন্ধু, তুমিই আমার একমাত্র আশ্রয়').first()).toBeHidden()
  await meaning.locator('summary').click()
  await expect(meaning.getByText('ওঁ নমো ভগবতে রামকৃষ্ণায়')).toBeVisible()
  await expect(page.locator('.prayer-meaning')).toHaveCount(10)
})

test('blog: a memory of the Samiti needs no prayer; text is required when there is no recording', async ({ page }) => {
  await page.goto('/blog')
  await expect(page.getByLabel('Type')).toHaveValue('memory')
  await expect(page.getByLabel(/About which prayer/)).toHaveCount(0)
  await expect(page.getByText(/Old memories of the Samiti/)).toBeVisible()
  // a browser that cannot record sound shows a note to type instead (Playwright's WebKit; a real iPhone records)
  await expect(page.getByRole('button', { name: 'Start recording' }).or(page.getByText('This browser cannot record sound'))).toBeVisible()
  await page.getByLabel(/Full name/).fill('Test Elder')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByText(/or record your voice/)).toBeVisible()
})

test('the Belur Math arati album: every song links to its YouTube recording, in album order', async ({ page }) => {
  await page.goto('/prayers')
  const album = ['oh7DV71ZntM', 'XPEuW6jO7DE', '3MLsPWY9hig', '6yp4jIoE6gg', 'Udh3iF4YkEM', 'SMjIdMSaRW0', 'a4NaPTtgocE', 'AiGoVmOzees']
  await expect(page.locator('.prayer-listen')).toHaveCount(9)
  const hrefs = await page.locator('.prayer-listen').evaluateAll(links => links.map(a => a.getAttribute('href')))
  const ids = [...new Set(hrefs.map(h => new URL(h).searchParams.get('v')))]
  expect(ids).toEqual(album)
  // a song whose words are not added yet says so, and still links to the recording
  const card = page.locator('#ramakrishna-sharanam')
  await expect(card.locator('.prayer-text-soon')).toBeVisible()
  await expect(card.getByRole('link', { name: /Listen/ })).toHaveAttribute('href', /AiGoVmOzees/)
  // the words of songs 4-7 come from the Samiti's prayer book
  await expect(page.locator('#guru-vandana .prayer-text p')).toHaveCount(8)
  await expect(page.locator('#guru-vandana')).toContainText('মন যেন রহে তব শ্রীচরণে')
  await expect(page.locator('#prakritim-paramam .prayer-text p')).toHaveCount(11)
  await expect(page.locator('#murta-maheshvaram')).toContainText('নৌমি গুরু বিবেকানন্দম্')
  await expect(page.locator('#achandala')).toContainText('নরদেব দেব, জয় জয় নরদেব')
  await expect(page.locator('#achandala .prayer-by')).toContainText('স্বামী বিবেকানন্দ')
})
