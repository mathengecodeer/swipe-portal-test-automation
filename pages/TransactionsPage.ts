import { Page, Locator } from '@playwright/test';

export class TransactionsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly totalStat: Locator;
  readonly successfulStat: Locator;
  readonly failedStat: Locator;
  readonly allTab: Locator;
  readonly successfulTab: Locator;
  readonly failedTab: Locator;
  readonly searchInput: Locator;
  readonly downloadCsvButton: Locator;
  readonly table: Locator;
  readonly tableRows: Locator;
  readonly paginationInfo: Locator;
  readonly quickActionsButton: Locator;
  readonly addActionButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Transactions' });
    this.totalStat = page.locator('span').filter({ hasText: 'Total:' }).locator('..');
    this.successfulStat = page.locator('span').filter({ hasText: 'Successful:' }).locator('..');
    this.failedStat = page.locator('span').filter({ hasText: 'Failed:' }).locator('..');
    this.allTab = page.getByRole('button', { name: /All Transactions/ });
    this.successfulTab = page.getByRole('button', { name: /Successful Transactions/ });
    this.failedTab = page.getByRole('button', { name: /Failed Transactions/ });
    this.searchInput = page.getByPlaceholder('Search transactions...');
    this.downloadCsvButton = page.getByRole('button', { name: 'Download CSV' });
    this.table = page.locator('table');
    this.tableRows = page.locator('table tr');
    this.paginationInfo = page.locator('text=1 - ').first();
    this.quickActionsButton = page.getByRole('button', { name: 'Open quick actions' });
    this.addActionButton = page.getByRole('button', { name: 'Add Action' });
  }

  async goto() {
    await this.page.goto('/transactions');
  }

  async openQuickActions() {
    await this.quickActionsButton.click();
    await this.addActionButton.waitFor({ state: 'visible' });
  }

  async getDownloadPdfButtons(): Promise<Locator[]> {
    return this.page.getByRole('button', { name: /Download PDF receipt/ }).all();
  }

  async getPrintThermalButtons(): Promise<Locator[]> {
    return this.page.getByRole('button', { name: /Print thermal receipt/ }).all();
  }
}
