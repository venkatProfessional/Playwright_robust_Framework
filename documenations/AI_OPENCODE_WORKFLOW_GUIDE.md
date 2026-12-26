# AI & OpenCode Workflow Guide — How to Run Flows & Where Code Is Saved

This guide explains how to run your Playwright automation flows (for `https://www.saucedemo.com/`) using **OpenCode** and the framework's built-in **AI CLI (`lib/ai/cli.ts`)**, and shows **exactly where generated code, task logs, reports, and screenshots are saved**.

---

## 1. Prerequisites & Configuration

### 1.1 Environment Variables (`.env.dev`)
Open `.env.dev` at the project root and set `AI_PROVIDER`:

```env
BASE_URL=https://www.saucedemo.com/
USERNAME=standard_user
PASSWORD=secret_sauce

# Choose your AI provider:
# none (offline default) | opencode | openai | gemini | claude | openrouter | local
AI_PROVIDER=opencode
OPENCODE_MODEL=
```

- **`AI_PROVIDER=none`** *(default)*: Runs offline in deterministic fallback mode without requiring API keys or OpenCode installed.
- **`AI_PROVIDER=opencode`**: Routes `npm run ai:*` commands through your local `opencode` CLI.
- **`AI_PROVIDER=local`**: Connects to a local OpenAI-compatible server (e.g., Ollama at `http://localhost:11434/v1`).

### 1.2 OpenCode Project Configuration (`opencode.json` & `.opencode/`)
- **`opencode.json`** (repo root) tells OpenCode to automatically load:
  - `AGENTS.md` (central repository rules and directory map)
  - `skills/README.md` (Playwright & TypeScript standards)
  - Optional local Ollama provider (`http://localhost:11434/v1`)
- **`.opencode/commands/`** provides reusable slash commands inside OpenCode:
  - `plan-story.md`
  - `generate-test.md`
  - `analyze-failures.md`
  - `eval-gate.md`

---

## 2. Two Ways to Run Your Flow with AI / OpenCode

### Way A: Using Interactive OpenCode CLI (Writes Files Directly to Repo)
When you run `opencode` directly in the repository root:

```bash
opencode
```

1. OpenCode reads `opencode.json` -> `AGENTS.md` + `skills/README.md`.
2. You can invoke a command (from `.opencode/commands/`) or ask OpenCode in plain English, for example:
   > *"Generate an inventory add-to-cart test for https://www.saucedemo.com/ following AGENTS.md"*
3. OpenCode follows `AGENTS.md` and `.claude/ownership.json` and **writes/edits files directly inside the existing framework folders** (see Section 3 below).
4. Always run the mandatory Eval Gate afterwards:
   ```bash
   npm run ai:gate
   ```

---

### Way B: Using the Framework AI CLI (`npm run ai:*`)
The framework exposes CLI commands in `package.json` backed by `lib/ai/cli.ts`:

1. **Plan a Flow (`test-planner`):**
   ```bash
   npm run ai:plan -- "SauceDemo add to cart and checkout flow"
   ```
2. **Generate Test / POM Prompt Output (`test-generator`):**
   ```bash
   npm run ai:generate -- "Create InventoryPage and cart spec for SauceDemo"
   ```
3. **Dispatch via Core Broker (Tracks Board + Run Logs + Eval Gate):**
   ```bash
   npm run ai:broker -- test-planner "Verify SauceDemo login and inventory flow"
   ```
4. **Run the Mandatory Eval Gate:**
   ```bash
   npm run ai:gate
   ```
   Runs `tsc --noEmit`, ESLint (if installed), `waitForTimeout(` anti-pattern scan across `ui/`, `api/`, `fixtures/`, `tests/`, and `npx playwright test --list`.
5. **Run Your Playwright Tests (Headed or Headless):**
   ```bash
   npx playwright test tests/login.flow.spec.ts --headed
   ```
6. **Analyze Failures After a Run:**
   ```bash
   npm run ai:analyze
   ```
7. **Get Self-Healing Locator Suggestions:**
   ```bash
   npm run ai:heal
   ```
8. **Run AI Code Review:**
   ```bash
   npm run ai:review
   ```

