# Master Prompt: Inject Agentic AI Automation Into Existing `Playwright_framework`

> Copy and paste this entire prompt into OpenCode / your AI coding agent inside your existing `Playwright_framework` repository.

---

```markdown
# MISSION: INJECT ENTERPRISE AGENTIC AI AUTOMATION INTO MY EXISTING PLAYWRIGHT FRAMEWORK

Act as a Senior QA Automation Architect, Playwright Framework Engineer, and AI Agent Systems Developer.

I already have a working Playwright framework (`Playwright_framework`) with this structure:
- `api/clients/` — Existing API clients
- `data/` — Existing test data
- `fixtures/` — Existing Playwright fixtures
- `lib/` — Existing shared utilities/helpers
- `playwright/` — Existing Playwright auth/storageState/helpers
- `scripts/` — Existing helper scripts
- `tests/` — Existing automated tests
- `ui/` — Existing Page Objects / UI modules
- `.env.dev` — Environment configuration
- `playwright.config.ts`, `package.json`, `tsconfig.json` (if present)
- `GLOBAL_AUTH_SETUP.md`, `RUNNING_API_AUTOMATION.md`, `RUNNING_DB_VALIDATIONS.md`, `RUNNING_UI_AUTOMATION.md`, `README.md`

Your job is to **inject** the complete Agentic AI Automation ecosystem into this existing framework WITHOUT breaking, overwriting, or duplicating any existing working tests, fixtures, API clients, UI modules, or auth setups.

---

## PHASE 1: ANALYZE MY EXISTING FRAMEWORK FIRST (MANDATORY)

Before creating or editing ANY file:
1. Inspect `package.json`, `playwright.config.ts`, `tsconfig.json`, `.gitignore`, and `.env.dev` (never print or commit real secrets).
2. Read `GLOBAL_AUTH_SETUP.md`, `RUNNING_API_AUTOMATION.md`, `RUNNING_DB_VALIDATIONS.md`, and `RUNNING_UI_AUTOMATION.md` to understand how authentication, UI, API, and DB validations currently work.
3. Inspect existing files inside `ui/`, `api/clients/`, `fixtures/`, `data/`, `lib/`, `scripts/`, and `tests/` to learn:
   - Exact naming conventions, folder layout, and TypeScript path aliases.
   - How fixtures and `storageState` / global auth are wired.
   - How API clients, DB helpers, and UI Page Objects are structured.
4. Preserve 100% of existing working code. Adapt all new AI components to match my existing folder conventions (do NOT invent a parallel `src/pages/` if my framework uses `ui/`, `api/clients/`, `fixtures/`, `data/`, `lib/`).

---

## PHASE 2: CREATE `AGENTS.md` (CENTRAL AI CONSTITUTION FOR THIS REPO)

Create `AGENTS.md` at the project root tailored specifically to **my** `Playwright_framework` structure:
1. Document my exact directory map (`api/clients/`, `ui/`, `fixtures/`, `data/`, `lib/`, `playwright/`, `scripts/`, `tests/`, `allure-results/`, `playwright-report/`, `test-results/`).
2. Document my existing auth setup (`GLOBAL_AUTH_SETUP.md`), API rules (`RUNNING_API_AUTOMATION.md`), DB validation rules (`RUNNING_DB_VALIDATIONS.md`), and UI rules (`RUNNING_UI_AUTOMATION.md`) so every AI agent strictly follows them.
3. Enforce Playwright & TypeScript standards:
   - Zero `page.waitForTimeout()` or arbitrary sleeps.
   - Web-first assertions (`await expect(locator).toBeVisible()`, `toHaveText()`, `toHaveCount()`, `expect.poll()`).
   - Locator priority: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId`.
   - Atomic, isolated, parallel-safe tests reusing my existing `fixtures/`, `ui/`, `api/clients/`, `data/`, and `lib/`.
   - Strict TypeScript (no `any`), no hardcoded credentials/secrets.
   - Every AI-generated code change must pass the **Eval Gate** (`npm run ai:gate`).

