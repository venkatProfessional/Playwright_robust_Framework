# AGENTS.md — Central AI Constitution for `playwright_aiautomation_framework`

> Every AI agent, subagent, and automation script operating in this repository MUST read and obey this constitution before proposing or writing code.

---

## 1. Repository Architecture & Directory Map

This is an existing Playwright + TypeScript hybrid automation framework (UI + API + DB) using Page Object Model (POM), API Clients, and Playwright Dependency Injection Fixtures. **Never** invent parallel folder structures (such as `src/pages/` or `src/tests/`) — always place files in the existing directories below:

| Directory / File | Purpose |
|---|---|
| `api/clients/` | API Client classes extending `RequestWrapper` (`auth.client.ts`, `product.client.ts`, `user.client.ts`) |
| `ui/pages/` | Page Object classes extending `BasePage` (`base.page.ts`, `login.page.ts`, `dashboard.page.ts`) |
| `fixtures/` | Playwright `test.extend<MyFixtures>` dependency injection & global hooks (`test.context.ts`) |
| `data/` | Static test data (`.json`, `.xlsx`) and `data/factories/` for dynamic `@faker-js/faker` builders |
| `lib/api/` | `RequestWrapper` HTTP client wrapper (`request.wrapper.ts`) |
| `lib/config/` | Environment loader (`env.ts` loading `.env.${ENV \|\| 'dev'}`) |
| `lib/db/` | Database client (`db.client.ts`) |
| `lib/logger/` | Existing Pino logger (`logger.ts`) |
| `lib/utils/` | Shared utilities (`assertions.ts`, `excel.parser.ts`, `schema.validator.ts`) |
| `lib/ai/` | Agentic AI orchestration engine (`cli.ts`, `core-broker.ts`, `agent-runner.ts`, `eval-gate.ts`, `ai-provider.ts`, `worktree-manager.ts`, `task-board.ts`, `run-logger.ts`, `failure-analyzer.ts`, `self-healer.ts`) |
| `lib/logger.ts` | Secret-redacting logger wrapper for AI & test logs |
| `lib/screenshot.helper.ts` | Organized screenshot helper (`screenshots/captured/<suite>/` & `screenshots/failures/`) |
| `playwright/` | Global authentication state (`playwright/.auth/user.json`) |
| `scripts/` | Helper scripts |
| `tests/` | Playwright test specs (`auth.setup.ts`, `*.spec.ts`) |
| `agents/` | Specialized AI agent role definitions (`*.agent.md`) |
| `prompts/` | Versioned reusable prompt templates (`*.v1.md`) |
| `skills/` | Composable Playwright & TypeScript skill modules (`*.skill.md`) |
| `tasks/` | Shared AI task board (`tasks/board.md`) |
| `.agent-runs/` | Structured AI execution logs (`<runId>.json`, `runs.jsonl`) |
| `documenations/` | Framework & AI integration documentation |
| `allure-results/`, `playwright-report/`, `test-results/` | Generated test & report artifacts |

---

## 2. Existing Framework Rules (Must Preserve)

1. **Global Authentication (`documenations/GLOBAL_AUTH_SETUP.md`)**:
   - `playwright.config.ts` defines a `setup` project (`tests/auth.setup.ts`) that saves authenticated state to `playwright/.auth/user.json`.
   - The `chromium` project depends on `setup` and loads `storageState: 'playwright/.auth/user.json'`.
   - Tests that require a logged-out browser (e.g., negative login flows) MUST explicitly reset storage state:
     ```ts
     test.use({ storageState: { cookies: [], origins: [] } });
     ```
   - Never commit `playwright/.auth/user.json` or `.env*` secrets.

2. **UI Automation (`documenations/RUNNING_UI_AUTOMATION.md`)**:
   - Import `test` and `expect` from `../fixtures/test.context` (never directly from `@playwright/test` in new feature specs unless writing standalone setup/sanity tests).
   - Add new Page Objects in `ui/pages/` extending `BasePage`, and wire them into `fixtures/test.context.ts`.

3. **API Automation (`documenations/RUNNING_API_AUTOMATION.md`)**:
   - All API clients live in `api/clients/` and extend `RequestWrapper` from `lib/api/request.wrapper.ts`.
   - Expose new API clients via `fixtures/test.context.ts`.
   - Validate API response schemas using Zod (`lib/utils/schema.validator.ts`).

4. **DB Validations (`documenations/RUNNING_DB_VALIDATIONS.md`)**:
   - Use the `dbClient` fixture from `fixtures/test.context.ts` (backed by `lib/db/db.client.ts` and `Env.DB_CONNECTION_STRING`).

---

## 3. Non-Negotiable Playwright & TypeScript Standards

- **Zero Arbitrary Waits**: `page.waitForTimeout()` is strictly forbidden in `ui/`, `api/`, `fixtures/`, and `tests/`. Use Playwright auto-waiting, `expect(locator).toBeVisible()`, or `expect.poll()`.
- **Web-First Assertions**: Prefer `await expect(locator).toBeVisible()`, `toHaveText()`, `toContainText()`, `toHaveCount()`, `toHaveURL()`, and `expect.poll()` over manual `isVisible()` / `textContent()` polling.
- **Locator Priority**:
  1. `page.getByRole(...)`
  2. `page.getByLabel(...)`
  3. `page.getByPlaceholder(...)`
  4. `page.getByText(...)`
  5. `page.getByTestId(...)`
  6. CSS / XPath only as a last resort when semantic locators are unavailable.
- **Atomic, Isolated, Parallel-Safe Tests**:
  - `fullyParallel: true` is enabled in `playwright.config.ts`. Tests must never share mutable state or depend on execution order.
  - Use `data/factories/` (`@faker-js/faker` with `Partial<T>` overrides) or API state builders (`api/clients/`) for unique test data.
- **Strict TypeScript & Security**:
  - `strict: true` in `tsconfig.json`. Never introduce `any` in new code.
  - Never hardcode credentials, API keys (`sk-...`, `AIza...`), or `Bearer` tokens. Use `Env` (`lib/config/env.ts`) and `lib/logger.ts` for secret redaction.
- **Self-Healing Integrity**:
  - Self-healing may ONLY repair broken/drifted locators in `ui/pages/`. It must NEVER weaken, remove, or bypass test assertions to mask a real application defect.
- **Mandatory Eval Gate**:
  - Every AI-generated or AI-modified code change MUST pass `npm run ai:gate` (`tsc --noEmit`, ESLint if configured, `waitForTimeout(` anti-pattern scan, and Playwright test discovery) before a task can be marked `done`.
