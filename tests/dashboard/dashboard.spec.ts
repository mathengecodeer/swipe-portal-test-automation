import { test, expect } from '@playwright/test';
import { DashboardPage } from '../../pages/DashboardPage';

test.describe('Dashboard', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page);
    await dashboard.goto();
  });

  test('dashboard loads at /dashboard', async ({ page }) => {
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('Money In stats card is visible', async () => {
    await expect(dashboard.moneyInCard).toBeVisible();
  });

  test('Money Out stats card is visible', async () => {
    await expect(dashboard.moneyOutCard).toBeVisible();
  });

  test('Total Transaction Count card is visible', async () => {
    await expect(dashboard.txCountCard).toBeVisible();
  });

  test('Deposit Now button is visible', async () => {
    await expect(dashboard.depositNowButton).toBeVisible();
  });

  test('Withdraw Now button is visible', async () => {
    await expect(dashboard.withdrawNowButton).toBeVisible();
  });

  test('Cash In and Out Services card is visible', async () => {
    await expect(dashboard.cashInOutCard).toBeVisible();
  });

  test('Bill Payments card is visible', async () => {
    await expect(dashboard.billPaymentsCard).toBeVisible();
  });

  test('Agent to Agent Services card is visible', async () => {
    await expect(dashboard.agentToAgentCard).toBeVisible();
  });

  test('Recent Transactions table has rows', async () => {
    await dashboard.recentTransactionsTable.waitFor({ state: 'visible' });
    const rows = dashboard.recentTransactionsTable.locator('tr');
    const count = await rows.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('View All Transactions navigates to /transactions', async ({ page }) => {
    await dashboard.viewAllTransactionsButton.click();
    await expect(page).toHaveURL(/\/transactions/);
  });

  test('header shows shop name', async () => {
    await expect(dashboard.shopSelector).toBeVisible();
  });

  test('header shows currency selector', async () => {
    await expect(dashboard.currencySelector).toBeVisible();
  });

  test('header shows terminal selector', async () => {
    await expect(dashboard.terminalSelector).toBeVisible();
  });
});
