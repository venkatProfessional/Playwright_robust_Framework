# Complete Folder and File Explanation

This document lists **every folder, subfolder, and file** in `playwright_aiautomation_framework` and explains its exact responsibility based on the actual source code.

---

## 1. Root Files

| File | Responsibility | Status / Notes |
|---|---|---|
| `AGENTS.md` | Central AI constitution defining directory rules, `storageState` rules, locator priority, zero `waitForTimeout()`, strict TypeScript, and `npm run ai:gate`. | Active |
| `package.json` | Defines project metadata, dependencies (`xlsx`, `@playwright/test`, `typescript`, `tsx`, `zod`, `@faker-js/faker`, `pino`, `allure-playwright`), and npm scripts (`test*`, `report`, `allure:*`, `typecheck`, `ai:*`). | Active |
| `playwright.config.ts` | Configures Playwright `testDir: './tests'`, timeouts, `fullyParallel: true`, reporters (`html`, `list`, `allure-playwright`, `json`), `baseURL` (`https://www.saucedemo.com/`), and projects (`setup`, `chromium`). | Active |
| `tsconfig.json` | TypeScript compiler configuration (`strict: true`, `target: es2020`, `module: commonjs`, `outDir: ./dist`). | Active |
| `.env.dev` | Development environment variables (`BASE_URL`, `USERNAME`, `PASSWORD`, `LOG_LEVEL`, `AI_PROVIDER`, optional API keys). | Active |
| `.env.example` | Safe template of `.env.dev` with placeholder AI keys. | Active |
| `.eslintrc.cjs` | ESLint config enforcing `playwright/no-wait-for-timeout`, `playwright/prefer-web-first-assertions`, and `@typescript-eslint/no-explicit-any`. | Config ready; `eslint` binary not installed yet in `package.json`. |
| `.prettierrc.json` | Prettier formatting config (`singleQuote: true`, `tabWidth: 4`, `semi: true`). | Config ready |
| `.gitignore` | Excludes `node_modules/`, `dist/`, `.env*` (except `.env.dev`/`.env.qa`), `test-results/`, `playwright-report/`, `allure-results/`, `playwright/.auth/`, `.worktrees/`, `.agent-runs/*.json`, `screenshots/`. | Active |
| `opencode.json` | OpenCode v2.6+ config instructing OpenCode to load `AGENTS.md` and `skills/README.md`, with optional local Ollama provider settings. | Active |
| `README.md` | Top-level repository README with setup commands and links to `documenations/`. | Active |
| `test-results.txt` | Historical captured console output from an earlier OrangeHRM test run. | Historical artifact |
| `tsc-output.txt` | Empty file from a previous `tsc` output redirection. | Historical artifact |

---

## 2. `ui/` — Page Object Model Layer
- `ui/pages/base.page.ts`: Exports `BasePage`, holding `protected readonly page: Page` and shared helpers `navigate()`, `getTitle()`, `waitAndClick()`, `waitAndType()`, and `getText()`.
- `ui/pages/login.page.ts`: Extends `BasePage` for SauceDemo login. Uses `getByPlaceholder('Username')`, `getByPlaceholder('Password')`, `getByRole('button', { name: 'Login' })`, and `[data-test="error"]`. Exposes `login()` and `getErrorMessage()`.
- `ui/pages/dashboard.page.ts`: Extends `BasePage` for SauceDemo post-login inventory page. Uses `[data-test="inventory-container"]` and `[data-test="title"]`. Exposes `getWelcomeText()` and `isLoggedIn()`.

---

## 3. `api/` — API Client Layer
- `api/clients/auth.client.ts`: Wraps `RequestWrapper`. `login()` currently posts demo credentials to `https://reqres.in/api/login`; `loginHRM()` is an empty placeholder. Wired into `fixtures/test.context.ts` as `authClient` (currently unused by existing specs).
- `api/clients/product.client.ts`: Extends `RequestWrapper`. Exposes `createProduct(data)` posting to `https://fake.jsonmockapi.com/products`. Used in `tests/product.api.spec.ts` and `tests/product.db.spec.ts`.
- `api/clients/user.client.ts`: Wraps `RequestWrapper`. Exposes `createUser()`, `getUser()`, `deleteUser()` against `https://jsonplaceholder.typicode.com/users`. Used in `tests/user.lifecycle.spec.ts` (`deleteUser` is currently unused in specs).

