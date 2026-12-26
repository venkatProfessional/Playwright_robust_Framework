# `/plan-story` Flow & Complete Framework File Reference

This document explains in detail:
1. **What happens when you run `/plan-story` (or `npm run ai:plan` / `npm run ai:broker`)** — which files are read, which files are affected, and where code is actually written.
2. **The exact purpose of every file and folder** in this Playwright + Agentic AI framework.

---

## 1. What Happens When You Give `/plan-story`?

```mermaid
flowchart LR
  User["You run /plan-story or npm run ai:plan"] --> Cmd["Reads .opencode/commands/plan-story.md or lib/ai/cli.ts"]
  Cmd --> Ctx["Loads AGENTS.md + agents/test-planner.agent.md + skills/ + prompts/"]
  Ctx --> Mode{"Which tool ran it?"}
  Mode -->|npm run ai:plan| Out1["Prints Test Plan to Terminal (No files modified)"]
  Mode -->|npm run ai:broker -- test-planner| Out2["Updates tasks/board.md + writes .agent-runs/run-*.json + runs ai:gate"]
  Mode -->|OpenCode /plan-story| Out3["Outputs Test Plan (Only writes if you ask to save plan/tasks)"]
  Out3 --> Gen["Next Step: /generate-test writes actual code into ui/pages/, fixtures/, data/, tests/"]
```

### 1.1 Files READ During `/plan-story`
When you trigger `/plan-story` (in OpenCode or Claude) or `npm run ai:plan -- "<story>"` (in terminal):

1. **Command / Entrypoint**:
   - OpenCode: `.opencode/commands/plan-story.md` (and `opencode.json` -> `AGENTS.md`, `skills/README.md`)
   - Claude: `.claude/commands/plan-story.md`
   - Terminal CLI: `lib/ai/cli.ts` (`plan` case) -> `lib/ai/agent-runner.ts` (`buildAgentContext`)
2. **Context & Rules Loaded**:
   - `AGENTS.md` — Repository directory map, global auth rules, locator priority, zero `waitForTimeout()` rule.
   - `agents/test-planner.agent.md` — Instructs the planner to inspect existing `tests/`, `ui/pages/`, `api/clients/`, `fixtures/test.context.ts`, and `data/`.
   - `skills/atomic-tests.skill.md` & `skills/fixtures.skill.md` — Ensures planned tests are parallel-safe and reuse fixtures.
   - `prompts/new-test-from-story.v1.md` — Template for turning a user story into a structured test plan.
   - `.claude/ownership.json` *(when using `ai:broker`)* — Scopes `test-planner` to `tasks/**`, `tests/**`, `documenations/**`.

### 1.2 Files AFFECTED / WRITTEN During `/plan-story` vs `/generate-test`

| Action | Does it write test code? | Files Modified / Created |
|---|---|---|
| **`npm run ai:plan -- "<story>"`** | **No** | **None.** Prints the test plan to your terminal stdout. |
| **`npm run ai:broker -- test-planner "<story>"`** | **No** | Updates `tasks/board.md` (`in_progress` -> `done`), creates `.agent-runs/<runId>.json`, appends `.agent-runs/runs.jsonl`, and runs `npm run ai:gate`. |
| **OpenCode `/plan-story <story>`** | **No** (planning only) | Outputs the test plan in chat. If you ask it to record the plan, `test-planner` ownership allows writing under `tasks/**`, `documenations/**`, or `tests/**`. |
| **OpenCode `/generate-test <story>`** | **Yes — writes code** | Writes/updates code in: `ui/pages/*.page.ts`, `api/clients/*.client.ts`, `fixtures/test.context.ts`, `data/factories/*.factory.ts`, and `tests/*.spec.ts`. |
| **`npm run ai:analyze`** | **No** (report only) | Reads `test-results/results.json` and writes `test-results/failure-analysis-report.md`. |
| **`npm run ai:heal`** | **No** (suggestions only) | Scans `ui/pages/*.ts` and prints locator improvement suggestions to stdout (never modifies `tests/` assertions). |

> **Key Takeaway:** `/plan-story` is the **design/planning phase** (it reads your existing framework and produces scenarios + reuse map). `/generate-test` (or asking OpenCode to implement the plan) is the **code-writing phase** that creates or updates files in `ui/pages/`, `api/clients/`, `fixtures/test.context.ts`, `data/`, and `tests/`.

---

## 2. Complete Purpose of Every File in the Framework

