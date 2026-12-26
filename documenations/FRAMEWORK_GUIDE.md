# Playwright SDET Framework — Complete End-to-End Architecture & File-by-File Guide

This document explains the entire lifecycle of the framework **from where it starts to where it ends**, followed by the **exact purpose** and **User Story** for every single file in the repository.

---

## 1. End-to-End Execution Lifecycle (Start to End)

When you run `npx playwright test`, execution flows through five distinct phases:

```mermaid
flowchart TD
    A["1. CLI Entry: npx playwright test"] --> B["2. playwright.config.ts<br/>Loads .env.dev (or .env.&lt;ENV&gt;) via dotenv"]
    B --> C["3. Project: 'setup'<br/>Runs tests/auth.setup.ts"]
    C --> D["4. Global Auth State Saved<br/>Writes cookies &amp; localStorage to playwright/.auth/user.json"]
    D --> E["5. Project: 'chromium' (depends on 'setup')<br/>Injects storageState from playwright/.auth/user.json"]
    E --> F["6. fixtures/test.context.ts<br/>Auto-runs logTestInfo &amp; injects Page Objects, API Clients, DBClient"]
    F --> G["7. Test Execution (tests/*.spec.ts)<br/>Reads data/ (JSON/XLSX), calls ui/pages/, api/clients/, lib/db/"]
    G --> H["8. Verification &amp; Logging<br/>lib/utils/assertions.ts (soft expects) + lib/logger/logger.ts (Pino)"]
    H --> I["9. Teardown &amp; Reporting (End)<br/>dbClient.disconnect(), logTestInfo end log,<br/>HTML Report + List + allure-results/ + traces/videos/screenshots"]
```

### Where It Starts
1. **Command Invocation (`package.json` / CLI)**: You run `npx playwright test` (optionally with `ENV=qa` or a specific spec path).
2. **Configuration Boot (`playwright.config.ts`)**: Playwright loads `playwright.config.ts` first. Before exporting the config, it calls `dotenv.config(...)` to load `.env.dev` (or `.env.<ENV>`) into `process.env`.
3. **Environment Initialization (`lib/config/env.ts`)**: Whenever any test or fixture imports `Env`, `getEnv()` runs `dotenv.config({ override: true })` and exposes typed static properties (`BASE_URL`, `USERNAME`, `PASSWORD`, `DB_CONNECTION_STRING`).
4. **Global Setup Project (`tests/auth.setup.ts`)**: Because the `chromium` project in `playwright.config.ts` declares `dependencies: ['setup']`, Playwright **always runs `setup` first**. `auth.setup.ts` logs into OrangeHRM once via `LoginPage`, confirms login via `DashboardPage`, and freezes the browser session into `playwright/.auth/user.json`.

### What Happens in the Middle (Per-Test Lifecycle)
5. **Fixture Dependency Injection (`fixtures/test.context.ts`)**: Each test in `tests/*.spec.ts` imports `test` from `fixtures/test.context.ts` (except `sanity.spec.ts`). Before each test body runs:
   - The `auto: true` fixture `logTestInfo` logs `Starting test: <title>` via `lib/logger/logger.ts`.
   - Requested fixtures are lazily constructed and injected:
     - **UI**: `loginPage`, `dashboardPage` (wrapping Playwright `page`, inheriting from `ui/pages/base.page.ts`).
     - **API**: `authClient`, `userClient`, `productClient` (wrapping Playwright `request` via `lib/api/request.wrapper.ts`).
     - **DB**: `dbClient` (instantiates `DBClient` and calls `await db.connect(...)` automatically).
6. **Data Loading & Test Execution (`tests/*.spec.ts`)**:
   - Tests load static JSON (`data/*.json`) or parse Excel workbooks (`data/*.xlsx`) via `lib/utils/excel.parser.ts`.
   - Tests execute actions through Page Objects, API Clients, or `DBClient.query(...)`.
   - Verifications go through `Assert` (`lib/utils/assertions.ts`), which logs every check and uses Playwright's `expect.soft(...)` so multiple assertions can be evaluated in a single test.

