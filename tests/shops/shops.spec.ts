import { test, expect } from '@playwright/test';
import { ShopsPage } from '../../pages/ShopsPage';

test.describe('Shops', () => {
  let shopsPage: ShopsPage;

  test.beforeEach(async ({ page }) => {
    shopsPage = new ShopsPage(page);
    await shopsPage.goto();
  });

  test('shops page loads with correct heading', async () => {
    await expect(shopsPage.heading).toBeVisible();
  });

  test('total shops stat is displayed', async () => {
    await expect(shopsPage.totalShopsStat).toContainText('Total Shops:');
  });

  test('active locations stat is displayed', async () => {
    await expect(shopsPage.activeLocationsStat).toContainText('Active Locations:');
  });

  test('table renders with required columns', async ({ page }) => {
    for (const col of ['Shop Name', 'Shop Location', 'Shop Agent Name', 'Shop Float Account', 'Shop Commission Account', 'Shop Fee Group Name']) {
      await expect(page.getByRole('columnheader', { name: col })).toBeVisible();
    }
  });

  test('table has at least one data row', async () => {
    await shopsPage.table.waitFor({ state: 'visible' });
    await shopsPage.page.waitForLoadState('networkidle');
    const count = await shopsPage.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('search input accepts text', async () => {
    await shopsPage.search('SSD');
    await expect(shopsPage.searchInput).toHaveValue('SSD');
  });

  test('filter button is visible', async () => {
    await expect(shopsPage.filterButton).toBeVisible();
  });

  test('print button is visible', async () => {
    await expect(shopsPage.printButton).toBeVisible();
  });

  test('pagination info is displayed', async () => {
    await expect(shopsPage.paginationInfo).toBeVisible();
  });
});
