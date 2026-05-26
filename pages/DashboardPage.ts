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
    // Use h3 text filter — getByRole('heading') mismatches the & entity in this portal
    this.cashInOutCard = page.locator('h3').filter({ hasText: 'Cash In' });
    this.agentToAgentCard = page.locator('h3').filter({ hasText: 'Agent to Agent Services' });
    this.recentTransactionsTable = page.locator('section, div').filter({ hasText: 'Recent Transactions' }).first();
    this.viewAllTransactionsButton = page.getByRole('button', { name: 'View All Transactions' });
    this.shopSelector = page.locator('button').filter({ hasText: /shop/i }).first();
    this.currencySelector = page.getByText(/\bKES\b|\bSSP\b|\bUGX\b|\bTZS\b/).first();
    this.terminalSelector = page.getByText(/^\d{3,}$/).first();
  }

  async goto() {
    await this.page.goto('/dashboard');
  }

  /** Move the real mouse cursor to the centre of a service card to trigger its hover menu. */
  private async mouseOverCard(cardHeading: Locator) {
    // Walk up to the .group ancestor card container
    const card = cardHeading.locator('xpath=ancestor::div[contains(@class,"group")]');
    const box = await card.boundingBox();
    if (!box) throw new Error('Could not get bounding box for service card');
    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  }

  async hoverCashInOutCard() {
    await this.mouseOverCard(this.cashInOutCard);
  }

  async hoverAgentToAgentCard() {
    await this.mouseOverCard(this.agentToAgentCard);
  }
}
