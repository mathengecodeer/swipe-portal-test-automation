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

  // --- Step 1 completion + Step 2 navigation ---

  test('User Shop dropdown is visible in modal', async () => {
    await usersPage.openAddUserModal();
    await expect(usersPage.userShopCombobox).toBeVisible();
  });

  test('Next button enables when all Step 1 fields including User Shop are filled', async () => {
    await usersPage.fillStep1Complete();
    await expect(usersPage.nextButton).toBeEnabled();
  });

  test('completing Step 1 and clicking Next shows Step 2', async () => {
    await usersPage.navigateToStep2();
    await expect(usersPage.step2Heading).toBeVisible();
  });

  test('Step 2 shows a Back button to return to Step 1', async () => {
    await usersPage.navigateToStep2();
    await expect(usersPage.backButton).toBeVisible();
  });

});
