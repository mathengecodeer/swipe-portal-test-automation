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

  test('Agent to Agent Services card is visible', async () => {
    await expect(dashboard.agentToAgentCard).toBeVisible();
  });

  test('Recent Transactions section is visible', async () => {
    await expect(dashboard.recentTransactionsTable).toBeVisible();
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

  // --- Service card visibility ---

  test('Cash In & Out Services card is visible', async () => {
    await expect(dashboard.cashInOutCard).toBeVisible();
  });

  // --- Service card hover menus ---

  test('Cash In & Out Services hover reveals all service buttons', async ({ page }) => {
    await dashboard.hoverCashInOutCard();
    for (const service of [
      'Cash Deposit', 'Cash Withdrawal', 'Lipa Karo', 'Send Money',
      'Vooma', 'M-Pesa Sale', 'Service Payments', 'Get Money', 'Account Opening',
    ]) {
      await expect(page.getByRole('button', { name: service })).toBeVisible();
    }
  });

  test('Agent to Agent Services hover reveals service buttons', async ({ page }) => {
    await dashboard.hoverAgentToAgentCard();
    for (const service of [
      'Agent Balance Enquiry', 'Agent Reports',
      'Agent to Agent Deposit', 'Agent to Agent Withdrawal',
    ]) {
      await expect(page.getByRole('button', { name: service })).toBeVisible();
    }
  });
});
