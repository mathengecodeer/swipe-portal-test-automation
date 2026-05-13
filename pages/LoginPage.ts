import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly userIdInput: Locator;
  readonly passwordInput: Locator;
  readonly passwordToggle: Locator;
  readonly loginButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly securityTipsButton: Locator;
  readonly footerText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.userIdInput = page.getByRole('textbox', { name: 'User ID' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.passwordToggle = page.getByRole('button', { name: 'Toggle password visibility' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot password?' });
    this.securityTipsButton = page.getByRole('button', { name: 'Show security tips' });
    this.footerText = page.locator('p').filter({ hasText: 'KCB Agent' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async selectTenant(tenantName: string) {
    await this.page.locator('.country-flag-button').click();
    await this.page.waitForFunction(
      () => document.querySelectorAll('.country-option').length > 1,
      { timeout: 10000, polling: 500 }
    );
    await this.page.locator('.country-option').filter({ hasText: tenantName }).click();
  }

  async login(userId: string, password: string) {
    await this.userIdInput.fill(userId);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async loginAsSouthSudan(userId: string, password: string) {
    await this.selectTenant('South Sudan');
    await this.login(userId, password);
    await this.page.waitForURL('**/dashboard');
  }
}