### Where It Ends
7. **Fixture Teardown (`fixtures/test.context.ts`)**:
   - After the test body finishes, `dbClient` automatically runs `await db.disconnect()`.
   - `logTestInfo` logs `Finished test: <title> - Status: <status>`.
8. **Reporters & Artifacts (`playwright.config.ts`)**:
   - Playwright's configured reporters (`html`, `list`, `allure-playwright`) finalize output into `playwright-report/` and `allure-results/`.
   - On failure or retry, screenshots (`screenshot: 'on'`), videos (`video: 'retain-on-failure'`), and traces (`trace: 'on-first-retry'`) are saved to `test-results/` and attached to reports.

---

## 2. File-by-File Reference (Purpose & User Story)

### Phase 1: Root Configuration & Bootstrapping

#### 1. `package.json`
- **Purpose**: Node.js project manifest defining project metadata, dependencies (`xlsx`), and devDependencies (`@playwright/test`, `playwright`, `typescript`, `ts-node`, `@types/node`, `dotenv`, `pino`, `pino-pretty`, `allure-playwright`).
- **User Story**: *As an SDET, I want a single manifest file declaring all testing, logging, Excel parsing, and reporting dependencies so that anyone can reproduce the exact framework environment with `npm install`.*

#### 2. `package-lock.json`
- **Purpose**: Auto-generated lockfile pinning exact resolved versions and integrity hashes for every package in `node_modules/`.
- **User Story**: *As a CI/CD engineer, I want deterministic dependency resolution across local machines and CI runners so that tests never break due to unexpected transitive package updates.*

#### 3. `tsconfig.json`
- **Purpose**: TypeScript compiler configuration (`target: es2020`, `module: commonjs`, `strict: true`, `esModuleInterop: true`, `outDir: ./dist`), including all `**/*.ts` and `**/*.tsx` files.
- **User Story**: *As a test developer, I want strict TypeScript compilation settings so that type mismatches in page objects, fixtures, or API payloads are caught before runtime.*

#### 4. `.env.dev`
- **Purpose**: Default environment variable file for the `dev` environment, storing `BASE_URL` (`https://opensource-demo.orangehrmlive.com/`), `USERNAME` (`Admin`), `PASSWORD` (`admin123`), and `LOG_LEVEL` (`debug`).
- **User Story**: *As a QA engineer, I want environment-specific URLs, credentials, and log levels externalized in `.env.dev` so that I can switch target environments without modifying test code.*

#### 5. `.gitignore`
- **Purpose**: Prevents generated artifacts, dependencies, sensitive auth state (`playwright/.auth/`), TypeScript logs (`tsc-output.txt`), and environment overrides (`.env*`, while keeping `!.env.dev` and `!.env.qa`) from being committed to Git.
- **User Story**: *As a security-conscious developer, I want session tokens, test reports, and local secrets excluded from version control so that credentials are never leaked and the repository stays clean.*

#### 6. `playwright.config.ts`
- **Purpose**: Master Playwright Test configuration. Loads `.env.${process.env.ENV || 'dev'}`, sets `testDir: './tests'`, timeouts (`30000ms` test, `5000ms` expect), parallel execution, CI retries (`2` on CI, `0` locally), reporters (`html`, `list`, `allure-playwright`), browser/network defaults (`headless: false`, `screenshot: 'on'`, `video: 'retain-on-failure'`, `trace: 'on-first-retry'`, `baseURL`, `User-Agent` header), and two projects: `setup` (`auth.setup.ts`) and `chromium` (depends on `setup`, loads `playwright/.auth/user.json`).
- **User Story**: *As an automation architect, I want a centralized Playwright configuration that orchestrates environment loading, global authentication dependencies, browser settings, and multi-format reporting so that all tests run consistently.*

---

### Phase 2: Core Library & Infrastructure (`lib/`)

