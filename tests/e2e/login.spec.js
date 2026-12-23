// Staff login for every role, written with Page Objects (tests/e2e/pages).
// Runs against the fake Supabase like the rest of the suite: no real accounts are touched.
//   npx playwright test login.spec.js --project=desktop
import { test, expect } from './fixtures.js'
import { LoginPage } from './pages/LoginPage.js'
import { DashboardPage } from './pages/DashboardPage.js'
import { STAFF } from './support/staffAccounts.js'

for (const staff of STAFF) {
  test.describe(`${staff.role} login`, () => {
    test('signs in and the dashboard shows the right role and email', async ({ page, db }) => {
      const login = new LoginPage(page)
      const dashboard = new DashboardPage(page)

      await login.open()
      await login.login(staff.email, staff.password)

      await dashboard.expectLoaded()
      await dashboard.expectSignedInAs(staff.label, staff.email)
      expect(db.signedIn).toBe(staff.userId)

      // Only the secretary works in "approval" mode
      if (staff.role === 'secretary') await expect(dashboard.secretaryBanner).toBeVisible()
      else await expect(dashboard.secretaryBanner).toHaveCount(0)
    })

    test('logout ends the session and the dashboard is closed again', async ({ page, db }) => {
      const login = new LoginPage(page)
      const dashboard = new DashboardPage(page)

      await login.open()
      await login.login(staff.email, staff.password)
      await dashboard.expectLoaded()

      await dashboard.logout()
      await login.expectOnLoginPage()
      expect(db.signedIn).toBeNull()

      await page.goto('/admin/dashboard')
      await login.expectOnLoginPage()
    })
  })
}

test('a signed-in staff member who opens the login page again goes straight to the dashboard', async ({ page }) => {
  const login = new LoginPage(page)
  const dashboard = new DashboardPage(page)
  const [admin] = STAFF

  await login.open()
  await login.login(admin.email, admin.password)
  await dashboard.expectLoaded()

  await page.goto('/admin/login')
  await dashboard.expectLoaded()
})

test('wrong password shows a clear message and signs nobody in', async ({ page, db }) => {
  const login = new LoginPage(page)
  await login.open()
  await login.login('secretary@example.com', 'not-the-password')
  await login.expectError('Email or password is incorrect.')
  await login.expectOnLoginPage()
  expect(db.signedIn).toBeNull()
})
