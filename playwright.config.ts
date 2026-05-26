import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: 1,
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list']],
  globalSetup: './global-setup.ts',
  use: {
    baseURL: process.env.PORTAL_URL,
    storageState: '.auth/session.json',
    headless: true,
    launchOptions: { slowMo: 0 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    // All non-auth tests run first — they rely on the session from global-setup
    {
      name: 'e2e',
      testMatch: [
        'tests/dashboard/**',
        'tests/shops/**',
        'tests/users/**',
        'tests/transactions/**',
      ],
      use: { ...devices['Desktop Chrome'] },
    },
    // Login tests run last — they log in with real credentials which may
    // invalidate the global-setup session on single-session portals
    {
      name: 'auth',
      testMatch: 'tests/auth/**',
      dependencies: ['e2e'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
