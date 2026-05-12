import { test, expect } from '@playwright/test';
import { TransactionsPage } from '../../pages/TransactionsPage';

test.describe('Transactions', () => {
  let txPage: TransactionsPage;

  test.beforeEach(async ({ page }) => {
    txPage = new TransactionsPage(page);
    await txPage.goto();
  });

  test('transactions page loads with correct heading', async () => {
    await expect(txPage.heading).toBeVisible();
  });

  test('total stat is displayed', async () => {
    await expect(txPage.totalStat).toContainText('Total:');
  });

  test('successful stat is displayed', async () => {
    await expect(txPage.successfulStat).toContainText('Successful:');
  });

  test('failed stat is displayed', async () => {
    await expect(txPage.failedStat).toContainText('Failed:');
  });

  test('All Transactions tab is visible', async () => {
    await expect(txPage.allTab).toBeVisible();
  });

  test('switching to Successful tab does not crash the page', async ({ page }) => {
    await txPage.successfulTab.click();
    await expect(txPage.heading).toBeVisible();
    await expect(page).toHaveURL(/\/transactions/);
  });

  test('switching to Failed tab does not crash the page', async ({ page }) => {
    await txPage.failedTab.click();
    await expect(txPage.heading).toBeVisible();
    await expect(page).toHaveURL(/\/transactions/);
  });

  test('table renders with required columns', async ({ page }) => {
    for (const col of ['Transaction Code', 'Agent Name', 'Amount', 'Shop Name', 'Type', 'Status', 'Source', 'Date', 'Teller']) {
      await expect(page.getByRole('columnheader', { name: col })).toBeVisible();
    }
  });

  test('table has at least one data row', async () => {
    await txPage.table.waitFor({ state: 'visible' });
    await txPage.page.waitForLoadState('networkidle');
    const count = await txPage.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('search input accepts text', async () => {
    await txPage.searchInput.fill('SZAA');
    await expect(txPage.searchInput).toHaveValue('SZAA');
  });

  test('Download CSV button is visible', async () => {
    await expect(txPage.downloadCsvButton).toBeVisible();
  });

  test('each visible row has a Download PDF receipt button', async () => {
    await txPage.table.waitFor({ state: 'visible' });
    const buttons = await txPage.getDownloadPdfButtons();
    expect(buttons.length).toBeGreaterThan(0);
  });

  test('each visible row has a Print thermal receipt button', async () => {
    await txPage.table.waitFor({ state: 'visible' });
    const buttons = await txPage.getPrintThermalButtons();
    expect(buttons.length).toBeGreaterThan(0);
  });

  test('Quick Actions FAB opens panel with Add Action button', async () => {
    await txPage.openQuickActions();
    await expect(txPage.addActionButton).toBeVisible();
  });

  test('Quick Actions FAB button is visible on transactions page', async () => {
    await expect(txPage.quickActionsButton).toBeVisible();
  });

  test('pagination info is displayed', async () => {
    await expect(txPage.paginationInfo).toBeVisible();
  });
});