#### 7. `lib/config/env.ts`
- **Purpose**: Loads `.env.<ENV>` with `override: true` via `getEnv()` and exposes static readonly properties on the `Env` class (`BASE_URL`, `USERNAME`, `PASSWORD`, `DB_CONNECTION_STRING` defaulting to `"mock_connection_string"`).
- **User Story**: *As a test author, I want a strongly-typed `Env` helper class so that I can access configuration values cleanly without scattering `process.env` lookups across tests.*

#### 8. `lib/logger/logger.ts`
- **Purpose**: Configures and exports a singleton `pino` logger formatted with `pino-pretty` (colorized output, standard system timestamps, pid/hostname hidden) using `process.env.LOG_LEVEL || 'info'`.
- **User Story**: *As a QA engineer debugging a failed run, I want structured, human-readable timestamped logs across UI, API, DB, and assertion layers so that I can trace exactly what happened before a failure.*

#### 9. `lib/api/request.wrapper.ts`
- **Purpose**: Wraps Playwright's `APIRequestContext` into a reusable `RequestWrapper` class providing `get()`, `post()`, `put()`, and `delete()` methods, automatically logging every outgoing request and incoming response status (and response body on non-OK statuses).
- **User Story**: *As an API automation engineer, I want a centralized HTTP wrapper that logs all requests and error payloads automatically so that individual API clients stay concise and failures are immediately diagnosable.*

#### 10. `lib/db/db.client.ts`
- **Purpose**: Database abstraction layer (`DBClient`) with `connect(connectionString)`, parameterized `query(sql, params)`, and `disconnect()`. Currently implemented as a mock PostgreSQL layer (returning a simulated row for `SELECT * FROM products WHERE id`) with commented placeholders showing where to plug in the real `pg` `Client`.
- **User Story**: *As an SDET validating end-to-end persistence, I want a parameterized database client injected into tests so that I can verify API/UI writes directly against backend tables without SQL injection risks.*

#### 11. `lib/utils/assertions.ts`
- **Purpose**: Exports the `Assert` utility class with static soft-assertion methods (`assertEquals`, `assertTrue`, `assertFalse`, `assertContains`, `assertDefined`), each logging the verification description and delegating to `expect.soft(...)`.
- **User Story**: *As a test engineer, I want logged soft assertions so that a test records every check in the execution log and reports all mismatches together instead of stopping at the first failure.*

#### 12. `lib/utils/excel.parser.ts`
- **Purpose**: Exports `ExcelParser.convertExcelToJson(filePath, sheetName?)`, which reads an `.xlsx` workbook via `xlsx` and converts the target (or first) sheet into an array of JSON objects keyed by header row 1.
- **User Story**: *As a QA analyst maintaining test data in spreadsheets, I want an Excel-to-JSON utility so that non-technical team members can add data-driven test cases in `.xlsx` files.*

---

### Phase 3: Dependency Injection & Fixtures (`fixtures/`)

#### 13. `fixtures/test.context.ts`
- **Purpose**: Extends Playwright's base `test` with custom typed fixtures (`MyFixtures`): `loginPage`, `dashboardPage`, `authClient`, `userClient`, `productClient`, `dbClient` (auto-connects before and disconnects after the test), and `logTestInfo` (`auto: true` hook logging test start and finish status). Also re-exports `expect`.
- **User Story**: *As a test writer, I want page objects, API clients, database connections, and lifecycle logging automatically wired and injected into every test so that I never have to write boilerplate setup/teardown code in spec files.*

---

### Phase 4: UI Layer — Page Object Model (`ui/pages/`)

#### 14. `ui/pages/base.page.ts`
- **Purpose**: Base class for all Page Objects. Stores `protected readonly page: Page` and provides logged wrapper actions: `navigate(url)`, `getTitle()`, `waitAndClick(selector)`, `waitAndType(selector, text)`, and `getText(selector)`.
- **User Story**: *As a UI automation developer, I want a shared `BasePage` with common browser interactions and automatic logging so that all page objects follow consistent patterns without duplicating Playwright calls.*