---

## PHASE 3: INJECT ALL AGENTIC AI FILES & FEATURES

Create the following files adapted to my existing repository:

### 1. Specialized AI Agents (`agents/`)
Create 8 role definitions (`*.agent.md`) referencing my actual folders (`ui/`, `api/clients/`, `fixtures/`, `tests/`):
- `agents/orchestrator.agent.md`
- `agents/test-planner.agent.md`
- `agents/test-generator.agent.md`
- `agents/playwright-executor.agent.md`
- `agents/failure-analyzer.agent.md`
- `agents/self-healing.agent.md` (must NEVER weaken assertions to hide real app defects)
- `agents/api-testing.agent.md`
- `agents/code-reviewer.agent.md`

### 2. Reusable Prompt Library (`prompts/`)
Create `prompts/README.md` and versioned prompts adapted to my folders:
- `prompts/add-fixture.v1.md` (targets `fixtures/`)
- `prompts/new-api-state-builder.v1.md` (targets `api/clients/`)
- `prompts/new-page-object.v1.md` (targets `ui/`)
- `prompts/new-test-from-story.v1.md` (targets `tests/` reusing `fixtures/`, `ui/`, `api/clients/`, `data/`)
- `prompts/onboarding.v1.md`
- `prompts/refactor-to-web-first.v1.md`

### 3. Composable Playwright Skills (`skills/`)
Create `skills/README.md` and focused skills (agents load only relevant skills per task):
- `skills/assertions.skill.md`
- `skills/atomic-tests.skill.md`
- `skills/datafactory.skill.md`
- `skills/fixtures.skill.md`
- `skills/pages.skill.md`
- `skills/schema-validation.skill.md`

### 4. Executable AI Orchestration Engine (`lib/ai/` or `ai/`)
Place in `lib/ai/` (or match my TypeScript root) and ensure `tsconfig.json` compiles it cleanly:
- `ai-provider.ts`: Supports `none` (default, zero keys required), `opencode` (writes prompt to a temp file and runs `opencode run --archived --file <tempFile>` with optional `--model` to avoid Windows command-line length limits), `openai`, `gemini`, `claude`, `openrouter`, and `local` (Ollama). Graceful offline fallback when unconfigured.
- `agent-runner.ts`: Loads `AGENTS.md` + `agents/<role>.agent.md` + relevant `skills/*.skill.md` + `prompts/*.v1.md`.
- `core-broker.ts`: Dispatches agents, enforces `.claude/ownership.json`, updates `tasks/board.md`, logs to `.agent-runs/`, manages Git worktrees, and runs `EvalGate` before marking any task `done`.
- `eval-gate.ts`: Deterministic gate running `tsc --noEmit`, ESLint (if configured), `waitForTimeout(` anti-pattern scan across `ui/`, `api/`, `fixtures/`, `tests/`, and optional `npx playwright test --list`.
- `worktree-manager.ts`: Creates isolated `agent/<name>/<runId>` Git worktrees and merges back only when `EvalGate` passes.
- `task-board.ts` & `run-logger.ts`: Updates `tasks/board.md` and writes structured logs (`assumptions`, `failures`, `evalGatePassed`) to `.agent-runs/<runId>.json` and `runs.jsonl`.
- `failure-analyzer.ts`: Recursively traverses nested `suite.suites` in `test-results/results.json`, classifies failures (`Application Defect` | `Test Code / Locator Drift` | `Environment / Infrastructure` | `Test Data`), and writes `test-results/failure-analysis-report.md`.
- `self-healer.ts`: Suggests resilient Playwright locators for `ui/` without touching test assertions.
- `cli.ts`: Exposes `plan`, `generate`, `analyze`, `heal`, `review`, `broker`, and `gate`.