---

## 4. `fixtures/` — Dependency Injection & Hooks
- `fixtures/test.context.ts`: Extends `@playwright/test` (`base.extend<MyFixtures>`) to provide `loginPage`, `dashboardPage`, `authClient`, `userClient`, `productClient`, `dbClient` (auto-connects/disconnects), and `logTestInfo` (`auto: true` hook logging test start/finish). Re-exports `expect`.

---

## 5. `data/` — Test Data & Dynamic Factories
- `data/uiLoginData.json`: 3 SauceDemo login test cases (valid `standard_user`, invalid password, invalid username). Used by `tests/login.flow.spec.ts`.
- `data/productData.json`: 3 product creation payloads. Used by `tests/product.api.spec.ts`.
- `data/productData.xlsx`: Excel workbook with 3 product creation payloads. Used by `tests/product.api.spec.ts`.
- `data/factories/product.factory.ts`: Exports `buildProductPayload(overrides)` using `@faker-js/faker` for parallel-safe test data. Available for new tests (not yet imported by existing specs).

---

## 6. `tests/` — Playwright Test Specs
- `tests/auth.setup.ts`: Executed by the `setup` project in `playwright.config.ts`. Navigates to `Env.BASE_URL`, logs in via `loginPage.login()`, asserts `dashboardPage.isLoggedIn()`, and writes `playwright/.auth/user.json`.
- `tests/login.flow.spec.ts`: Resets `storageState` to logged-out (`cookies: [], origins: []`) and runs data-driven login tests from `data/uiLoginData.json` (and `data/uiLoginData.xlsx` inside a `try/catch` if present).
- `tests/product.api.spec.ts`: Runs JSON data-driven, Excel data-driven, and 6 negative API test cases against `productClient`.
- `tests/product.db.spec.ts`: Creates a product via `productClient` and queries `dbClient` to verify persistence.
- `tests/user.lifecycle.spec.ts`: Tests `userClient.createUser()` and `userClient.getUser()`.
- `tests/sanity.spec.ts`: Standalone test (`@playwright/test` directly) that intentionally throws `new Error('INTENTIONAL FAILURE')` to test failure reporting.

---

## 7. `lib/` — Core Utilities & AI Engine

### 7.1 Standard Framework Utilities
- `lib/config/env.ts`: Loads `.env.${process.env.ENV || 'dev'}` via `dotenv` and exports `Env` (`BASE_URL`, `USERNAME`, `PASSWORD`, `DB_CONNECTION_STRING`).
- `lib/api/request.wrapper.ts`: Wraps Playwright `APIRequestContext` (`get`, `post`, `put`, `delete`) with Pino request/response logging.
- `lib/db/db.client.ts`: Database client with `connect()`, `query()`, `disconnect()`. Currently a **mock implementation** returning a hardcoded product row when SQL includes `SELECT * FROM products WHERE id`.
- `lib/logger/logger.ts`: Configures Pino logger with `pino-pretty`.
- `lib/logger.ts`: Exports `redactSecrets()` and `aiLogger` to mask API keys (`sk-...`, `AIza...`, `Bearer ...`, `ghp_...`, Slack tokens).
- `lib/screenshot.helper.ts`: Exports `captureSuiteScreenshot()` (`screenshots/captured/<suite>/`) and `captureFailureScreenshot()` (`screenshots/failures/`). Ready for use (not yet wired into existing specs).
- `lib/utils/assertions.ts`: Exports `Assert` (`assertEquals`, `assertTrue`, `assertFalse`, `assertContains`, `assertDefined`) using `expect.soft` + Pino logging.
- `lib/utils/excel.parser.ts`: Exports `ExcelParser.convertExcelToJson()` using `xlsx`.
- `lib/utils/schema.validator.ts`: Exports Zod `validateSchema()` helper. Ready for use (not yet imported by existing specs).

