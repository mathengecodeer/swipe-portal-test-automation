import { Page, Locator } from '@playwright/test';

export class ShopsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly totalShopsStat: Locator;
  readonly activeLocationsStat: Locator;
  readonly searchInput: Locator;
  readonly filterButton: Locator;
  readonly printButton: Locator;
  readonly table: Locator;
  readonly tableRows: Locator;
  readonly paginationInfo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'User Shops' });
    this.totalShopsStat = page.locator('span').filter({ hasText: 'Total Shops:' }).locator('..');
    this.activeLocationsStat = page.locator('span').filter({ hasText: 'Active Locations:' }).locator('..');
    this.searchInput = page.getByPlaceholder('Search shops...');
    this.filterButton = page.getByRole('button', { name: 'Filter' });
    this.printButton = page.getByRole('button', { name: 'Print' });
    this.table = page.locator('table');
    this.tableRows = page.locator('table tr');
    this.paginationInfo = page.locator('text=Showing 1 to').first();
  }

  async goto() {
    await this.page.goto('/shops');
  }

  async search(term: string) {
    await this.searchInput.fill(term);
  }
}