### 5. Helpers, Security & Screenshot Organization (Add If Missing)
- **Secret Redaction Logger (`lib/logger.ts`):** Redact API keys (`sk-...`, `AIza...`) and `Bearer` tokens in all AI/test logs.
- **Screenshot Organizer (`lib/screenshot.helper.ts`):** Organize manual captures into `screenshots/captured/<suite>/` and automatic failure screenshots into `screenshots/failures/` (wire into `fixtures/` teardown if not already present).
- **Schema Validator & Factories:** Ensure Zod `validateSchema()` helper and `@faker-js/faker` factory pattern with `Partial<T>` overrides are available for new tests.

### 6. Governance, CI/CD, Linting & OpenCode Integration
- `.claude/ownership.json`: Map ownership strictly to my actual paths (`ui/**`, `api/clients/**`, `fixtures/**`, `data/**`, `tests/**`).
- `.claude/settings.json`, `.claude/hooks/eval-gate-hook.mjs`, `.claude/commands/`, `.claude/agents/README.md`.
- `tasks/board.md` and `.agent-runs/README.md`.
- `opencode.json` (OpenCode `v2.6+` schema): Set `"instructions": ["AGENTS.md", "skills/README.md"]` and use `"providers"` with `"package": "aisdk:@ai-sdk/openai-compatible"` and `"settings": { "baseURL": "http://localhost:11434/v1" }` for optional local Ollama.
- `.opencode/commands/`: `plan-story.md`, `generate-test.md`, `analyze-failures.md`, `eval-gate.md`.
- **Linting & Hooks (add only if missing):** `.eslintrc.cjs` (`eslint-plugin-playwright` with `playwright/no-wait-for-timeout: error`, `playwright/prefer-web-first-assertions: error`, `@typescript-eslint/no-explicit-any: error`), `.prettierrc.json`, `.husky/pre-commit`, and `.github/workflows/playwright.yml` (CI running `typecheck`, `lint`, Playwright tests, and uploading `playwright-report/`, `test-results/`, `screenshots/`, `allure-results/`).

### 7. Safe Merging With Existing Configs
- **`package.json`**: Preserve all existing scripts and dependencies. Only ADD `ai:plan`, `ai:generate`, `ai:analyze`, `ai:heal`, `ai:review`, `ai:broker`, `ai:gate`, `typecheck` (if missing), and `tsx` (if missing).
- **`.env.dev` / `.env.example`**: Preserve all existing variables; append optional `AI_PROVIDER=none`, `OPENCODE_MODEL=`, `OPENAI_API_KEY=`, `GEMINI_API_KEY=`, `ANTHROPIC_API_KEY=`, `OPENROUTER_API_KEY=`, `LOCAL_AI_BASE_URL=`.
- **`.gitignore`**: Append `.worktrees/`, `.agent-runs/*.json`, `.agent-runs/*.jsonl`, `screenshots/captured/` without removing existing rules.
- **`playwright.config.ts`**: Preserve existing projects, auth setup, and baseURL. Only ensure JSON reporter (`test-results/results.json`) is enabled alongside existing reporters so `FailureAnalyzer` works.
- **Integration Guide:** Create `docs/AI_INTEGRATION_GUIDE.md` explaining how the injected AI layer works with my existing `ui/`, `api/clients/`, `fixtures/`, `lib/`, and `tests/`.

---

## PHASE 4: VALIDATION (REQUIRED BEFORE FINISHING)

After implementing:
1. Run `npx tsc --noEmit` (must pass with 0 errors).
2. Run `npm run ai:gate` (must return `passed: true`).
3. Run `npx playwright test --list` (verify all existing tests still discover cleanly).
4. Run `npm run ai:broker -- test-planner "Verify existing framework integration"` and confirm `tasks/board.md` and `.agent-runs/` update properly.
5. Report exact files created/modified and exact command outputs. Do not claim any check passed unless you ran it after your final edit.
```