#### 15. `ui/pages/login.page.ts`
- **Purpose**: Page Object for the OrangeHRM login screen, extending `BasePage`. Encapsulates selectors (`usernameInput`, `passwordInput`, `loginButton`, `errorMessageAlert`) and exposes `login(username, password)` and `getErrorMessage()`.
- **User Story**: *As a UI test author, I want a `LoginPage` object encapsulating login selectors and alert handling so that login tests remain readable and resilient to minor DOM changes.*

#### 16. `ui/pages/dashboard.page.ts`
- **Purpose**: Page Object for the OrangeHRM post-login dashboard, extending `BasePage`. Encapsulates `userDropdown` and `headerTitle` selectors and exposes `getWelcomeText()` and `isLoggedIn()` (waits up to 5 seconds for the user dropdown).
- **User Story**: *As a UI test author, I want a `DashboardPage` object to verify authentication success and extract dashboard header text cleanly.*

---

### Phase 5: API Layer — Service Clients (`api/clients/`)

#### 17. `api/clients/auth.client.ts`
- **Purpose**: API client for authentication. Wraps `RequestWrapper` and implements `login()` against `https://reqres.in/api/login` to return a token, plus a placeholder `loginHRM()` method for future OrangeHRM API auth.
- **User Story**: *As an API tester, I want a dedicated `AuthClient` to obtain authentication tokens programmatically so that API tests can authenticate without driving a browser.*

#### 18. `api/clients/product.client.ts`
- **Purpose**: API client for product endpoints, extending `RequestWrapper` directly. Exposes `createProduct(data)` which sends a `POST` request to `https://fake.jsonmockapi.com/products` with `Content-Type: application/json`.
- **User Story**: *As an API tester, I want a `ProductClient` encapsulating product endpoint URLs and headers so that product API and DB tests can create records with a single method call.*

#### 19. `api/clients/user.client.ts`
- **Purpose**: API client for user lifecycle operations against `https://jsonplaceholder.typicode.com/users`. Wraps `RequestWrapper` and exposes `createUser(name, job)`, `getUser(userId)`, and `deleteUser(userId)`.
- **User Story**: *As an API tester, I want a `UserClient` exposing CRUD operations for users so that user lifecycle tests stay decoupled from raw URLs and HTTP verbs.*

---

### Phase 6: Test Data & Generator Scripts (`data/`, `tmp/`)

#### 20. `data/uiLoginData.json`
- **Purpose**: JSON array of 3 UI login test cases for OrangeHRM (1 valid `Admin` login expecting `"Dashboard"`, 1 invalid password, and 1 invalid username expecting `"Invalid credentials"`).
- **User Story**: *As a QA engineer, I want structured JSON login test data so that `login.flow.spec.ts` can dynamically generate positive and negative UI test cases.*

#### 21. `data/productData.json`
- **Purpose**: JSON array of 3 product creation payloads (`id` 101–103) used for data-driven API testing in `product.api.spec.ts`.
- **User Story**: *As an API tester, I want reusable JSON product payloads so that I can validate multiple product creation scenarios without hardcoding test data in specs.*

#### 22. `data/productData.xlsx`
- **Purpose**: Excel workbook (`Products` sheet) containing 3 product creation test cases (`id` 201–203), consumed by `product.api.spec.ts` via `ExcelParser`.
- **User Story**: *As a QA analyst, I want product API test data stored in an Excel workbook so that test cases can be reviewed and expanded in Excel.*

#### 23. `tmp/generateExcel.js`
- **Purpose**: Standalone Node.js utility script using `xlsx` to generate `data/productData.xlsx` with a `Products` sheet.
- **User Story**: *As a framework maintainer, I want a script to regenerate `productData.xlsx` cleanly so that sample Excel test data can be recreated or updated programmatically.*

