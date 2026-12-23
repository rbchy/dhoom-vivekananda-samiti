// Page Object: the admin dashboard header (/admin/dashboard) — who is signed in, and Logout.
import { expect } from '@playwright/test'

export class DashboardPage {
  constructor(page) {
    this.page = page
    this.heading = page.getByRole('heading', { level: 1, name: 'Dhoom Vivekananda Samiti — Administration' })
    this.userInfo = page.locator('.admin-user-info')
    this.logoutButton = page.getByRole('button', { name: 'Logout' })
    this.secretaryBanner = page.locator('.role-banner', { hasText: 'Secretary mode' })
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/admin\/dashboard$/)
    await expect(this.heading).toBeVisible()
  }

  // roleLabel is the text the header shows, e.g. "Accounts Admin / হিসাব অ্যাডমিন"
  async expectSignedInAs(roleLabel, email) {
    await expect(this.userInfo.locator('strong')).toHaveText(roleLabel)
    await expect(this.userInfo.locator('small')).toHaveText(email)
  }

  async logout() {
    await this.logoutButton.click()
  }
}
