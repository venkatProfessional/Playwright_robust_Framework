# User Story to Automation Code — End-to-End Flow

This document traces the exact step-by-step lifecycle of turning a user story into working Playwright automation code using this repository's actual files.

**Sample User Story:**
> *Verify that a user can log in successfully with valid credentials.*

---

## Step 1: Where You Provide the User Story
You can provide the user story in three ways:
1. **Interactive OpenCode CLI (`opencode`)** using `.opencode/commands/plan-story.md` or `.opencode/commands/generate-test.md`.
2. **Claude Code** using `.claude/commands/plan-story.md` or `.claude/commands/generate-test.md`.
3. **Framework Terminal CLI (`package.json` scripts)**:
   - Planning only: `npm run ai:plan -- "Verify that a user can log in successfully with valid credentials"`
   - Generation prompt: `npm run ai:generate -- "Verify that a user can log in successfully with valid credentials"`
   - Brokered dispatch (with task board & run log): `npm run ai:broker -- test-planner "Verify that a user can log in successfully with valid credentials"`

---

## Step 2: Which File Initially Receives the Input?
- In **Terminal CLI** mode, `package.json` runs `tsx lib/ai/cli.ts <command> <story>`.
  - `lib/ai/cli.ts` parses `process.argv` and calls `runAgent()` (from `lib/ai/agent-runner.ts`) for `plan`/`generate`/`review`, or `dispatchBrokerTask()` (from `lib/ai/core-broker.ts`) for `broker`.
- In **Interactive OpenCode** mode, `opencode.json` instructs OpenCode to load `AGENTS.md` and `skills/README.md`, and `.opencode/commands/plan-story.md` / `generate-test.md` directs the AI to read the corresponding `agents/*.agent.md` and `prompts/*.v1.md` files.

---

## Step 3: Which Agent, Prompt, and Function Process It?
Inside `lib/ai/agent-runner.ts`:
1. `buildAgentContext()` reads and concatenates:
   - `AGENTS.md` (central rules)
   - `agents/test-planner.agent.md` (for `plan`) or `agents/test-generator.agent.md` (for `generate`)
   - Relevant `skills/*.skill.md` (`atomic-tests`, `fixtures`, `pages`, `assertions`, `datafactory`)
   - `prompts/new-test-from-story.v1.md`
2. `runAgent()` passes `{ systemPrompt, userPrompt: task }` to `invokeAI()` in `lib/ai/ai-provider.ts`.
3. `invokeAI()` checks `AI_PROVIDER` in `.env.dev`:
   - If `none`: returns an offline deterministic fallback preview.
   - If `opencode`: writes the prompt to a temp file and runs `opencode run --archived --file <tempFile>`.
   - If `openai` / `gemini` / `claude` / `openrouter` / `local`: calls the provider HTTP API.

---

## Step 4: How Requirements Are Analyzed
- During **planning** (`test-planner`), the agent checks:
  - Existing Page Objects in `ui/pages/` (`login.page.ts`, `dashboard.page.ts`)
  - Existing fixtures in `fixtures/test.context.ts`
  - Existing data in `data/uiLoginData.json`
  - Auth requirements in `AGENTS.md` & `documenations/GLOBAL_AUTH_SETUP.md` (e.g., login failure tests must reset `storageState` via `test.use({ storageState: { cookies: [], origins: [] } })`).

---

## Step 5–8: Where Code Is Selected, Updated, or Newly Created
**Important implementation distinction:**
- `npm run ai:plan`, `npm run ai:generate`, and `npm run ai:review` in `lib/ai/cli.ts` **only print the AI's response to stdout** — they do not write `.ts` files to disk by themselves.
- `npm run ai:broker` writes governance records to `tasks/board.md` and `.agent-runs/<runId>.json` (and optionally creates a Git worktree), then runs `EvalGate`.
- **Actual code writing** is performed by your interactive AI coding agent (OpenCode / Claude Code) or by you applying the generated code into:
  1. **Page Objects** (`ui/pages/*.page.ts`): Reuse `LoginPage` and `DashboardPage` if they exist, or create a new `<feature>.page.ts` extending `BasePage`.
  2. **Fixtures** (`fixtures/test.context.ts`): Add any new Page Object or API client to `MyFixtures` and `base.extend<MyFixtures>({ ... })`.
  3. **Test Data** (`data/uiLoginData.json` or `data/factories/*.factory.ts`): Add test cases or `@faker-js/faker` builders.
  4. **Test Spec** (`tests/*.spec.ts`): Create or update a spec importing `{ test, expect }` from `../fixtures/test.context`.

---

## Step 9: How Locators, Test Data, Page Objects, and Test Cases Are Handled
- **Locators**: Defined inside `ui/pages/*.page.ts` following `AGENTS.md` priority (`getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId`). For example, `ui/pages/login.page.ts` uses `page.getByPlaceholder('Username')`, `page.getByPlaceholder('Password')`, and `page.getByRole('button', { name: 'Login' })`.
- **Test Data**: Loaded from `data/uiLoginData.json` (or `data/factories/product.factory.ts` for dynamic API payloads).
- **Test Cases**: Written in `tests/login.flow.spec.ts` using `loginPage` and `dashboardPage` fixtures from `fixtures/test.context.ts`.

---

## Step 10: How the Framework Validates & Executes the Test
1. **Eval Gate (`npm run ai:gate`)**:
   - `lib/ai/eval-gate.ts` runs `npx tsc --noEmit`, ESLint (if installed), scans `ui/`, `api/`, `fixtures/`, `tests/` for `waitForTimeout(`, and runs `npx playwright test --list`.
2. **Playwright Execution (`npx playwright test tests/login.flow.spec.ts --headed` or `npm run test:chromium`)**:
   - `playwright.config.ts` runs the `setup` project (`tests/auth.setup.ts`) first, saving `playwright/.auth/user.json`.
   - Then `chromium` runs the spec (`tests/login.flow.spec.ts` resets `storageState` so it starts logged out).

---

## Step 11: Where Results, Screenshots, Logs, and Reports Are Stored
- **Console / Pino Logs**: Printed to terminal via `lib/logger/logger.ts`.
- **JSON Test Results**: `test-results/results.json` (used by `npm run ai:analyze`).
- **HTML Report**: `playwright-report/index.html` (`npm run report`).
- **Allure Results**: `allure-results/` (`npm run allure:generate` & `npm run allure:open`).
- **Traces & Videos**: `test-results/<test-name>/trace.zip` and `video.webm`.
- **Screenshots**: Playwright `screenshot: 'on'` saves to `test-results/`; `lib/screenshot.helper.ts` saves to `screenshots/failures/` and `screenshots/captured/<suite>/`.
- **AI Run Logs & Task Board**: `.agent-runs/<runId>.json`, `.agent-runs/runs.jsonl`, and `tasks/board.md`.
- **Failure Analysis Report**: `test-results/failure-analysis-report.md` (when `npm run ai:analyze` is run).