#### 24. `tmp/generateUILoginExcel.js`
- **Purpose**: Standalone Node.js utility script using `xlsx` to generate `data/uiLoginData.xlsx` with a `LoginCases` sheet (valid login + blank fields negative case).
- **User Story**: *As a framework maintainer, I want a script to generate `uiLoginData.xlsx` so that the Excel-driven block in `login.flow.spec.ts` has matching spreadsheet input.*

---

### Phase 7: Authentication State & Test Specs (`playwright/.auth/`, `tests/`)

#### 25. `tests/auth.setup.ts`
- **Purpose**: Executed by the `setup` project in `playwright.config.ts`. Navigates to `Env.BASE_URL`, logs into OrangeHRM once using `Env.USERNAME` and `Env.PASSWORD`, asserts `dashboardPage.isLoggedIn()`, and writes browser cookies/localStorage to `playwright/.auth/user.json`.
- **User Story**: *As an SDET running a large UI suite, I want global authentication to run once before all browser tests so that subsequent UI tests start already logged in and run significantly faster.*

#### 26. `playwright/.auth/user.json`
- **Purpose**: Runtime-generated Playwright `storageState` JSON containing the authenticated `orangehrm` session cookie and `localStorage` i18n cache, consumed by the `chromium` project.
- **User Story**: *As the Playwright test runner, I need a serialized session state file so that every `chromium` test context can restore an authenticated session immediately without repeating UI login.*

#### 27. `tests/login.flow.spec.ts`
- **Purpose**: Data-driven UI login test suite for OrangeHRM with two `describe` blocks: one reading `data/uiLoginData.json` and one attempting to read `data/uiLoginData.xlsx` via `ExcelParser` (with a `try/catch` fallback if the `.xlsx` file is not generated yet). Verifies dashboard load on valid credentials and alert error text on invalid credentials.
- **User Story**: *As a QA engineer, I want data-driven login tests powered by both JSON and Excel so that valid and invalid authentication flows are continuously verified.*

#### 28. `tests/product.api.spec.ts`
- **Purpose**: Comprehensive API test suite for `ProductClient.createProduct`: runs data-driven positive tests from `data/productData.json` and `data/productData.xlsx`, plus 6 negative/edge-case tests (missing mandatory fields, wrong data types, 10,000-char boundary payload, empty payload, malformed JSON string, and unsupported `PATCH` HTTP method).
- **User Story**: *As an API SDET, I want both data-driven happy-path tests and negative/fuzzing tests against the Products endpoint so that both functional correctness and input validation resilience are covered.*

#### 29. `tests/product.db.spec.ts`
- **Purpose**: End-to-end API + Database validation test. Creates a product via `productClient.createProduct(...)`, then queries `dbClient.query("SELECT * FROM products WHERE id = $1", [rawPayload.id])` and asserts that the saved database row matches the submitted payload.
- **User Story**: *As an SDET, I want to cross-verify API responses directly against database records so that silent backend persistence failures or data truncation bugs are caught immediately.*

#### 30. `tests/user.lifecycle.spec.ts`
- **Purpose**: API test suite exercising `UserClient` against JSONPlaceholder (`createUser` expecting HTTP `201` and generated `id`, and `getUser('1')` expecting HTTP `200` and `email`).
- **User Story**: *As an API tester, I want automated smoke tests for user creation and retrieval so that user service endpoints are validated continuously.*

#### 31. `tests/sanity.spec.ts`
- **Purpose**: Minimal standalone Playwright test (imports `test` directly from `@playwright/test`) that logs `'SANITY TEST RUNNING'` and intentionally throws `new Error('INTENTIONAL FAILURE')` to verify failure reporting, screenshots, and video retention.
- **User Story**: *As a framework maintainer, I want a deliberately failing sanity test so that I can verify error reporting, screenshots, and video capture work as expected.*

---

### Phase 8: Documentation, Logs & Generated Artifacts

