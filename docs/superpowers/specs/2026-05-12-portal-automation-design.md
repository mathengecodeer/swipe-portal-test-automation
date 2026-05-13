# Swipe Portal Playwright Automation — Design Spec

**Date:** 2026-05-12  
**Portal:** https://swipe-portal.pestoe.com  
**Stack:** Playwright + TypeScript  
**Tenant:** South Sudan (ss)  
**Version:** Portal v0.1.0 | KCB Agent

---

## 1. Overview

Automate the Swipe KCB Agent Portal (web merchant portal) using Playwright with TypeScript. The goal is end-to-end test coverage of all major portal sections: Login, Dashboard, Shops, Users, and Transactions.

Tests follow the **Page Object Model (POM)** pattern — each page has a dedicated class that owns its selectors and interactions. Tests import page objects and call methods, keeping test files readable and selectors maintainable in one place.

---

## 2. Project Structure

```
Swipe_Portal/
├── playwright.config.ts
├── package.json
├── tsconfig.json
├── .env                          # credentials (gitignored)
├── .gitignore
├── pages/
│   ├── LoginPage.ts
│   ├── DashboardPage.ts
│   ├── ShopsPage.ts
│   ├── UsersPage.ts
│   └── TransactionsPage.ts
├── fixtures/
│   └── auth.fixture.ts           # shared login state via storageState
├── tests/
│   ├── auth/
│   │   └── login.spec.ts
│   ├── dashboard/
│   │   └── dashboard.spec.ts
│   ├── shops/
│   │   └── shops.spec.ts
│   ├── users/
│   │   └── users.spec.ts
│   └── transactions/
│       └── transactions.spec.ts
└── .auth/
    └── session.json              # saved login state (gitignored)
```

---

## 3. Authentication Strategy

Login is the prerequisite for all tests. Rather than logging in before every test, we use Playwright's `storageState` to save the authenticated session once and reuse it.

A global setup file (`auth.fixture.ts`) logs in once, saves the session to `.auth/session.json`, and all subsequent tests load from that file via `playwright.config.ts`.

**Login flow details:**
- Default tenant on the login page is Kenya — must click the flag icon and select **South Sudan** first
- Fill User ID and Password fields (UI handles base64 encoding internally)
- Login button is disabled until both fields have values
- On success, redirects to `/dashboard`

**Test credentials** are stored in `.env`:
```
PORTAL_URL=https://swipe-portal.pestoe.com
PORTAL_USER_ID=12345678
PORTAL_PASSWORD=Pass@123
PORTAL_TENANT=South Sudan
```

---

## 4. Page Objects

### LoginPage.ts
Selectors and methods for:
- Tenant flag dropdown + country option selection
- User ID field
- Password field + toggle visibility button
- "Show security tips" button
- "Forgot password?" link
- Login button (with disabled state check)
- Footer text assertion

### DashboardPage.ts
Selectors and methods for:
- Stats cards: Money In, Money Out, Total Transaction Count (value + CTA buttons)
- Service cards: Cash In & Out Services, Bill Payments, Agent to Agent Services
  - Hover interaction → popup menu items *(to be completed after hover menus are explored)*
- Recent Transactions table: rows, columns, filter dropdown, date selector
- "View All Transactions" button
- Global header: shop selector, currency selector, terminal selector

### ShopsPage.ts
Selectors and methods for:
- Page header + stats (Total Shops, Active Locations)
- Search textbox
- Filter button, Print button
- Table: rows, columns (Shop Name, Location, Agent Name, Float Account, Commission Account, Fee Group)
- Pagination controls + records-per-page selector

### UsersPage.ts
Selectors and methods for:
- Page header + stats (Total, Active, Inactive)
- Active Users / Inactive Users tabs
- Add New User button
- Create Teller modal — Step 1:
  - National ID field
  - Phone field + country code selector
  - First Name, Last Name, Email fields
  - User Shop dropdown
  - Channel Access checkboxes (Portal, USSD, Mobile)
  - Next button (disabled until required fields filled)
- Create Teller modal — Step 2: *(to be explored)*
- Search textbox
- Filter button, Print button
- Table: rows, columns
- Row actions menu: View Details, Edit User, Deactivate
- Pagination controls

### TransactionsPage.ts
Selectors and methods for:
- Page header + stats (Total, Successful, Failed)
- Tabs: All Transactions, Successful Transactions, Failed Transactions
- Search textbox
- Download CSV button
- Date filter dropdown
- Table: rows, columns (Transaction Code, Agent Name, Amount, Shop Name, Type, Status, Source, Date, Teller)
- Reprint column per row: Download PDF receipt, Print thermal receipt (80mm)
- Pagination controls
- Quick Actions FAB button
  - Cash Deposit, Cash Withdrawal (default pinned)
  - Add Action panel: full service catalog

---

## 5. Test Coverage

