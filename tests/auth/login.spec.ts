import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import dotenv from 'dotenv';

dotenv.config();

// Login tests run WITHOUT saved session — they test the login page itself
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    // Mock tenant-codes so dropdown works reliably without the real API
    await page.route('**/api/v1/countries/tenant-codes', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: '00', data: ['KE', 'BI', 'TZ', 'UG', 'SS', 'CD'] }),
      })
    );
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('login page loads with correct heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Login to your account' })).toBeVisible();
  });

  test('login button is disabled when fields are empty', async () => {
    await expect(loginPage.loginButton).toBeDisabled();
  });

  test('login button enables when both fields are filled', async () => {
    await loginPage.userIdInput.fill('12345678');
    await loginPage.passwordInput.fill('somepassword');
    await expect(loginPage.loginButton).toBeEnabled();
  });

  test('password field toggles visibility', async () => {
    await loginPage.passwordInput.fill('Pass@123');
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await loginPage.passwordToggle.click();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');
    await loginPage.passwordToggle.click();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });

  test('tenant dropdown contains all 6 countries', async ({ page }) => {
    await page.locator('.country-flag-button').click();
    await page.waitForFunction(
      () => document.querySelectorAll('.country-option').length > 1,
      { timeout: 10000, polling: 500 }
    );
    for (const country of ['Kenya', 'Burundi', 'Tanzania', 'Uganda', 'South Sudan', 'CD']) {
      await expect(page.locator('.country-option').filter({ hasText: country }).first()).toBeVisible();
    }
  });

  test('successful login with South Sudan tenant redirects to dashboard', async ({ page }) => {
    await loginPage.loginAsSouthSudan(
      process.env.PORTAL_USER_ID!,
      process.env.PORTAL_PASSWORD!
    );
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('footer shows portal version text', async () => {
    await expect(loginPage.footerText).toContainText('KCB Agent');
    // Version format changed from "Portal v0.x" to "BE vX.x · FE vX.x"
    await expect(loginPage.footerText).toContainText('© 2026');
  });

  test('forgot password link is present', async () => {
    await expect(loginPage.forgotPasswordLink).toBeVisible();
  });

  test('login with wrong password stays on login page', async ({ page }) => {
    await loginPage.selectTenant('South Sudan');
    await loginPage.login(process.env.PORTAL_USER_ID!, 'WrongPassword999');
    await page.waitForTimeout(3000);
    await expect(page).toHaveURL(/\/login/);
  });
});
