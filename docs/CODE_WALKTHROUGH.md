# Code Walkthrough — Important Source Files

This walkthrough explains the actual TypeScript implementation of the framework's core modules block by block.

---

## 1. `fixtures/test.context.ts` — Playwright Dependency Injection
```ts
type MyFixtures = {
    loginPage: LoginPage;
    dashboardPage: DashboardPage;
    authClient: AuthClient;
    userClient: UserClient;
    productClient: ProductClient;
    dbClient: DBClient;
    logTestInfo: void;
};
```
- **How it works**: Calls `base.extend<MyFixtures>({ ... })` from `@playwright/test`.
- **Page Objects (`loginPage`, `dashboardPage`)**: Receive Playwright's `{ page }`, instantiate `new LoginPage(page)` / `new DashboardPage(page)`, and pass them to the test via `await use(...)`.
- **API Clients (`authClient`, `userClient`, `productClient`)**: Receive `{ request }` (`APIRequestContext`) and instantiate each client.
- **Database (`dbClient`)**: Connects before `await use(db)` using `Env.DB_CONNECTION_STRING` and calls `await db.disconnect()` in teardown.
- **Auto Hook (`logTestInfo`)**: Marked `{ auto: true }` so it runs for every test automatically, logging start and finish status via `lib/logger/logger.ts`.
- **Why designed this way**: Tests import `{ test, expect }` from `../fixtures/test.context` instead of constructing Page Objects or DB connections manually in every spec.

---

## 2. `ui/pages/base.page.ts`, `login.page.ts`, & `dashboard.page.ts`
- `BasePage` (`ui/pages/base.page.ts`) stores `protected readonly page: Page` and wraps `navigate(url)`, `getTitle()`, `waitAndClick(selector)`, `waitAndType(selector, text)`, and `getText(selector)` with Pino logging.
- `LoginPage` (`ui/pages/login.page.ts`) extends `BasePage` and initializes semantic `Locator` properties in its constructor:
  ```ts
  this.usernameInput = page.getByPlaceholder('Username');
  this.passwordInput = page.getByPlaceholder('Password');
  this.loginButton = page.getByRole('button', { name: 'Login' });
  this.errorMessageAlert = page.locator('[data-test="error"]');
  ```
  `login(username, password)` fills both inputs and clicks the Login button. `getErrorMessage()` waits for `[data-test="error"]` to become visible and returns trimmed text.
- `DashboardPage` (`ui/pages/dashboard.page.ts`) checks `[data-test="inventory-container"]` visibility (with a 5s timeout inside `try/catch` returning `boolean`) for `isLoggedIn()`, and reads `[data-test="title"]` for `getWelcomeText()`.

---

## 3. `tests/auth.setup.ts` & `tests/login.flow.spec.ts`
- `tests/auth.setup.ts` runs in the `setup` project (defined in `playwright.config.ts`). It navigates to `Env.BASE_URL`, calls `loginPage.login(Env.USERNAME, Env.PASSWORD)`, asserts `dashboardPage.isLoggedIn()` is truthy, and writes `playwright/.auth/user.json` via `page.context().storageState({ path: authFile })`.
- `tests/login.flow.spec.ts` declares:
  ```ts
  test.use({ storageState: { cookies: [], origins: [] } });
  ```
  so that login tests start logged out instead of reusing `playwright/.auth/user.json`. It loops over `data/uiLoginData.json` (and attempts `ExcelParser.convertExcelToJson` on `data/uiLoginData.xlsx` inside `try/catch`) and asserts outcomes via `Assert` (`lib/utils/assertions.ts`).

---

## 4. `lib/api/request.wrapper.ts` & `api/clients/*.client.ts`
- `RequestWrapper` wraps Playwright's `APIRequestContext` (`get`, `post`, `put`, `delete`). After each call, `logResponse()` logs the HTTP status and logs response body on non-2xx responses.
- `ProductClient` extends `RequestWrapper` and posts to `https://fake.jsonmockapi.com/products`.
- `UserClient` wraps `RequestWrapper` (via composition `private request: RequestWrapper`) targeting `https://jsonplaceholder.typicode.com/users`.
- `AuthClient` wraps `RequestWrapper` targeting `https://reqres.in/api/login` (`loginHRM()` is a placeholder).

---

## 5. `lib/ai/agent-runner.ts` & `lib/ai/ai-provider.ts`
- `buildAgentContext(options)` in `lib/ai/agent-runner.ts` reads `AGENTS.md`, `agents/<role>.agent.md`, each requested `skills/<skill>.skill.md`, and `prompts/<template>.v1.md`, returning `{ role, systemPrompt, loadedFiles }`.
- `runAgent(options)` passes `context.systemPrompt` and `options.task` to `invokeAI()` in `lib/ai/ai-provider.ts`.
- `invokeAI()` reads `process.env.AI_PROVIDER` via `resolveAIProvider()`:
  - `'none'` -> returns `offlineResponse(...)`.
  - `'opencode'` -> `callOpenCode()` writes prompt to `os.tmpdir()/pw-ai-prompt-<timestamp>.md`, runs `execFileSync('opencode', ['run', '--archived', '--file', tempFile])`, redacts secrets, and cleans up the temp file in `finally`.
  - `'openai' | 'openrouter' | 'local' | 'gemini' | 'claude'` -> sends `fetch()` HTTP requests and redacts any secrets in responses/errors via `redactSecrets()` (`lib/logger.ts`).

---

## 6. `lib/ai/core-broker.ts` & `lib/ai/eval-gate.ts`
- `dispatchBrokerTask(options)` in `lib/ai/core-broker.ts`:
  1. Loads `.claude/ownership.json` (`loadOwnershipMap()`).
  2. Writes `in_progress` row to `tasks/board.md` (`recordTaskOnBoard()`).
  3. Optionally creates an isolated Git worktree (`createAgentWorktree()`).
  4. Calls `runAgent()` with ownership scope appended to the task.
  5. Calls `runEvalGate()` (`lib/ai/eval-gate.ts`).
  6. If a worktree was created, merges only if `evalGate.passed` is `true` (`mergeAndCleanupWorktree()`).
  7. Updates `tasks/board.md` to `done` or `blocked` and writes `.agent-runs/<runId>.json` + `.agent-runs/runs.jsonl` (`writeRunLog()`).
- `runEvalGate()` in `lib/ai/eval-gate.ts` runs:
  1. `npx tsc --noEmit`
  2. `npx eslint ...` (only if both `.eslintrc.cjs`/`eslint.config.mjs` and `"eslint"` in `package.json` exist; otherwise marks `eslint` as skipped/passed)
  3. `scanAntiPatterns()`: recursively scans `.ts`/`.tsx` files in `ui/`, `api/`, `fixtures/`, `tests/` for `\bwaitForTimeout\s*\(`
  4. `npx playwright test --list`

---

## 7. `lib/ai/failure-analyzer.ts` & `lib/ai/self-healer.ts`
- `analyzeFailures()` reads `test-results/results.json`, calls `traverseSuites()` recursively across nested `suite.suites`, extracts failed/timedOut test errors, redacts secrets, classifies each via `classifyFailure()` (`Environment / Infrastructure`, `Test Data`, `Test Code / Locator Drift`, or `Application Defect`), and writes `test-results/failure-analysis-report.md`.
- `suggestLocatorImprovements()` scans `ui/pages/*.ts` for CSS patterns (`input[name=...]`, `button[type="submit"]`, `.class-name`) and returns `LocatorSuggestion[]` recommending `getByRole`, `getByLabel`, `getByPlaceholder`, or `getByTestId`.