> **How `AI_PROVIDER=opencode` works under the hood (`lib/ai/ai-provider.ts`):**
> To avoid Windows command-line length limits, `callOpenCode()` writes the combined system prompt (`AGENTS.md` + `agents/<role>.agent.md` + `skills/*.skill.md` + `prompts/*.v1.md`) and your task to a temporary file in `os.tmpdir()`, runs `opencode run --archived --file <tempFile>`, prints the result to stdout, and deletes the temporary file.
> - `npm run ai:plan`, `ai:generate`, and `ai:review` print the generated output to your terminal.
> - `npm run ai:broker` also updates `tasks/board.md`, writes `.agent-runs/<runId>.json`, appends `.agent-runs/runs.jsonl`, and runs `EvalGate`.

---

## 3. Where Every Type of Code & Artifact Is Saved

Per `AGENTS.md`, **no parallel folders like `src/pages/` are ever created**. All code goes into the existing framework directories:

| What Was Created / Updated | Exact Save Location | Purpose |
|---|---|---|
| **Page Objects** | `ui/pages/*.page.ts` | Page classes extending `BasePage` (e.g., `login.page.ts`, `dashboard.page.ts`) |
| **API Clients** | `api/clients/*.client.ts` | API classes extending `RequestWrapper` (e.g., `auth.client.ts`, `product.client.ts`, `user.client.ts`) |
| **Fixtures (DI)** | `fixtures/test.context.ts` | Wires Page Objects, API clients, and `dbClient` into `test` |
| **Static Test Data** | `data/*.json`, `data/*.xlsx` | Data-driven inputs (e.g., `data/uiLoginData.json`) |
| **Dynamic Data Factories** | `data/factories/*.factory.ts` | `@faker-js/faker` builders with `Partial<T>` overrides (e.g., `product.factory.ts`) |
| **Playwright Test Specs** | `tests/*.spec.ts` | Test files importing `{ test, expect }` from `../fixtures/test.context` |
| **Global Auth Setup & State** | `tests/auth.setup.ts` & `playwright/.auth/user.json` | Runs once in `setup` project and caches logged-in browser state |
| **AI Task Board** | `tasks/board.md` | Tracks `pending` / `in_progress` / `done` / `blocked` broker tasks |
| **AI Execution Logs** | `.agent-runs/<runId>.json` & `.agent-runs/runs.jsonl` | Stores `loadedFiles`, `assumptions`, `failures`, and `evalGatePassed` |
| **Playwright JSON Report** | `test-results/results.json` | Input consumed by `npm run ai:analyze` |
| **Failure Analysis Report** | `test-results/failure-analysis-report.md` | Categorized failure report generated by `npm run ai:analyze` |
| **Failure Screenshots** | `screenshots/failures/` & `test-results/` | Captured automatically on test failures |
| **Manual Suite Screenshots** | `screenshots/captured/<suite>/` | Saved when calling `captureSuiteScreenshot()` from `lib/screenshot.helper.ts` |
| **HTML & Allure Reports** | `playwright-report/` & `allure-results/` | View via `npx playwright show-report` or `npx allure serve allure-results` |
| **Isolated Git Worktrees** | `.worktrees/<agent>-<runId>` | Temporary isolated worktrees when `useWorktree: true` is used in `core-broker.ts` (merged & cleaned up after `EvalGate` passes) |

---

## 4. Quick End-to-End Checklist (SauceDemo)

1. Verify `.env.dev` has `BASE_URL=https://www.saucedemo.com/`, `USERNAME=standard_user`, `PASSWORD=secret_sauce`.
2. Run `npm run ai:broker -- test-planner "Plan SauceDemo checkout flow"` -> check `tasks/board.md` and `.agent-runs/`.
3. Use OpenCode (`opencode`) or `npm run ai:generate` to add new Page Objects in `ui/pages/`, wire them in `fixtures/test.context.ts`, and add specs in `tests/`.
4. Run `npm run ai:gate` -> confirm `"passed": true`.
5. Run `npx playwright test tests/login.flow.spec.ts --headed` -> watch the browser execute against SauceDemo.
6. If any test fails, run `npm run ai:analyze` (inspect `test-results/failure-analysis-report.md`) and `npm run ai:heal` for locator suggestions in `ui/pages/`.