### 2.1 Root Configuration & Governance Files
| File | Purpose |
|---|---|
| `AGENTS.md` | Central AI constitution: enforces folder structure, `storageState` rules, locator priority, zero `waitForTimeout()`, strict TS, and `npm run ai:gate`. |
| `package.json` | Defines npm scripts (`test`, `test:chromium`, `test:ui`, `test:api`, `test:db`, `report`, `allure:*`, `typecheck`, `ai:*`) and dependencies. |
| `playwright.config.ts` | Playwright configuration: `setup` + `chromium` projects, `baseURL` (`https://www.saucedemo.com/`), `storageState`, screenshots/videos/traces, HTML/Allure/JSON reporters. |
| `tsconfig.json` | TypeScript compiler settings (`strict: true`, `es2020`, `commonjs`). |
| `.env.dev` | Active dev environment variables (`BASE_URL`, `USERNAME`, `PASSWORD`, `LOG_LEVEL`, `AI_PROVIDER`, optional API keys). |
| `.env.example` | Safe template showing required environment variables without real secrets. |
| `.gitignore` | Prevents committing `node_modules/`, `playwright/.auth/`, `test-results/`, `playwright-report/`, `allure-results/`, `.worktrees/`, `.agent-runs/*.json`, `screenshots/`. |
| `opencode.json` | OpenCode v2.6+ config: auto-loads `AGENTS.md` and `skills/README.md`, and configures optional local Ollama provider. |
| `.eslintrc.cjs` | ESLint rules (`playwright/no-wait-for-timeout`, `playwright/prefer-web-first-assertions`, `@typescript-eslint/no-explicit-any`). |
| `.prettierrc.json` | Code formatting rules (single quotes, 4-space tab width, semicolons). |
| `README.md` | Project overview, setup instructions, and index linking to all guides in `documenations/`. |

### 2.2 Application Under Test: UI, API, Data, Fixtures & Tests
| Path | Purpose |
|---|---|
| `ui/pages/base.page.ts` | Base Page Object class providing shared `navigate()`, `getTitle()`, `waitAndClick()`, `waitAndType()`, `getText()` helpers. |
| `ui/pages/login.page.ts` | SauceDemo Login Page Object (`getByPlaceholder('Username')`, `getByPlaceholder('Password')`, `getByRole('button', { name: 'Login' })`, `[data-test="error"]`). |
| `ui/pages/dashboard.page.ts` | SauceDemo Inventory/Dashboard Page Object (`[data-test="inventory-container"]`, `[data-test="title"]`). |
| `api/clients/auth.client.ts` | Auth API client extending `RequestWrapper`. |
| `api/clients/product.client.ts` | Product API client extending `RequestWrapper` (`createProduct()`). |
| `api/clients/user.client.ts` | User API client extending `RequestWrapper` (`createUser()`, `getUser()`). |
| `fixtures/test.context.ts` | Playwright `test.extend<MyFixtures>` dependency injection wiring `loginPage`, `dashboardPage`, `authClient`, `userClient`, `productClient`, `dbClient`, and `logTestInfo`. |
| `data/uiLoginData.json` | SauceDemo JSON test data for valid/invalid login cases. |
| `data/productData.json` & `data/productData.xlsx` | JSON and Excel test data for `product.api.spec.ts`. |
| `data/factories/product.factory.ts` | Dynamic `@faker-js/faker` payload builder (`buildProductPayload(overrides)`). |
| `tests/auth.setup.ts` | Global setup test: logs in once to `BASE_URL` and saves session state to `playwright/.auth/user.json`. |
| `tests/login.flow.spec.ts` | Data-driven SauceDemo login test spec (resets `storageState` to test logged-out login flows). |
| `tests/product.api.spec.ts` | API test suite for product creation (JSON, Excel, and negative validation cases). |
| `tests/user.lifecycle.spec.ts` | API lifecycle tests for user creation and retrieval. |
| `tests/product.db.spec.ts` | DB validation test using `dbClient` fixture. |
| `tests/sanity.spec.ts` | Deliberately failing sanity test to verify screenshot/video/failure reporting. |

### 2.3 Shared Libraries (`lib/`)
| Path | Purpose |
|---|---|
| `lib/config/env.ts` | Loads `.env.${ENV \|\| 'dev'}` and exposes `Env.BASE_URL`, `Env.USERNAME`, `Env.PASSWORD`, `Env.DB_CONNECTION_STRING`. |
| `lib/api/request.wrapper.ts` | HTTP wrapper around Playwright `APIRequestContext` (`get`, `post`, `put`, `delete`). |
| `lib/db/db.client.ts` | Database client wrapper (currently mock; ready for `pg` integration). |
| `lib/logger/logger.ts` | Pino structured logger with `pino-pretty` formatting. |
| `lib/logger.ts` | Secret-redacting logger wrapper (`redactSecrets()`) that masks `sk-...`, `AIza...`, `Bearer ...`, `ghp_...`, and Slack tokens. |
| `lib/screenshot.helper.ts` | Organizes manual suite screenshots into `screenshots/captured/<suite>/` and failure screenshots into `screenshots/failures/`. |
| `lib/utils/assertions.ts` | Custom assertion helper with Pino logging. |
| `lib/utils/excel.parser.ts` | Converts `.xlsx` sheets into JSON test data arrays. |
| `lib/utils/schema.validator.ts` | Zod `validateSchema()` helper for strict API response validation. |

