import { test, expect } from '@playwright/test';
import { UsersPage } from '../../pages/UsersPage';

test.describe('Users', () => {
  let usersPage: UsersPage;

  test.beforeEach(async ({ page }) => {
    usersPage = new UsersPage(page);
    await usersPage.goto();
  });

  test('users page loads with correct heading', async () => {
    await expect(usersPage.heading).toBeVisible();
  });

  test('total users stat is displayed', async () => {
    await expect(usersPage.totalUsersStat).toContainText('Total Users:');
  });

  test('active users tab is visible by default', async () => {
    await expect(usersPage.activeUsersTab).toBeVisible();
  });

  test('inactive users tab is visible', async () => {
    await expect(usersPage.inactiveUsersTab).toBeVisible();
  });

  test('switching to inactive tab does not crash the page', async ({ page }) => {
    await usersPage.inactiveUsersTab.click();
    await expect(page).toHaveURL(/\/users/);
    await expect(usersPage.heading).toBeVisible();
  });

  test('table renders with required columns', async ({ page }) => {
    for (const col of ['Full Name', 'User Name', 'Phone Number', 'Shop Name', 'User Group', 'Deposit Limit', 'Withdrawal Limit', 'Status']) {
      await expect(page.getByRole('columnheader', { name: col })).toBeVisible();
    }
  });

  test('table has at least one data row', async () => {
    await usersPage.table.waitFor({ state: 'visible' });
    await usersPage.page.waitForLoadState('networkidle');
    const count = await usersPage.tableRows.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('search input accepts text', async () => {
    await usersPage.searchInput.fill('Anthony');
    await expect(usersPage.searchInput).toHaveValue('Anthony');
  });

  test('Add New User opens Create Teller modal', async () => {
    await usersPage.openAddUserModal();
    await expect(usersPage.modalHeading).toBeVisible();
  });

  test('modal Step 1 shows all required fields', async () => {
    await usersPage.openAddUserModal();
    await expect(usersPage.nationalIdInput).toBeVisible();
    await expect(usersPage.phoneInput).toBeVisible();
    await expect(usersPage.firstNameInput).toBeVisible();
    await expect(usersPage.lastNameInput).toBeVisible();
    await expect(usersPage.emailInput).toBeVisible();
  });

  test('modal Next button is disabled when fields are empty', async () => {
    await usersPage.openAddUserModal();
    await expect(usersPage.nextButton).toBeDisabled();
  });

  test('Portal channel access is checked by default', async () => {
    await usersPage.openAddUserModal();
    await expect(usersPage.portalCheckbox).toBeChecked();
  });

  test('USSD and Mobile checkboxes are unchecked by default', async () => {
    await usersPage.openAddUserModal();
    await expect(usersPage.ussdCheckbox).not.toBeChecked();
    await expect(usersPage.mobileCheckbox).not.toBeChecked();
  });

  test('row actions menu shows View Details Edit User Deactivate', async ({ page }) => {
    await usersPage.table.waitFor({ state: 'visible' });
    await usersPage.page.waitForLoadState('networkidle');
    await usersPage.openRowActionsMenu(0);
    await expect(page.getByRole('button', { name: /View Details/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Edit User/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Deactivate/ })).toBeVisible();
  });

  test('pagination shows record count', async () => {
    await expect(usersPage.paginationInfo).toBeVisible();
  });
});