### 7.2 `lib/ai/` — Agentic AI Orchestration Engine
- `lib/ai/cli.ts`: CLI router for `plan`, `generate`, `analyze`, `heal`, `review`, `broker`, `gate`.
- `lib/ai/ai-provider.ts`: Invokes `none` (offline fallback), `opencode` (temp-file `opencode run --archived --file`), `openai`, `gemini`, `claude`, `openrouter`, or `local` (Ollama).
- `lib/ai/agent-runner.ts`: Reads `AGENTS.md`, `agents/<role>.agent.md`, `skills/*.skill.md`, `prompts/*.v1.md` and calls `invokeAI()`.
- `lib/ai/core-broker.ts`: Dispatches agent tasks, reads `.claude/ownership.json`, updates `tasks/board.md`, optionally manages Git worktrees, runs `runEvalGate()`, and writes `.agent-runs/` logs.
- `lib/ai/eval-gate.ts`: Runs `npx tsc --noEmit`, `eslint` (skipped if binary missing), `waitForTimeout(` scan across `ui/`, `api/`, `fixtures/`, `tests/`, and `npx playwright test --list`.
- `lib/ai/worktree-manager.ts`: Creates `agent/<name>/<runId>` Git worktrees in `.worktrees/` and merges/cleans up based on `EvalGate`.
- `lib/ai/task-board.ts`: Creates/updates `tasks/board.md`.
- `lib/ai/run-logger.ts`: Writes secret-redacted JSON logs to `.agent-runs/<runId>.json` and `.agent-runs/runs.jsonl`.
- `lib/ai/failure-analyzer.ts`: Recursively traverses `test-results/results.json`, classifies failures, and writes `test-results/failure-analysis-report.md`.
- `lib/ai/self-healer.ts`: Scans `ui/pages/*.ts` for CSS selectors and returns semantic locator suggestions.

---

## 8. `agents/`, `prompts/`, `skills/`, `.claude/`, `.opencode/`, `.husky/`, `.github/`
- `agents/*.agent.md`: 8 role definitions (`orchestrator`, `test-planner`, `test-generator`, `playwright-executor`, `failure-analyzer`, `self-healing`, `api-testing`, `code-reviewer`).
- `prompts/`: `README.md` + 6 versioned templates (`onboarding.v1.md`, `new-page-object.v1.md`, `add-fixture.v1.md`, `new-api-state-builder.v1.md`, `new-test-from-story.v1.md`, `refactor-to-web-first.v1.md`).
- `skills/`: `README.md` + 6 skill modules (`assertions`, `atomic-tests`, `datafactory`, `fixtures`, `pages`, `schema-validation`).
- `.claude/`: `ownership.json`, `settings.json` (PostToolUse hook), `hooks/eval-gate-hook.mjs`, `commands/*.md`, `agents/README.md`.
- `.opencode/commands/`: `plan-story.md`, `generate-test.md`, `analyze-failures.md`, `eval-gate.md`.
- `.husky/pre-commit`: Runs `npm run ai:gate` on commit (requires `husky` initialization if Git hooks are enabled).
- `.github/workflows/playwright.yml`: GitHub Actions CI workflow running `typecheck`, `ai:gate`, `npx playwright test`, and uploading artifacts.

---

## 9. `tmp/`, `tasks/`, `.agent-runs/`, `playwright/`, `documenations/`, `docs/`, & Output Folders
- `tmp/generateExcel.js` & `tmp/generateUILoginExcel.js`: Standalone Node scripts to generate `.xlsx` files (`data/uiLoginData.xlsx` has not been generated yet).
- `tasks/board.md`: Markdown task table updated by `core-broker.ts`.
- `.agent-runs/`: Stores `README.md`, `<runId>.json`, and `runs.jsonl`.
- `playwright/.auth/user.json`: Saved browser cookies/localStorage generated by `tests/auth.setup.ts`.
- `documenations/`: Existing framework & AI guides (`FRAMEWORK_GUIDE.md`, `GLOBAL_AUTH_SETUP.md`, `RUNNING_*`, `AI_INTEGRATION_GUIDE.md`, `AI_OPENCODE_WORKFLOW_GUIDE.md`, `TANGLISH_STEP_BY_STEP_GUIDE.md`, `PLAN_STORY_AND_FILE_MAP.md`, `inject-ai-into-existing-framework.v1.md`).
- `docs/`: Deep-dive 9-part architecture & walkthrough documentation.
- `playwright-report/`, `allure-results/`, `test-results/`: Generated test reports, traces, videos, and `results.json`.
