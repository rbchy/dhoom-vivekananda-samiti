// Page Object: the staff login page (/admin/login).
// Tests talk to the page through these methods, so a change in the form's labels
// or buttons is fixed here once, not in every test.
import { expect } from '@playwright/test'

export class LoginPage {
  constructor(page) {
    this.page = page
    this.heading = page.getByRole('heading', { level: 1, name: 'Admin Login' })
    this.emailInput = page.getByLabel('Email Address')
    this.passwordInput = page.getByLabel('Password')
    this.signInButton = page.getByRole('button', { name: /sign in/i })
    this.alert = page.locator('.admin-login-card [role="alert"]')
  }

  async open() {
    await this.page.goto('/admin/login')
    await expect(this.heading).toBeVisible()
  }

  async login(email, password) {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.signInButton.click()
  }

  async expectOnLoginPage() {
    await expect(this.page).toHaveURL(/\/admin\/login$/)
    await expect(this.heading).toBeVisible()
  }

  async expectError(message) {
    await expect(this.alert).toHaveText(message)
  }
}
