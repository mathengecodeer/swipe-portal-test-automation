import { chromium, FullConfig } from '@playwright/test';
import dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

async function globalSetup(config: FullConfig) {
  const authDir = path.join(__dirname, '.auth');
  if (!fs.existsSync(authDir)) fs.mkdirSync(authDir);

  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto(`${process.env.PORTAL_URL}/login`);

  // Select South Sudan tenant
  await page.getByRole('img').filter({ hasText: 'Kenya' }).click();
  await page.locator('span').filter({ hasText: 'South Sudan' }).click();

  // Fill credentials
  await page.getByRole('textbox', { name: 'User ID' }).fill(process.env.PORTAL_USER_ID!);
  await page.getByRole('textbox', { name: 'Password' }).fill(process.env.PORTAL_PASSWORD!);
  await page.getByRole('button', { name: 'Login' }).click();

  // Wait for redirect to dashboard
  await page.waitForURL('**/dashboard');

  // Save session state
  await page.context().storageState({ path: '.auth/session.json' });
  await browser.close();
}

export default globalSetup;
