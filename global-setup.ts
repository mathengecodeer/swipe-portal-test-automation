import { chromium, devices, FullConfig } from '@playwright/test';
import dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

async function globalSetup(config: FullConfig) {
  const authDir = path.join(__dirname, '.auth');
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir);

  const { userAgent, viewport } = devices['Desktop Chrome'];
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ userAgent, viewport });

  // Mock the tenant-codes endpoint — the real API occasionally returns 502.
  await context.route('**/api/v1/countries/tenant-codes', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: '00',
        data: ['KE', 'BI', 'TZ', 'UG', 'SS', 'CD'],
      }),
    })
  );

  const page = await context.newPage();
  await page.goto(`${process.env.PORTAL_URL}/login`);
  await page.waitForSelector('input', { state: 'visible' });

  // Open dropdown — wait for South Sudan option to be visible
  await page.locator('.country-flag-button').click();
  const ssOption = page.locator('.country-option').filter({ hasText: 'South Sudan' });
  await ssOption.waitFor({ state: 'visible', timeout: 10000 });
  await ssOption.click();
  // Wait for dropdown to close (confirms selection was registered)
  await page.locator('.country-option').first().waitFor({ state: 'hidden', timeout: 5000 });

  // Fill credentials
  await page.getByRole('textbox', { name: 'User ID' }).fill(process.env.PORTAL_USER_ID!);
  await page.getByRole('textbox', { name: 'Password' }).fill(process.env.PORTAL_PASSWORD!);
  await page.getByRole('button', { name: 'Login' }).click();

  // Wait for redirect away from /login
  await page.waitForURL(url => !url.toString().includes('/login'), { timeout: 15000 });

  // Ensure the session is saved with South Sudan tenant.
  // The portal stores tenantId in localStorage; force it to 'ss' before snapshot.
  await page.evaluate(() => localStorage.setItem('tenantId', 'ss'));

  await context.storageState({ path: path.join(authDir, 'session.json') });
  await browser.close();
}

export default globalSetup;