### auth/login.spec.ts
| # | Test | Type |
|---|------|------|
| 1 | Login page loads with Kenya tenant by default | Smoke |
| 2 | Login button is disabled when fields are empty | Validation |
| 3 | Login button enables when both fields are filled | Validation |
| 4 | Password field toggles visibility | UI |
| 5 | Tenant dropdown lists all 6 countries | UI |
| 6 | Successful login with South Sudan tenant → redirects to /dashboard | Happy path |
| 7 | Login with Kenya tenant fails with correct error message | Negative |
| 8 | Login with wrong password shows error message | Negative |
| 9 | "Forgot password?" link is present and clickable | UI |

### dashboard/dashboard.spec.ts
| # | Test | Type |
|---|------|------|
| 1 | Dashboard loads after login | Smoke |
| 2 | All 3 stats cards are visible with values | Data |
| 3 | "Deposit Now" card button is visible | UI |
| 4 | "Withdraw Now" card button is visible | UI |
| 5 | "View All" card button navigates to /transactions | Navigation |
| 6 | Service cards visible: Cash In & Out, Bill Payments, Agent to Agent | UI |
| 7 | Hovering a service card reveals popup menu items | UI *(pending hover menu exploration)* |
| 8 | Recent Transactions table shows rows | Data |
| 9 | "View All Transactions" navigates to /transactions | Navigation |
| 10 | Global header shows shop name, currency, terminal | UI |

### shops/shops.spec.ts
| # | Test | Type |
|---|------|------|
| 1 | Shops page loads with correct heading | Smoke |
| 2 | Stats show correct Total Shops and Active Locations | Data |
| 3 | Table renders with all required columns | UI |
| 4 | Search filters table results | Functional |
| 5 | Filter button opens filter panel | UI |
| 6 | Pagination controls work (next/prev page) | Functional |
| 7 | Records-per-page selector changes visible rows | Functional |

### users/users.spec.ts
| # | Test | Type |
|---|------|------|
| 1 | Users page loads with correct heading | Smoke |
| 2 | Stats show Total, Active, Inactive counts | Data |
| 3 | Active Users tab is selected by default | UI |
| 4 | Switching to Inactive Users tab updates table | Functional |
| 5 | Search filters user list | Functional |
| 6 | "Add New User" opens Create Teller modal | UI |
| 7 | Modal Step 1 — all required fields present | UI |
| 8 | Modal Next button disabled until required fields filled | Validation |
| 9 | Channel Access defaults to Portal checked | Validation |
| 10 | Row actions menu shows View Details / Edit User / Deactivate | UI |
| 11 | Pagination controls work | Functional |

### transactions/transactions.spec.ts
| # | Test | Type |
|---|------|------|
| 1 | Transactions page loads with correct heading | Smoke |
| 2 | Stats show Total, Successful, Failed counts | Data |
| 3 | "All Transactions" tab active by default | UI |
| 4 | Switching to Successful tab filters to success rows only | Functional |
| 5 | Switching to Failed tab filters to failed rows only | Functional |
| 6 | Search filters transaction list | Functional |
| 7 | Date filter dropdown changes displayed results | Functional |
| 8 | Download CSV button is present and clickable | UI |
| 9 | Each row has Download PDF receipt button | UI |
| 10 | Each row has Print thermal receipt button | UI |
| 11 | Quick Actions FAB opens panel | UI |
| 12 | Quick Actions panel shows Cash Deposit and Cash Withdrawal | UI |
| 13 | Add Action panel lists full service catalog | UI |
| 14 | Pagination controls work | Functional |

---

## 6. Configuration

### playwright.config.ts
```typescript
{
  baseURL: process.env.PORTAL_URL,
  use: {
    storageState: '.auth/session.json',   // reuse login across tests
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  globalSetup: './fixtures/auth.fixture.ts',
  reporter: [['html', { open: 'never' }], ['list']],
}
```

### Test Isolation
- Login state is shared (saved once, reused) — no repeated logins
- Tests do not create/modify production data — read-only assertions only unless explicitly testing write flows
- Each spec file is independent — can run in any order

---

## 7. Open Items

1. **Dashboard service card hover menus** — need to explore what items appear on hover for each of the 3 service cards (Cash In & Out, Bill Payments, Agent to Agent). Tests 7 on the dashboard spec is a placeholder until this is done.
2. **Create Teller modal Step 2** — fields not yet explored. Users spec test coverage for step 2 is pending.
3. **Transaction row detail** — clicking a transaction row did not open a detail view during exploration. Confirm if a detail modal/page exists.
4. **Write flows** (Cash Deposit, Cash Withdrawal, etc.) — out of scope for this spec. Can be a follow-on spec.

---

## 8. Out of Scope

- Actual financial transactions (Cash Deposit, Withdrawal, Bill Payment execution)
- API-level testing
- Performance/load testing
- Mobile/responsive layout testing
