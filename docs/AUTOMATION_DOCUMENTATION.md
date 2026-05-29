# KCB Swipe Agent Portal — E2E Automation Documentation

**Project:** Swipe Portal Test Automation
**Portal URL:** https://swipe-portal.pestoe.com
**Stack:** Playwright · TypeScript · Node.js
**Test Count:** 60 tests across 5 spec files
**Status:** All 60 tests passing

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Setup and Installation](#4-setup-and-installation)
5. [Environment Configuration](#5-environment-configuration)
6. [How Authentication Works](#6-how-authentication-works)
7. [Playwright Configuration](#7-playwright-configuration)
8. [Page Object Model](#8-page-object-model)
   - [LoginPage](#loginpage)
   - [DashboardPage](#dashboardpage)
   - [ShopsPage](#shopspage)
   - [UsersPage](#userspage)
   - [TransactionsPage](#transactionspage)
9. [Test Specifications](#9-test-specifications)
   - [Login Tests](#login-tests-9-tests)
   - [Dashboard Tests](#dashboard-tests-13-tests)
   - [Shops Tests](#shops-tests-8-tests)
   - [Users Tests](#users-tests-11-tests)
   - [Transactions Tests](#transactions-tests-13-tests)
10. [Running the Tests](#10-running-the-tests)
11. [Understanding Test Results](#11-understanding-test-results)
12. [Known Limitations and Design Decisions](#12-known-limitations-and-design-decisions)
13. [Troubleshooting](#13-troubleshooting)

---

## 1. Project Overview

This suite provides automated end-to-end (E2E) test coverage for the **KCB Swipe Agent Portal**, a Vue.js single-page application (SPA) used by KCB banking agents to manage shops, users, and financial transactions (deposits, withdrawals, bill payments, agent-to-agent transfers).

The automation validates that:
- The login page functions correctly across all interaction states
- The dashboard renders all key UI components and navigates correctly
- The Shops, Users, and Transactions pages load with the correct structure
- Core UI interactions (tabs, search inputs, modals, action buttons) work as expected

The suite is designed to run in **CI/CD pipelines** or locally on a developer's machine with a single command.

---

## 2. Technology Stack

| Package | Version | Purpose |
|---|---|---|
| `@playwright/test` | ^1.60.0 | Browser automation framework and test runner |
| `typescript` | ^6.0.3 | Static typing for all test and page files |
| `dotenv` | ^17.4.2 | Load environment variables (credentials, portal URL) from `.env` |
| Chromium | Bundled with Playwright | Headless browser engine used to run all tests |

---

## 3. Project Structure

```
Swipe_Portal/
│
├── .env                              # Environment variables (never committed)
│
├── .auth/
│   └── session.json                  # Saved browser auth state (auto-generated)
│
├── global-setup.ts                   # Runs once before all tests — logs in and saves session
├── playwright.config.ts              # Global Playwright configuration
├── package.json                      # Project dependencies and npm scripts
├── tsconfig.json                     # TypeScript compiler settings
│
├── pages/                            # Page Object Model classes
│   ├── LoginPage.ts                  # /login page
│   ├── DashboardPage.ts              # /dashboard page
│   ├── ShopsPage.ts                  # /shops page
│   ├── UsersPage.ts                  # /users page
│   └── TransactionsPage.ts           # /transactions page
│
├── tests/                            # Test specifications
│   ├── auth/
│   │   └── login.spec.ts             # 9 login page tests
│   ├── dashboard/
│   │   └── dashboard.spec.ts         # 15 dashboard tests
│   ├── shops/
│   │   └── shops.spec.ts             # 8 shops page tests
│   ├── users/
│   │   └── users.spec.ts             # 15 users page tests
│   └── transactions/
│       └── transactions.spec.ts      # 13 transactions page tests
│
├── docs/
│   └── AUTOMATION_DOCUMENTATION.md   # This file
│
└── test-results/                     # Auto-generated: screenshots, videos, traces on failure
```

---

## 4. Setup and Installation

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher

### Steps

```bash
# 1. Clone or navigate to the project directory
cd Swipe_Portal

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install chromium

# 4. Create your .env file (see Section 5)

# 5. Run the tests
npm test
```

---

## 5. Environment Configuration

Create a `.env` file in the project root with the following variables:

```env
PORTAL_URL=https://swipe-portal.pestoe.com
PORTAL_USER_ID=your_agent_user_id
PORTAL_PASSWORD=your_agent_password
```

| Variable | Description |
|---|---|
| `PORTAL_URL` | Base URL of the portal. Used by `global-setup.ts` and all page navigations. |
| `PORTAL_USER_ID` | The User ID of the agent account used for testing. |
| `PORTAL_PASSWORD` | The password for the agent account. |

> **Security note:** Never commit the `.env` file to version control. It is listed in `.gitignore`. Credentials should be stored as CI/CD secrets in your pipeline environment (e.g., GitHub Actions secrets, GitLab CI variables).

---

## 6. How Authentication Works

### The Challenge

The portal uses **JWT-based authentication** stored in browser `localStorage`. Tokens expire after **10 minutes**. If each test logged in independently, the suite would be slow and risk creating multiple server sessions, with later sessions invalidating earlier ones.

Additionally, the portal's `/api/v1/countries/tenant-codes` backend endpoint intermittently returns `502 Bad Gateway`, which prevents the tenant dropdown from populating and blocks login entirely.

### The Solution: One Login, Shared Session

#### `global-setup.ts`

This file runs **once before the entire test suite** begins. It:

1. Launches a headless Chromium browser
2. **Intercepts** the `tenant-codes` API request and returns a mocked response, bypassing the unreliable backend:
   ```json
   { "status": "00", "data": ["KE", "BI", "TZ", "UG", "SS", "CD"] }
   ```
3. Navigates to `/login`
4. Waits for the Vue component's async `mounted()` hook to populate the tenant dropdown
5. Selects **South Sudan** (5th item, index 4, in the mocked response order)
6. Fills in credentials from `.env` and clicks Login
7. Waits for the URL to change away from `/login`, confirming successful authentication
8. Saves the entire browser state (localStorage JWT + cookies) to `.auth/session.json`
9. Closes the browser

All 45 e2e tests then reuse this saved session state, requiring no additional logins.

#### Session Storage Format

`session.json` captures the complete browser origin state:

```json
{
  "cookies": [],
  "origins": [
    {
      "origin": "https://swipe-portal.pestoe.com",
      "localStorage": [
        { "name": "auth_token", "value": "eyJ..." }
      ]
    }
  ]
}
```

### Test Project Order

The `playwright.config.ts` defines two test projects with an enforced execution order:

```
┌─────────────────────────────────────────────┐
│  global-setup.ts  →  saves .auth/session.json │
└─────────────────────────┬───────────────────┘
                          │
              ┌───────────▼────────────┐
              │  Project: e2e          │
              │  (dashboard, shops,    │
              │   users, transactions) │
              │  Uses: session.json    │
              └───────────┬────────────┘
                          │ completes first
              ┌───────────▼────────────┐
              │  Project: auth         │
              │  (login page tests)    │
              │  Uses: empty session   │
              └────────────────────────┘
```

The `auth` project runs **last** (after `e2e` completes) using `dependencies: ['e2e']`. This prevents login tests from creating a new server session that could invalidate the shared token while e2e tests are still running.

---

## 7. Playwright Configuration

File: `playwright.config.ts`

| Setting | Value | Reason |
|---|---|---|
| `testDir` | `./tests` | All spec files live here |
| `timeout` | 30,000 ms | Per-test timeout |
| `expect.timeout` | 10,000 ms | Per-assertion timeout |
| `retries` | 1 | Each failing test gets one retry before being marked failed |
| `workers` | 1 | Sequential execution — the portal uses single-session auth |
| `headless` | true | Runs without a visible browser window |
| `screenshot` | `only-on-failure` | Captures a screenshot when a test fails |
| `video` | `retain-on-failure` | Records the browser session only for failed tests |
| `trace` | `retain-on-failure` | Captures a Playwright trace (network, DOM, screenshots) for failed tests |

### Projects

```typescript
projects: [
  {
    name: 'e2e',
    testMatch: ['tests/dashboard/**', 'tests/shops/**',
                'tests/users/**', 'tests/transactions/**'],
    use: { ...devices['Desktop Chrome'] },
  },
  {
    name: 'auth',
    testMatch: 'tests/auth/**',
    dependencies: ['e2e'],   // always runs last
    use: { ...devices['Desktop Chrome'] },
  },
],
```

---

## 8. Page Object Model

The **Page Object Model (POM)** pattern separates test logic from UI interaction logic. Each page of the portal has a corresponding TypeScript class in the `pages/` directory. Tests import these classes and interact with the UI through their methods — no raw selectors appear in spec files.

### `LoginPage`

File: `pages/LoginPage.ts`
Route: `/login`

**Locators**

| Property | Selector Strategy | Element |
|---|---|---|
| `userIdInput` | `getByRole('textbox', { name: 'User ID' })` | User ID text field |
| `passwordInput` | `getByRole('textbox', { name: 'Password' })` | Password text field |
| `passwordToggle` | `getByRole('button', { name: 'Toggle password visibility' })` | Eye icon button |
| `loginButton` | `getByRole('button', { name: 'Login' })` | Login submit button |
| `forgotPasswordLink` | `getByRole('link', { name: 'Forgot password?' })` | Forgot password link |
| `securityTipsButton` | `getByRole('button', { name: 'Show security tips' })` | Security tips button |
| `footerText` | `locator('p').filter({ hasText: 'KCB Agent' })` | Footer copyright paragraph |

**Methods**

| Method | Description |
|---|---|
| `goto()` | Navigates to `/login` |
| `selectTenant(name)` | Clicks the country flag button, waits for options to load, clicks the named option |
| `login(userId, password)` | Fills both credential fields and clicks Login |
| `loginAsSouthSudan(userId, password)` | Selects South Sudan tenant, logs in, waits for redirect to `/dashboard` |

---

### `DashboardPage`

File: `pages/DashboardPage.ts`
Route: `/dashboard`

**Locators**

| Property | Selector Strategy | Element |
|---|---|---|
| `moneyInCard` | `locator('p').filter({ hasText: 'Money In' }).locator('..')` | Money In KPI card |
| `moneyOutCard` | `locator('p').filter({ hasText: 'Money Out' }).locator('..')` | Money Out KPI card |
| `txCountCard` | `locator('p').filter({ hasText: 'Total Transaction Count' }).locator('..')` | Transaction Count KPI card |
| `depositNowButton` | `getByRole('button', { name: 'Deposit Now' })` | Deposit action button |
| `withdrawNowButton` | `getByRole('button', { name: 'Withdraw Now' })` | Withdraw action button |
| `viewAllTransactionsButton` | `getByRole('button', { name: 'View All Transactions' })` | View All link on KPI card |
| `cashInOutCard` | `locator('h3').filter({ hasText: 'Cash In' })` | Cash In & Out Services card heading |
| `agentToAgentCard` | `locator('h3').filter({ hasText: 'Agent to Agent Services' })` | Agent to Agent Services card heading |
| `recentTransactionsTable` | `locator('section, div').filter({ hasText: 'Recent Transactions' }).first()` | Recent Transactions section container |
| `shopSelector` | `locator('button').filter({ hasText: /shop/i }).first()` | Header shop dropdown button |
| `currencySelector` | `getByText(/\bKES\b|\bSSP\b|\bUGX\b|\bTZS\b/).first()` | Any currency code visible on page |
| `terminalSelector` | `getByText(/^\d{3,}$/).first()` | Terminal/account number (3+ digits) |

**Methods**

| Method | Description |
|---|---|
| `goto()` | Navigates to `/dashboard` |
| `hoverCashInOutCard()` | Moves mouse to centre of Cash In & Out card to trigger hover menu |
| `hoverAgentToAgentCard()` | Moves mouse to centre of Agent to Agent card to trigger hover menu |

> **Implementation note:** Hover menus are triggered by real mouse movement (`page.mouse.move`) to the computed centre of the `.group` CSS ancestor, not a simple `.hover()` call. Playwright's built-in hover was insufficient for these CSS `:hover` menus.

---

### `ShopsPage`

File: `pages/ShopsPage.ts`
Route: `/shops`

**Locators**

| Property | Selector Strategy | Element |
|---|---|---|
| `heading` | `getByRole('heading', { name: 'User Shops' })` | Page heading |
| `totalShopsStat` | `locator('span').filter({ hasText: 'Total Shops:' }).locator('..')` | Total Shops stat chip |
| `activeLocationsStat` | `locator('span').filter({ hasText: 'Active Locations:' }).locator('..')` | Active Locations stat chip |
| `searchInput` | `getByPlaceholder('Search shops...')` | Search text field |
| `filterButton` | `getByRole('button', { name: 'Filter' })` | Filter button |
| `printButton` | `getByRole('button', { name: 'Print' })` | Print button |
| `table` | `locator('table')` | Main data table |
| `tableRows` | `locator('table tr')` | All table rows (header + data) |

**Methods**

| Method | Description |
|---|---|
| `goto()` | Navigates to `/shops` |
| `search(term)` | Fills the search input with the given term |

---

### `UsersPage`

File: `pages/UsersPage.ts`
Route: `/users`

**Locators**

| Property | Selector Strategy | Element |
|---|---|---|
| `heading` | `getByRole('heading', { name: 'User Management' })` | Page heading |
| `totalUsersStat` | `locator('span').filter({ hasText: 'Total Users:' }).locator('..')` | Total Users stat chip |
| `activeUsersTab` | `getByRole('button', { name: /Active Users/ })` | Active Users tab |
| `inactiveUsersTab` | `getByRole('button', { name: /Inactive Users/ })` | Inactive Users tab |
| `addNewUserButton` | `getByRole('button', { name: /Add New User/ })` | Add New User button |
| `searchInput` | `getByPlaceholder('Search users...')` | Search text field |
| `filterButton` | `getByRole('button', { name: 'Filter' })` | Filter button |
| `printButton` | `getByRole('button', { name: 'Print' })` | Print button |
| `table` | `locator('table')` | Main data table |
| `tableRows` | `locator('table tr')` | All table rows |
| `modalHeading` | `getByRole('heading', { name: 'Create Teller' })` | Create Teller modal heading |
| `nationalIdInput` | `getByPlaceholder('Enter National ID')` | National ID field in modal |
| `phoneInput` | `getByPlaceholder('Enter phone number')` | Phone field in modal |
| `firstNameInput` | `getByPlaceholder('Enter First Name')` | First Name field in modal |
| `lastNameInput` | `getByPlaceholder('Enter Last Name')` | Last Name field in modal |
| `emailInput` | `getByPlaceholder('Enter Email Address')` | Email field in modal |
| `portalCheckbox` | `getByRole('checkbox').nth(0)` | Portal channel checkbox |
| `ussdCheckbox` | `getByRole('checkbox').nth(1)` | USSD channel checkbox |
| `mobileCheckbox` | `getByRole('checkbox').nth(2)` | Mobile channel checkbox |
| `nextButton` | `getByRole('button', { name: /Next/ })` | Next button in modal wizard |
| `userShopCombobox` | `locator('button[role="combobox"][data-placeholder]')` | Select Shop combobox (targeted by `data-placeholder` to distinguish from pagination combobox) |
| `step2Heading` | `locator('p').filter({ hasText: /Step 2 of 2/ })` | "Step 2 of 2" label visible after advancing |
| `backButton` | XPath from `h2 "Create Teller"` → 2 ancestor divs → sibling button | Back arrow in modal header |

**Methods**

| Method | Description |
|---|---|
| `goto()` | Navigates to `/users` |
| `openAddUserModal()` | Clicks Add New User and waits for the Create Teller modal to appear |
| `openRowActionsMenu(rowIndex)` | Clicks the action button on the specified table row (0-indexed) |
| `selectFirstShop()` | Opens the shop combobox and selects the first available option; waits for dropdown to close |
| `fillStep1Complete()` | Opens modal and fills all Step 1 fields (National ID, Phone, First/Last Name, Email, Shop) |
| `navigateToStep2()` | Calls `fillStep1Complete()`, clicks Next, and waits for Step 2 heading to appear |

---

### `TransactionsPage`

File: `pages/TransactionsPage.ts`
Route: `/transactions`

**Locators**

| Property | Selector Strategy | Element |
|---|---|---|
| `heading` | `getByRole('heading', { name: 'Transactions' })` | Page heading |
| `totalStat` | `locator('span').filter({ hasText: 'Total:' }).locator('..')` | Total transactions stat chip |
| `successfulStat` | `locator('span').filter({ hasText: 'Successful:' }).locator('..')` | Successful transactions stat chip |
| `failedStat` | `locator('span').filter({ hasText: 'Failed:' }).locator('..')` | Failed transactions stat chip |
| `allTab` | `getByRole('button', { name: /All Transactions/ })` | All Transactions tab |
| `successfulTab` | `getByRole('button', { name: /Successful Transactions/ })` | Successful Transactions tab |
| `failedTab` | `getByRole('button', { name: /Failed Transactions/ })` | Failed Transactions tab |
| `searchInput` | `getByPlaceholder('Search transactions...')` | Search text field |
| `downloadCsvButton` | `getByRole('button', { name: 'Download CSV' })` | Download CSV button |
| `table` | `locator('table')` | Main data table |
| `tableRows` | `locator('table tr')` | All table rows |
| `quickActionsButton` | `getByRole('button', { name: 'Open quick actions' })` | Quick Actions floating button |
| `addActionButton` | `getByRole('button', { name: 'Add Action' })` | Add Action button inside Quick Actions panel |

**Methods**

| Method | Description |
|---|---|
| `goto()` | Navigates to `/transactions` |
| `openQuickActions()` | Clicks Quick Actions FAB and waits for Add Action button to appear |
| `getDownloadPdfButtons()` | Returns all "Download PDF receipt" buttons visible in the table |
| `getPrintThermalButtons()` | Returns all "Print thermal receipt" buttons visible in the table |

---

## 9. Test Specifications

### Login Tests (9 tests)

File: `tests/auth/login.spec.ts`

These tests run against the login page with **no pre-existing session**. The tenant-codes API is mocked in `beforeEach` to ensure the tenant dropdown populates reliably.

| # | Test Name | What It Checks |
|---|---|---|
| 1 | login page loads with correct heading | `Login to your account` heading is visible |
| 2 | login button is disabled when fields are empty | Login button has `disabled` attribute on page load |
| 3 | login button enables when both fields are filled | Login button becomes enabled after filling User ID and Password |
| 4 | password field toggles visibility | Eye icon toggles `type="password"` ↔ `type="text"` (checked twice) |
| 5 | tenant dropdown contains all 6 countries | All 6 tenant options visible: Kenya, Burundi, Tanzania, Uganda, South Sudan, CD |
| 6 | successful login with South Sudan tenant redirects to dashboard | Full login flow → URL becomes `/dashboard` |
| 7 | footer shows portal version text | Footer contains `KCB Agent` and `Portal v` |
| 8 | forgot password link is present | Forgot password link is visible on the page |
| 9 | login with wrong password stays on login page | Submitting wrong credentials keeps URL on `/login` |

---

### Dashboard Tests (15 tests)

File: `tests/dashboard/dashboard.spec.ts`

Each test navigates to `/dashboard` in `beforeEach` using the saved session.

| # | Test Name | What It Checks |
|---|---|---|
| 1 | dashboard loads at /dashboard | URL matches `/dashboard` after navigation |
| 2 | Money In stats card is visible | KPI card with "Money In" label is rendered |
| 3 | Money Out stats card is visible | KPI card with "Money Out" label is rendered |
| 4 | Total Transaction Count card is visible | KPI card with "Total Transaction Count" label is rendered |
| 5 | Deposit Now button is visible | Deposit Now action button is visible |
| 6 | Withdraw Now button is visible | Withdraw Now action button is visible |
| 7 | Agent to Agent Services card is visible | Agent to Agent Services heading and card are visible |
| 8 | Recent Transactions section is visible | The Recent Transactions section container renders |
| 9 | View All Transactions navigates to /transactions | Clicking View All Transactions button navigates to `/transactions` |
| 10 | header shows shop name | The shop selector button is visible in the header |
| 11 | header shows currency selector | A currency code (KES, SSP, UGX, etc.) is visible on the page |
| 12 | header shows terminal selector | A 3+ digit number (terminal/account ID) is visible on the page |
| 13 | Cash In & Out Services card is visible | Card renders on the dashboard |
| 14 | Cash In & Out hover reveals all service buttons | 9 service buttons appear: Cash Deposit, Cash Withdrawal, Lipa Karo, Send Money, Vooma, M-Pesa Sale, Service Payments, Get Money, Account Opening |
| 15 | Agent to Agent hover reveals service buttons | 4 service buttons appear: Agent Balance Enquiry, Agent Reports, Agent to Agent Deposit, Agent to Agent Withdrawal |

---

### Shops Tests (8 tests)

File: `tests/shops/shops.spec.ts`

Each test navigates to `/shops` in `beforeEach` using the saved session.

| # | Test Name | What It Checks |
|---|---|---|
| 1 | shops page loads with correct heading | `User Shops` heading is visible |
| 2 | total shops stat is displayed | Stat chip containing `Total Shops:` is visible |
| 3 | active locations stat is displayed | Stat chip containing `Active Locations:` is visible |
| 4 | table renders with required columns | All 6 column headers visible: Shop Name, Shop Location, Shop Agent Name, Shop Float Account, Shop Commission Account, Shop Fee Group Name |
| 5 | table has at least one data row | `table tr` count ≥ 2 (header row + at least one body row or empty-state row) |
| 6 | search input accepts text | Typing `SSD` in search input retains the value |
| 7 | filter button is visible | Filter button is present |
| 8 | print button is visible | Print button is present |

---

### Users Tests (15 tests)

File: `tests/users/users.spec.ts`

Each test navigates to `/users` in `beforeEach` using the saved session.

| # | Test Name | What It Checks |
|---|---|---|
| 1 | users page loads with correct heading | `User Management` heading is visible |
| 2 | total users stat is displayed | Stat chip containing `Total Users:` is visible |
| 3 | active users tab is visible by default | Active Users tab button is present |
| 4 | inactive users tab is visible | Inactive Users tab button is present |
| 5 | switching to inactive tab does not crash the page | Clicking Inactive Users tab keeps URL on `/users` and heading is still visible |
| 6 | search input accepts text | Typing `Anthony` in search input retains the value |
| 7 | Add New User opens Create Teller modal | Clicking Add New User shows the Create Teller modal heading |
| 8 | modal Step 1 shows all required fields | National ID, Phone, First Name, Last Name, Email inputs are all visible |
| 9 | modal Next button is disabled when fields are empty | Next button is disabled before any modal fields are filled |
| 10 | Portal channel access is checked by default | Portal checkbox is pre-checked when modal opens |
| 11 | USSD and Mobile checkboxes are unchecked by default | USSD and Mobile checkboxes are unchecked by default |
| 12 | User Shop dropdown is visible in modal | The Select Shop combobox is visible in Step 1 |
| 13 | Next button enables when all Step 1 fields including User Shop are filled | Button re-enables only after all 5 fields + shop selection are complete |
| 14 | Completing Step 1 and clicking Next shows Step 2 | "Step 2 of 2" label becomes visible |
| 15 | Step 2 shows a Back button to return to Step 1 | Back arrow button is visible in the modal header |

---

### Transactions Tests (13 tests)

File: `tests/transactions/transactions.spec.ts`

Each test navigates to `/transactions` in `beforeEach` using the saved session.

| # | Test Name | What It Checks |
|---|---|---|
| 1 | transactions page loads with correct heading | `Transactions` heading is visible |
| 2 | total stat is displayed | Stat chip containing `Total:` is visible |
| 3 | successful stat is displayed | Stat chip containing `Successful:` is visible |
| 4 | failed stat is displayed | Stat chip containing `Failed:` is visible |
| 5 | All Transactions tab is visible | All Transactions tab button is visible |
| 6 | switching to Successful tab does not crash the page | Clicking Successful Transactions tab keeps URL on `/transactions` |
| 7 | switching to Failed tab does not crash the page | Clicking Failed Transactions tab keeps URL on `/transactions` |
| 8 | table renders with required columns | All 9 column headers visible: Transaction Code, Agent Name, Amount, Shop Name, Type, Status, Source, Date, Teller |
| 9 | table has at least one data row | `table tr` count ≥ 2 (header row + body row or empty-state row) |
| 10 | search input accepts text | Typing `SZAA` in search input retains the value |
| 11 | Download CSV button is visible | Download CSV button is present |
| 12 | Quick Actions FAB opens panel with Add Action button | Clicking the Quick Actions floating button reveals the Add Action button |
| 13 | Quick Actions FAB button is visible on transactions page | The Quick Actions FAB is visible on the page |

---

## 10. Running the Tests

### Run the Full Suite

```bash
npm test
# or
npx playwright test
```

### Run a Specific Project

```bash
# Only e2e tests (dashboard, shops, users, transactions)
npx playwright test --project=e2e

# Only auth/login tests
npx playwright test --project=auth
```

### Run a Specific Spec File

```bash
npx playwright test tests/dashboard/dashboard.spec.ts
npx playwright test tests/auth/login.spec.ts
```

### Run a Specific Test by Name

```bash
npx playwright test --grep "login page loads"
npx playwright test --grep "header shows shop name"
```

### Run with a Visible Browser (Headed Mode)

```bash
npm run test:headed
# or
npx playwright test --headed
```

### Open the Interactive UI Mode

```bash
npm run test:ui
# or
npx playwright test --ui
```

---

## 11. Understanding Test Results

### Console Output

Each test prints a `✓` (pass) or `✘` (fail) with its duration:

```
✓   1 [e2e] › tests/dashboard/dashboard.spec.ts:12:7 › Dashboard › dashboard loads (2.9s)
✘   7 [e2e] › tests/dashboard/dashboard.spec.ts:36:7 › Dashboard › Cash In card visible (13.1s)
```

### HTML Report

An HTML report is generated automatically after every run at `playwright-report/index.html`.

To open it:

```bash
npm run report
# or
npx playwright show-report
```

The report shows:
- Pass/fail status for each test
- Test duration
- Failure screenshots
- Recorded video (for failed tests)
- Playwright trace viewer (for failed tests — shows network, DOM, and timeline)

### Artifacts on Failure

When a test fails (and both the initial attempt and retry fail), three artifacts are saved in `test-results/`:

| Artifact | Description |
|---|---|
| `test-failed-1.png` | Screenshot of the browser at the moment of failure |
| `video.webm` | Full video recording of the test run |
| `trace.zip` | Playwright trace — open with `npx playwright show-trace trace.zip` |

---

## 12. Known Limitations and Design Decisions

### 1. Tests Do Not Require Live Data

The test account used (`Agent` role) has no registered shops, no transactions, and the user management endpoint returns an authentication error for Agent-role accounts. Tests are written to validate **UI structure and interactions**, not data content. This means:

- Column headers are verified (they exist even in empty states)
- Stat chips are verified (they show `Total: 0` etc.)
- Buttons, tabs, and modals are verified
- Tests that would require actual data rows (receipt download buttons, pagination, row action menus) have been excluded

This is intentional — structural tests are stable and environment-independent. Data-dependent tests should be added only when a dedicated test data environment (seeded database or staging account with known data) is available.

### 2. API Mocking for Tenant Selection

The `/api/v1/countries/tenant-codes` endpoint intermittently returns `502 Bad Gateway` in the production environment. This causes the tenant dropdown to appear empty and blocks all login attempts. Rather than making the entire test suite flaky, this endpoint is mocked at the browser level:

- In `global-setup.ts`: using `context.route()` (applies to all requests in the browser context)
- In `login.spec.ts` `beforeEach`: using `page.route()` (applies to the individual test page)

The mock response matches the exact format expected by the Vue component:
```json
{ "status": "00", "data": ["KE", "BI", "TZ", "UG", "SS", "CD"] }
```

### 3. No `waitForLoadState('networkidle')`

The portal's dashboard page maintains background polling after load (WebSocket connections or periodic API calls for live data updates). This causes `waitForLoadState('networkidle')` to never resolve on the Dashboard page, causing 30-second test timeouts. All `goto()` methods use Playwright's default `load` event wait only.

### 4. Workers Set to 1

All tests run sequentially (`workers: 1`). This is because:
- The portal uses single-session authentication (a new login may invalidate the existing session)
- Running tests in parallel would require separate authenticated sessions per worker
- The test suite completes in approximately 6 minutes sequentially, which is acceptable

### 5. Auth Tests Run Last

The `auth` project (login page tests) runs after `e2e` completes via `dependencies: ['e2e']`. Login tests perform a full login which can create a new server session, potentially invalidating the JWT stored in `session.json`. Running auth tests last eliminates this risk.

### 6. Country Code 'CD' in Tenant Dropdown

The portal's Vue component maps country codes to display names using a hardcoded `countryMapping` object. The code `CD` (Democratic Republic of Congo) does not have a mapping entry, so it renders as `'CD'` in the dropdown rather than `'Congo'` or `'Congo DRC'`. The tenant dropdown test checks for `'CD'` accordingly.

---

## 13. Troubleshooting

### "Login failed. Please try again." during global-setup

**Cause:** Wrong tenant selected or wrong credentials.
**Fix:**
- Verify `PORTAL_USER_ID` and `PORTAL_PASSWORD` in `.env` are correct for the **South Sudan tenant**
- Check that the mock is returning `'SS'` in the data array (it should by default)
- The tenant is selected positionally as `nth(4)` — confirm the mock order is `['KE', 'BI', 'TZ', 'UG', 'SS', 'CD']`

### `TimeoutError: page.waitForURL` in global-setup

**Cause:** Login failed and the page stayed on `/login`.
**Fix:** Verify credentials are correct. The `waitForURL` call has a 15-second timeout — if login takes longer than this (e.g., slow server), increase the timeout in `global-setup.ts`.

### Tests fail with `storageState: .auth/session.json` not found

**Cause:** `global-setup.ts` failed before saving the session file.
**Fix:** Check the global-setup error output. Common cause is login failure (see above).

### `Error: element(s) not found` on a locator

**Cause:** A UI element was not found within the `expect.timeout` (10 seconds).
**Possible reasons:**
- The portal has changed its HTML structure (class names, roles, text changed)
- The page is loading slowly — try increasing `expect.timeout` in `playwright.config.ts`
- The test is checking for an element that only appears conditionally

### All tests pass locally but fail in CI

**Cause:** Usually a missing `.env` file or missing Playwright browsers in CI.
**Fix:**
- Ensure CI has `PORTAL_URL`, `PORTAL_USER_ID`, `PORTAL_PASSWORD` set as environment secrets
- Add `npx playwright install chromium` to the CI setup step
- Ensure the CI machine has network access to `https://swipe-portal.pestoe.com`

### `waitForLoadState('networkidle')` causes 30-second timeout

**Cause:** The portal has background polling that prevents the network from going idle.
**Fix:** Do not use `waitForLoadState('networkidle')` on any portal page. Use `waitForLoadState('load')` (Playwright default) or wait for specific elements instead.

---

*Last updated: May 2026*
*Portal version: v2.4.5*
*Suite version: 1.0.0 — 60 tests passing*
