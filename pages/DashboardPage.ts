import { Page, Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly moneyInCard: Locator;
  readonly moneyOutCard: Locator;
  readonly txCountCard: Locator;
  readonly depositNowButton: Locator;
  readonly withdrawNowButton: Locator;
  readonly viewAllButton: Locator;
  readonly cashInOutCard: Locator;
  readonly billPaymentsCard: Locator;
  readonly agentToAgentCard: Locator;
  readonly recentTransactionsTable: Locator;
  readonly viewAllTransactionsButton: Locator;
  readonly shopSelector: Locator;
  readonly currencySelector: Locator;
  readonly terminalSelector: Locator;

  constructor(page: Page) {
    this.page = page;
    this.moneyInCard = page.locator('p').filter({ hasText: 'Money In' }).locator('..');
    this.moneyOutCard = page.locator('p').filter({ hasText: 'Money Out' }).locator('..');
    this.txCountCard = page.locator('p').filter({ hasText: 'Total Transaction Count' }).locator('..');
    this.depositNowButton = page.getByRole('button', { name: 'Deposit Now' });
    this.withdrawNowButton = page.getByRole('button', { name: 'Withdraw Now' });
    this.viewAllButton = page.getByRole('button', { name: 'View All' });
    this.cashInOutCard = page.getByRole('heading', { name: /Cash In.*Out Services/i }).locator('..');
    this.billPaymentsCard = page.getByRole('heading', { name: 'Bill Payments' }).locator('..');
    this.agentToAgentCard = page.getByRole('heading', { name: 'Agent to Agent Services' }).locator('..');
    this.recentTransactionsTable = page.locator('section, div').filter({ hasText: 'Recent Transactions' }).first();
    this.viewAllTransactionsButton = page.getByRole('button', { name: 'View All Transactions' });
    this.shopSelector = page.locator('button').filter({ hasText: /shop/i }).first();
    this.currencySelector = page.getByText(/\bKES\b|\bSSP\b|\bUGX\b|\bTZS\b/).first();
    this.terminalSelector = page.getByText(/^\d{3,}$/).first();
  }

  async goto() {
    await this.page.goto('/dashboard');
  }
}
