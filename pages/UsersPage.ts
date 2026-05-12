import { Page, Locator } from '@playwright/test';

export class UsersPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly totalUsersStat: Locator;
  readonly activeUsersTab: Locator;
  readonly inactiveUsersTab: Locator;
  readonly addNewUserButton: Locator;
  readonly searchInput: Locator;
  readonly filterButton: Locator;
  readonly printButton: Locator;
  readonly table: Locator;
  readonly tableRows: Locator;
  readonly paginationInfo: Locator;
  readonly modalHeading: Locator;
  readonly nationalIdInput: Locator;
  readonly phoneInput: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly portalCheckbox: Locator;
  readonly ussdCheckbox: Locator;
  readonly mobileCheckbox: Locator;
  readonly nextButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'User Management' });
    this.totalUsersStat = page.locator('span').filter({ hasText: 'Total Users:' }).locator('..');
    this.activeUsersTab = page.getByRole('button', { name: /Active Users/ });
    this.inactiveUsersTab = page.getByRole('button', { name: /Inactive Users/ });
    this.addNewUserButton = page.getByRole('button', { name: /Add New User/ });
    this.searchInput = page.getByPlaceholder('Search users...');
    this.filterButton = page.getByRole('button', { name: 'Filter' });
    this.printButton = page.getByRole('button', { name: 'Print' });
    this.table = page.locator('table');
    this.tableRows = page.locator('table tr');
    this.paginationInfo = page.locator('text=1 - ').first();
    this.modalHeading = page.getByRole('heading', { name: 'Create Teller' });
    this.nationalIdInput = page.getByPlaceholder('Enter National ID');
    this.phoneInput = page.getByPlaceholder('Enter phone number');
    this.firstNameInput = page.getByPlaceholder('Enter First Name');
    this.lastNameInput = page.getByPlaceholder('Enter Last Name');
    this.emailInput = page.getByPlaceholder('Enter Email Address');
    this.portalCheckbox = page.getByRole('checkbox').nth(0);
    this.ussdCheckbox = page.getByRole('checkbox').nth(1);
    this.mobileCheckbox = page.getByRole('checkbox').nth(2);
    this.nextButton = page.getByRole('button', { name: /Next/ });
  }

  async goto() {
    await this.page.goto('/users');
  }

  async openAddUserModal() {
    await this.addNewUserButton.click();
    await this.modalHeading.waitFor({ state: 'visible' });
  }

  async openRowActionsMenu(rowIndex: number) {
    const row = this.page.locator('table tbody tr').nth(rowIndex);
    await row.getByRole('button').last().click();
  }
}