#### 32. `README.md`
- **Purpose**: Top-level project overview covering features, folder structure, setup (`npm install`, `npx playwright install chromium`), running tests, and viewing HTML/Allure reports.
- **User Story**: *As a new team member, I want a clear `README.md` so that I can install dependencies, understand the directory layout, and run tests within minutes.*

#### 33. `GLOBAL_AUTH_SETUP.md`
- **Purpose**: Detailed guide explaining the `setup` -> `chromium` dependency pattern, `storageState` extraction to `playwright/.auth/user.json`, `.gitignore` security, and how to clear `storageState` in tests that need a logged-out browser.
- **User Story**: *As an automation engineer, I want documentation on how global auth caching works and how to bypass it for negative login tests so that I can write new UI specs correctly.*

#### 34. `RUNNING_UI_AUTOMATION.md`
- **Purpose**: Operational guide for running UI tests (`--ui`, `--headed`, `--project=chromium`), switching environments (`ENV=qa`), and viewing HTML/Allure reports.
- **User Story**: *As a QA engineer, I want a quick-reference CLI guide for UI test execution and debugging modes so that I can run and inspect browser tests efficiently.*

#### 35. `RUNNING_API_AUTOMATION.md`
- **Purpose**: Operational guide explaining the API layer (`RequestWrapper` -> `api/clients/*` -> `fixtures/test.context.ts`), running API specs, and industry best practices for negative API testing.
- **User Story**: *As an API tester, I want documentation on the API client architecture and negative-testing patterns so that new API suites follow the same standards.*

#### 36. `RUNNING_DB_VALIDATIONS.md`
- **Purpose**: Guide explaining how to configure `DB_CONNECTION_STRING` in `.env.dev`, swap the mock `lib/db/db.client.ts` to a real PostgreSQL `pg` client, and use the `dbClient` fixture in tests.
- **User Story**: *As an SDET integrating a real database, I want step-by-step instructions for replacing the mock DB layer with `pg` so that I can enable live SQL assertions.*

#### 37. `test-results.txt`
- **Purpose**: Captured console log output from a previous 3-worker Playwright test run (`user.lifecycle.spec.ts` and `login.flow.spec.ts`), showing `dotenv` loading and `pino-pretty` logs.
- **User Story**: *As a developer troubleshooting past runs, I want a saved console transcript to inspect historical test execution output.*

#### 38. `tsc-output.txt`
- **Purpose**: Empty output file from a previous TypeScript compiler (`tsc`) check (ignored by `.gitignore`).
- **User Story**: *As a developer running type checks, I want compiler output redirected to a file so that TypeScript errors can be reviewed without cluttering the terminal.*

#### 39. `allure-results/` (Generated Output Directory)
- **Purpose**: Directory populated at the end of every test run by `allure-playwright` with `*-result.json` files and attachments (`.png`, `.webm`, `.txt`), ready to be rendered via `npx allure serve allure-results`.
- **User Story**: *As a QA lead, I want rich Allure result payloads generated automatically after each run so that stakeholders can review interactive execution reports with screenshots and videos.*

---

## 3. Observed Gaps & Notes in the Current Codebase
- **`data/uiLoginData.xlsx` not yet generated**: `tests/login.flow.spec.ts` attempts to load `data/uiLoginData.xlsx` inside a `try/catch`, but the file does not currently exist in `data/`. Running `node tmp/generateUILoginExcel.js` creates it.
- **Logged-out state in `tests/login.flow.spec.ts`**: `GLOBAL_AUTH_SETUP.md` notes that logged-out login tests should declare `test.use({ storageState: { cookies: [], origins: [] } })`, though `tests/login.flow.spec.ts` does not currently include that line.
- **Mock DB Layer**: `lib/db/db.client.ts` is currently a mock implementation returning a hardcoded product row for `SELECT * FROM products WHERE id` until `pg` is installed and wired.
- **Open Editor References**: `scripts/rotate-passwords.ts` and `lib/utils/credentials.manager.ts` are not present in the workspace directory.
