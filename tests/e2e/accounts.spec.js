// Accounts controls on the Donations page: a verified donation is locked (no Delete), only the
// main admin can take a verification back, and a transaction ID used twice is questioned.
//   npx playwright test accounts.spec.js --project=desktop
import { test, expect } from './fixtures.js'
import { LoginPage } from './pages/LoginPage.js'
import { DashboardPage } from './pages/DashboardPage.js'
import { STAFF } from './support/staffAccounts.js'

const [mainAdmin, accountsAdmin] = STAFF

async function openDonations(page, staff) {
  const login = new LoginPage(page)
  await login.open()
  await login.login(staff.email, staff.password)
  await new DashboardPage(page).expectLoaded()
  await page.getByRole('button', { name: /Donations/ }).click()
  await expect(page.getByRole('heading', { name: /Donations \/ দান/ })).toBeVisible()
}

const row = (page, donor) => page.getByRole('row', { name: new RegExp(donor) })

test('a verified donation cannot be deleted; a pending one can', async ({ page }) => {
  await openDonations(page, accountsAdmin)
  const verified = row(page, 'Verified Donor Vee')
  await expect(verified.getByRole('link', { name: /Receipt/ })).toBeVisible()
  await expect(verified.getByRole('button', { name: 'Delete' })).toHaveCount(0)
  await expect(verified.getByRole('button', { name: 'Take back' })).toHaveCount(0) // accounts admin cannot
  await expect(row(page, 'Online Donor Oh').getByRole('button', { name: 'Delete' })).toBeVisible()
})

test('verifying a donation whose transaction ID is already used asks first', async ({ page, db }) => {
  await openDonations(page, accountsAdmin)
  const waiting = row(page, 'Online Donor Oh')

  // Cancel: nothing is written
  let question = ''
  page.once('dialog', dialog => { question = dialog.message(); dialog.dismiss() })
  await waiting.getByRole('button', { name: 'Verify' }).click()
  await expect.poll(() => question).toContain('already used')
  expect(question).toContain('BKTEST5000')
  expect(db.writes.filter(w => w.table === 'donations')).toEqual([])

  // Confirm: the donation is verified
  page.once('dialog', dialog => dialog.accept())
  await waiting.getByRole('button', { name: 'Verify' }).click()
  await expect.poll(() => db.writes.filter(w => w.table === 'donations' && w.body?.status === 'verified').length).toBe(1)
})

test('only the main admin can take a donation verification back, with a reason', async ({ page }) => {
  await openDonations(page, mainAdmin)
  const verified = row(page, 'Verified Donor Vee')
  await expect(verified.getByRole('button', { name: 'Delete' })).toHaveCount(0)

  const call = page.waitForRequest(request => request.url().includes('/rest/v1/rpc/unverify_donation'))
  page.once('dialog', dialog => dialog.accept('Wrong amount on the slip'))
  await verified.getByRole('button', { name: 'Take back' }).click()
  expect((await call).postDataJSON()).toEqual({ p_id: 'dn-ok', p_reason: 'Wrong amount on the slip' })
})
