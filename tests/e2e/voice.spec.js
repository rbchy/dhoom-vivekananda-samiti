// Spoken memory on the blog: Chrome's fake microphone records a few seconds, the recording is uploaded
// to the voice-notes bucket and the post is saved as pending with the recording's link (no typing needed).
import { test, expect } from './fixtures.js'

test.use({
  permissions: ['microphone'],
  launchOptions: { ...(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {}), args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }
})

test('a devotee records a memory by voice and sends it without typing', async ({ page, db, browserName }) => {
  test.skip(browserName !== 'chromium', 'fake microphone is a Chrome feature')
  const uploads = []
  await page.route('**/storage/v1/object/voice-notes/**', route => {
    uploads.push(route.request().url())
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ Key: 'voice-notes/blog/x.webm' }) })
  })
  await page.goto('/blog')
  await page.getByLabel(/Full name/).fill('Test Elder')
  await page.getByRole('button', { name: 'Start recording' }).click()
  await page.waitForTimeout(1500)
  await page.getByRole('button', { name: /Stop/ }).click()
  await expect(page.locator('.vr-done audio')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Delete and record again' })).toBeVisible()
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByRole('status')).toContainText('Thank you')
  expect(uploads[0]).toMatch(/voice-notes\/blog\/[0-9a-f-]{36}\.(webm|ogg|m4a)/)
  const post = db.writes.find(w => w.table === 'blog_posts').body
  expect(post).toMatchObject({ author_name: 'Test Elder', kind: 'memory', language: 'en', status: 'pending' })
  expect(post.audio_url).toContain('/storage/v1/object/public/voice-notes/blog/')
})
