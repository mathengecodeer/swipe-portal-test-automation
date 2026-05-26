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
  readonly userShopCombobox: Locator;
  readonly step2Heading: Locator;
  readonly backButton: Locator;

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
    // Target the "Select Shop" combobox by data-placeholder — the pagination
    // combobox ("10") on the same page also has role="combobox" but lacks that attr.
    this.userShopCombobox = page.locator('button[role="combobox"][data-placeholder]');
    this.step2Heading = page.locator('p').filter({ hasText: /Step 2 of 2/ });
    // Step 2 back navigation: the modal has no role="dialog". The back arrow
    // button is a sibling of the title wrapper div under the same parent.
    // h2 "Create Teller" → ancestor div[1] (title wrapper) → ancestor div[2]
    // (header row) → its direct button child = the back arrow.
    this.backButton = page.locator('h2').filter({ hasText: 'Create Teller' }).locator('xpath=ancestor::div[2]/button');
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

  async selectFirstShop() {
    await this.userShopCombobox.click();
    const listbox = this.page.locator('[role="listbox"]');
    await listbox.waitFor({ state: 'visible', timeout: 10000 });
    // Options are div[role="option"] inside the listbox (not data-radix-select-item)
    await listbox.locator('[role="option"]').first().click();
    // Confirm the dropdown closed before continuing
    await listbox.waitFor({ state: 'hidden', timeout: 5000 });
  }

  async fillStep1Complete() {
    await this.openAddUserModal();
    await this.nationalIdInput.fill('123456789');
    await this.phoneInput.fill('912345678'); // SS format: 9 digits after +211
    await this.firstNameInput.fill('Test');
    await this.lastNameInput.fill('Teller');
    await this.emailInput.fill('test.teller@example.com');
    await this.selectFirstShop();
  }

  async navigateToStep2() {
    await this.fillStep1Complete();
    await this.nextButton.click();
    await this.step2Heading.waitFor({ state: 'visible' });
  }
}
