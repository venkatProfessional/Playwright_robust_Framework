# File Impact Analysis

This table classifies **every major file in the repository** by its exact role during a new user story workflow (Planning -> Generation -> EvalGate -> Execution -> Failure Analysis).

**Legend for Workflow Phases:**
- **Read-Only**: Loaded as configuration, rules, or context; never modified by the AI workflow.
- **Modified (Conditional)**: Updated only when a new feature/story requires a new Page Object, fixture, data case, or test.
- **Newly Created (Conditional)**: Created only when a new Page Object, API client, factory, or spec is needed.
- **Written Automatically (Runtime)**: Written automatically by `ai:broker`, `ai:analyze`, or Playwright execution.
- **Executed**: Run as code during the workflow.

---

## 1. File Impact Matrix

| File Path | Purpose | Input | Processing | Output | Dependencies | Modified on New Story? | Executed? |
|---|---|---|---|---|---|---|---|
| `AGENTS.md` | Central AI constitution | Read by AI agents | Defines rules & folder map | Constraints in prompt | None | **No** (Read-only) | No |
| `agents/*.agent.md` | 8 AI role definitions | Read by `agent-runner.ts` | Provides role instructions | System prompt section | `AGENTS.md` | **No** (Read-only) | No |
| `prompts/*.v1.md` | Versioned prompt templates | Read by `agent-runner.ts` | Provides task structure | System prompt section | `skills/` | **No** (Read-only) | No |
| `skills/*.skill.md` | Composable Playwright rules | Read by `agent-runner.ts` | Provides coding standards | System prompt section | None | **No** (Read-only) | No |
| `opencode.json` | OpenCode config | Read by `opencode` CLI | Loads `AGENTS.md` & `skills/README.md` | Agent session config | `AGENTS.md` | **No** (Read-only) | No |
| `.claude/ownership.json` | Path ownership per role | Read by `core-broker.ts` | Maps role -> allowed globs | Ownership scope string | None | **No** (Read-only) | No |
| `lib/ai/cli.ts` | AI CLI entrypoint | `process.argv` | Routes subcommands | Console JSON/text + exit code | `agent-runner`, `core-broker`, `eval-gate`, `failure-analyzer`, `self-healer` | **No** | **Yes** (`npm run ai:*`) |
| `lib/ai/agent-runner.ts` | Context assembler | `AgentRunOptions` | Reads md files & calls `invokeAI` | `{ context, response }` | `ai-provider.ts` | **No** | **Yes** |
| `lib/ai/ai-provider.ts` | LLM/OpenCode adapter | `AIRequest` | Calls `opencode` or HTTP API or fallback | `AIResponse` | `lib/logger.ts` | **No** | **Yes** |
| `lib/ai/core-broker.ts` | Broker orchestrator | `BrokerDispatchOptions` | Updates board, runs agent & gate, logs run | `BrokerDispatchResult` | `agent-runner`, `eval-gate`, `task-board`, `run-logger`, `worktree-manager` | **No** | **Yes** (`ai:broker`) |
| `lib/ai/eval-gate.ts` | Deterministic quality gate | Workspace files | Runs `tsc`, `eslint`, regex scan, `pw --list` | `EvalGateResult` | `package.json`, `tsconfig.json` | **No** | **Yes** (`ai:gate`) |
| `lib/ai/failure-analyzer.ts` | Failure classifier | `test-results/results.json` | Traverses `suites` & classifies errors | `failure-analysis-report.md` | `lib/logger.ts` | **No** | **Yes** (`ai:analyze`) |
| `lib/ai/self-healer.ts` | Locator advisor | `ui/pages/*.ts` | Scans for CSS selectors | `LocatorSuggestion[]` | None | **No** | **Yes** (`ai:heal`) |
| `tasks/board.md` | Shared AI task board | `BoardTask` | Inserts/updates Markdown table row | Updated `board.md` | `task-board.ts` | **Written automatically** by `ai:broker` | No |
| `.agent-runs/<runId>.json` | Single run audit log | `AgentRunRecord` | Redacts secrets & writes JSON | JSON audit file | `run-logger.ts` | **Newly generated** by `ai:broker` | No |
| `.agent-runs/runs.jsonl` | Append-only run log | `AgentRunRecord` | Appends 1 JSON line per run | JSONL log | `run-logger.ts` | **Written automatically** by `ai:broker` | No |
| `ui/pages/base.page.ts` | Base Page Object | `Page` | Wraps `goto`, `click`, `fill`, `innerText` | Base methods | `lib/logger/logger.ts` | **No** (Reused) | **Yes** (at test runtime) |
| `ui/pages/login.page.ts` | SauceDemo Login POM | `Page`, credentials | Fills login form & reads error | `void` / `string` | `base.page.ts` | **Modified** only if login UI changes | **Yes** |
| `ui/pages/dashboard.page.ts` | SauceDemo Inventory POM | `Page` | Checks inventory & title | `boolean` / `string` | `base.page.ts` | **Modified** only if inventory header changes | **Yes** |
| `ui/pages/<new>.page.ts` | New feature POM | `Page` | Encapsulates new page locators/actions | Page actions | `base.page.ts` | **Newly created** if story adds a new page | **Yes** |
| `api/clients/*.client.ts` | API domain clients | `APIRequestContext` | Calls REST endpoints | `APIResponse` / token | `lib/api/request.wrapper.ts` | **Modified/Created** only for new API endpoints | **Yes** |
| `fixtures/test.context.ts` | Playwright DI fixtures | Playwright `base` | Instantiates POMs, API & DB clients | `{ test, expect }` | `ui/pages/*`, `api/clients/*`, `lib/db/db.client.ts` | **Modified** when adding a new POM or API client | **Yes** |
| `data/uiLoginData.json` | Login test cases | Static JSON | Supplies test records | Array of login cases | None | **Modified** if new login data cases added | **Read** at runtime |
| `data/factories/*.factory.ts` | Dynamic data builders | `Partial<T>` overrides | Generates `@faker-js/faker` objects | Typed payload | `@faker-js/faker` | **Modified/Created** for new entity payloads | **Yes** (if imported) |
| `tests/auth.setup.ts` | Global auth setup | `Env.BASE_URL`, `USERNAME`, `PASSWORD` | Logs in once & saves state | `playwright/.auth/user.json` | `fixtures/test.context.ts`, `lib/config/env.ts` | **No** | **Yes** (`setup` project) |
| `tests/<feature>.spec.ts` | Playwright test specs | Fixtures & data | Executes test steps & assertions | Pass/fail results | `fixtures/test.context.ts`, `lib/utils/assertions.ts` | **Modified/Created** for new test stories | **Yes** (`chromium` project) |
| `playwright.config.ts` | Playwright runner config | `.env.dev` | Configures projects, reporters, `baseURL` | Runner config | `dotenv` | **No** | **Yes** |
| `test-results/results.json` | JSON test report | Playwright test run | Serializes suites/specs/errors | JSON report | `playwright.config.ts` | **Newly generated** on every test run | No |
| `test-results/failure-analysis-report.md` | Triaged failure report | `results.json` | Summarizes categorized failures | Markdown report | `failure-analyzer.ts` | **Newly generated** by `ai:analyze` | No |
| `playwright/.auth/user.json` | Cached browser auth | `auth.setup.ts` | Stores cookies & localStorage | Auth JSON | `auth.setup.ts` | **Newly generated** by `setup` project | **Read** by `chromium` |
| `playwright-report/` & `allure-results/` | Test reports | Playwright test run | Renders HTML / Allure payloads | Report artifacts | `playwright.config.ts` | **Newly generated** on every test run | No |
