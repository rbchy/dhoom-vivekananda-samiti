// Speak-to-search: the microphone in the search box types what the visitor says.
// The browser's speech recognition is replaced by a small fake that "hears" a fixed sentence.
import { test, expect, chooseLanguage } from './fixtures.js'

async function fakeSpeech(page, { say = 'help', error = null } = {}) {
  await page.addInitScript(([say, error]) => {
    window.__speechLang = []
    class FakeRecognition {
      start() {
        window.__speechLang.push(this.lang)
        setTimeout(() => {
          if (error) this.onerror?.({ error })
          else this.onresult?.({ results: [[{ transcript: say }]] })
          this.onend?.()
        }, 150)
      }
      stop() { this.onend?.() }
      abort() {}
    }
    window.SpeechRecognition = FakeRecognition
  }, [say, error])
}

const searchDialog = page => page.getByRole('dialog', { name: /Search|খুঁজুন/ })

test('saying a word fills the search box and shows results', async ({ page }) => {
  await fakeSpeech(page, { say: 'Help.' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(searchDialog(page).getByText('Tap the microphone and say what you are looking for.')).toBeVisible()
  await searchDialog(page).getByRole('button', { name: 'Speak to search' }).click()
  await expect(searchDialog(page).getByRole('searchbox')).toHaveValue('Help')
  await expect(page.getByRole('option').first()).toBeVisible()
  expect(await page.evaluate(() => window.__speechLang)).toEqual(['en-US'])
})

test('in Bangla it listens in Bangla and speaks Bangla', async ({ page }) => {
  await fakeSpeech(page, { say: 'সাহায্য' })
  await page.goto('/')
  await chooseLanguage(page, 'বাংলা')
  await page.locator('.search-button').click()
  await searchDialog(page).getByRole('button', { name: 'বলে খুঁজুন' }).click()
  await expect(searchDialog(page).getByRole('searchbox')).toHaveValue('সাহায্য')
  expect(await page.evaluate(() => window.__speechLang)).toEqual(['bn-BD'])
})

test('a clear message when nothing was heard', async ({ page }) => {
  await fakeSpeech(page, { error: 'no-speech' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await searchDialog(page).getByRole('button', { name: 'Speak to search' }).click()
  await expect(searchDialog(page).getByRole('status')).toHaveText(/Didn’t hear anything/)
})

test('a clear message when the microphone is blocked', async ({ page }) => {
  await fakeSpeech(page, { error: 'not-allowed' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await searchDialog(page).getByRole('button', { name: 'Speak to search' }).click()
  await expect(searchDialog(page).getByRole('status')).toHaveText(/microphone is blocked/)
})

test('no microphone button in a browser without speech recognition', async ({ page }) => {
  await page.addInitScript(() => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition })
  await page.goto('/')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(searchDialog(page).getByRole('searchbox')).toBeVisible()
  await expect(searchDialog(page).getByRole('button', { name: 'Speak to search' })).toHaveCount(0)
})

test('a spoken button name finds its place: "দর্শনে আসুন"', async ({ page }) => {
  await fakeSpeech(page, { say: 'দর্শনে আসুন' })
  await page.goto('/')
  await chooseLanguage(page, 'বাংলা')
  await page.locator('.search-button').click()
  await searchDialog(page).getByRole('button', { name: 'বলে খুঁজুন' }).click()
  await expect(searchDialog(page).getByRole('searchbox')).toHaveValue('দর্শনে আসুন')
  await expect(page.getByRole('option').first()).toBeVisible()
  await expect(searchDialog(page).getByText('কোনো ফলাফল পাওয়া যায়নি')).toHaveCount(0)
})

test('a whole spoken sentence still finds the closest matches', async ({ page }) => {
  await fakeSpeech(page, { say: 'I want to see the clinic timings please' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await searchDialog(page).getByRole('button', { name: 'Speak to search' }).click()
  await expect(page.getByRole('option').first()).toBeVisible()
})

for (const said of ['স্মৃতিস্তম্ভ', 'স্মৃতি স্তম্ভ', 'Smriti Stambha', 'পঞ্জিকা']) {
  test(`every page can be found: "${said}"`, async ({ page }) => {
    await page.goto('/')
    await page.locator('.search-button').click()
    await searchDialog(page).getByRole('searchbox').fill(said)
    await expect(page.getByRole('option').first()).toBeVisible()
  })
}

test('choosing the Smriti Stambha result opens that page', async ({ page }) => {
  await page.goto('/')
  await page.locator('.search-button').click()
  await searchDialog(page).getByRole('searchbox').fill('স্মৃতিস্তম্ভ')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/smriti-stambha/)
})