### 2.4 Agentic AI Engine (`lib/ai/`)
| Path | Purpose |
|---|---|
| `lib/ai/cli.ts` | CLI entrypoint for `ai:plan`, `ai:generate`, `ai:analyze`, `ai:heal`, `ai:review`, `ai:broker`, and `ai:gate`. |
| `lib/ai/ai-provider.ts` | Provider abstraction (`none`, `opencode`, `openai`, `gemini`, `claude`, `openrouter`, `local`) with temp-file OpenCode execution and offline fallback. |
| `lib/ai/agent-runner.ts` | Assembles `AGENTS.md` + `agents/<role>.agent.md` + `skills/*.skill.md` + `prompts/*.v1.md` and calls `invokeAI()`. |
| `lib/ai/core-broker.ts` | Orchestrates agent dispatch: enforces `.claude/ownership.json`, updates `tasks/board.md`, manages worktrees, runs `EvalGate`, and writes `.agent-runs/` logs. |
| `lib/ai/eval-gate.ts` | Deterministic quality gate: `tsc --noEmit`, ESLint (if installed), `waitForTimeout(` scan, and `npx playwright test --list`. |
| `lib/ai/worktree-manager.ts` | Creates and merges isolated `agent/<role>/<runId>` Git worktrees only when `EvalGate` passes. |
| `lib/ai/task-board.ts` | Reads and updates task status rows in `tasks/board.md`. |
| `lib/ai/run-logger.ts` | Writes secret-redacted execution records to `.agent-runs/<runId>.json` and `.agent-runs/runs.jsonl`. |
| `lib/ai/failure-analyzer.ts` | Recursively parses `test-results/results.json`, classifies failures into 4 categories, and writes `test-results/failure-analysis-report.md`. |
| `lib/ai/self-healer.ts` | Scans `ui/pages/` for brittle CSS selectors and suggests semantic Playwright locators without modifying test assertions. |

### 2.5 AI Roles, Prompts, Skills & Governance
| Directory | Purpose |
|---|---|
| `agents/*.agent.md` | 8 specialized AI role definitions (`orchestrator`, `test-planner`, `test-generator`, `playwright-executor`, `failure-analyzer`, `self-healing`, `api-testing`, `code-reviewer`). |
| `prompts/*.v1.md` | Versioned prompt templates (`onboarding`, `new-page-object`, `add-fixture`, `new-api-state-builder`, `new-test-from-story`, `refactor-to-web-first`). |
| `skills/*.skill.md` | Composable rules (`assertions`, `atomic-tests`, `datafactory`, `fixtures`, `pages`, `schema-validation`). |
| `.claude/` | `ownership.json` (path permissions per agent), `settings.json`, `hooks/eval-gate-hook.mjs`, `commands/*.md`, `agents/README.md`. |
| `.opencode/commands/` | Slash commands (`plan-story.md`, `generate-test.md`, `analyze-failures.md`, `eval-gate.md`) for OpenCode. |
| `.husky/pre-commit` | Pre-commit hook running `npm run ai:gate`. |
| `.github/workflows/playwright.yml` | GitHub Actions CI running `typecheck`, `ai:gate`, `npx playwright test`, and uploading artifacts. |
| `tasks/board.md` | Live AI task board tracking brokered runs. |
| `.agent-runs/` | Audit logs (`<runId>.json`, `runs.jsonl`) for every brokered AI run. |

### 2.6 Documentation & Generated Output Folders
| Path | Purpose |
|---|---|
| `documenations/` | All framework guides (`FRAMEWORK_GUIDE.md`, `GLOBAL_AUTH_SETUP.md`, `RUNNING_UI_AUTOMATION.md`, `RUNNING_API_AUTOMATION.md`, `RUNNING_DB_VALIDATIONS.md`, `AI_INTEGRATION_GUIDE.md`, `AI_OPENCODE_WORKFLOW_GUIDE.md`, `TANGLISH_STEP_BY_STEP_GUIDE.md`, `PLAN_STORY_AND_FILE_MAP.md`, `inject-ai-into-existing-framework.v1.md`). |
| `playwright/.auth/user.json` | Runtime-generated browser auth state created by `tests/auth.setup.ts`. |
| `test-results/` | Playwright `results.json`, `failure-analysis-report.md`, traces, and failure videos. |
| `playwright-report/` | Interactive Playwright HTML report. |
| `allure-results/` | Raw Allure test result payloads and attachments. |
| `screenshots/` | `screenshots/failures/` (auto failure captures) and `screenshots/captured/<suite>/` (manual suite captures). |
