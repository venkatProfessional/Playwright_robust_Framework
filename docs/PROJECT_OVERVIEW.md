# Project Overview — `playwright_aiautomation_framework`

## 1. Purpose of the Project
`playwright_aiautomation_framework` is a **hybrid Playwright + TypeScript test automation framework** (UI + API + DB) enhanced with an **Agentic AI orchestration layer**.

It is designed around two core pillars:
1. **Classic Hybrid Test Automation**:
   - **UI Automation** using the Page Object Model (`ui/pages/`), currently configured for `https://www.saucedemo.com/`.
   - **API Automation** using `RequestWrapper` (`lib/api/request.wrapper.ts`) and domain clients (`api/clients/`).
   - **Database Validation** using `DBClient` (`lib/db/db.client.ts`) injected via Playwright fixtures (`fixtures/test.context.ts`).
   - **Global Authentication Caching** via `tests/auth.setup.ts` and `playwright/.auth/user.json`.
   - **Data-Driven Testing** via `.json`, `.xlsx` (`lib/utils/excel.parser.ts`), and `@faker-js/faker` factories (`data/factories/`).
2. **Agentic AI Automation Layer**:
   - **Central Constitution** (`AGENTS.md`) and role definitions (`agents/*.agent.md`).
   - **Composable Skills & Prompts** (`skills/*.skill.md`, `prompts/*.v1.md`).
   - **Executable AI Engine** (`lib/ai/*`) providing `ai:plan`, `ai:generate`, `ai:broker`, `ai:gate`, `ai:analyze`, `ai:heal`, and `ai:review`.
   - **Governance & Tooling** (`.claude/`, `.opencode/`, `opencode.json`, `.husky/pre-commit`, `.github/workflows/playwright.yml`).

---

## 2. High-Level Architecture

```mermaid
flowchart TB
  subgraph Config["Configuration & Governance"]
    ENV[".env.dev / lib/config/env.ts"]
    PW["playwright.config.ts"]
    PKG["package.json"]
    AGENTS["AGENTS.md + .claude/ownership.json"]
  end

  subgraph Tests["Test Execution Layer"]
    SETUP["tests/auth.setup.ts"]
    SPECS["tests/*.spec.ts"]
    FIX["fixtures/test.context.ts"]
  end

  subgraph Domain["Domain Abstractions"]
    POM["ui/pages/*.page.ts (BasePage)"]
    API["api/clients/*.client.ts (RequestWrapper)"]
    DB["lib/db/db.client.ts (DBClient)"]
    DATA["data/*.json, *.xlsx, data/factories/"]
  end

  subgraph AI["Agentic AI Layer (lib/ai/)"]
    CLI["lib/ai/cli.ts"]
    BROKER["core-broker.ts + agent-runner.ts"]
    PROV["ai-provider.ts (none/opencode/llm)"]
    GATE["eval-gate.ts"]
    HEAL["failure-analyzer.ts + self-healer.ts"]
  end

  subgraph Outputs["Artifacts & Reports"]
    REP["playwright-report/ + allure-results/ + test-results/results.json"]
    SHOTS["screenshots/failures/ + screenshots/captured/"]
    RUNS[".agent-runs/ + tasks/board.md"]
  end

  ENV --> PW
  PW --> SETUP
  PW --> SPECS
  SPECS --> FIX
  FIX --> POM
  FIX --> API
  FIX --> DB
  SPECS --> DATA
  CLI --> BROKER
  BROKER --> PROV
  BROKER --> GATE
  BROKER --> RUNS
  SPECS --> REP
  REP --> HEAL
  POM --> SHOTS
```

---

## 3. How Modules Communicate
1. **Configuration -> Runner**: `playwright.config.ts` loads `.env.${ENV || 'dev'}` via `dotenv` and defines two projects: `setup` (`tests/auth.setup.ts`) and `chromium` (which depends on `setup` and reads `playwright/.auth/user.json`).
2. **Runner -> Fixtures -> Domain**: Specs in `tests/*.spec.ts` import `{ test }` from `../fixtures/test.context`. Playwright's dependency injection instantiates `LoginPage`, `DashboardPage`, `AuthClient`, `UserClient`, `ProductClient`, and `DBClient` automatically.
3. **Domain -> Utilities**:
   - `ui/pages/*` extends `BasePage` (`ui/pages/base.page.ts`) and logs via `lib/logger/logger.ts`.
   - `api/clients/*` uses `RequestWrapper` (`lib/api/request.wrapper.ts`), which wraps `APIRequestContext` and logs requests/responses.
   - `tests/*` uses `Assert` (`lib/utils/assertions.ts`) and `ExcelParser` (`lib/utils/excel.parser.ts`).
4. **AI CLI -> Agents -> EvalGate**:
   - `lib/ai/cli.ts` routes commands to `agent-runner.ts`, `core-broker.ts`, `eval-gate.ts`, `failure-analyzer.ts`, or `self-healer.ts`.
   - `agent-runner.ts` assembles `AGENTS.md` + `agents/<role>.agent.md` + `skills/*.skill.md` + `prompts/*.v1.md` and sends them to `ai-provider.ts`.
   - `core-broker.ts` enforces `.claude/ownership.json`, updates `tasks/board.md`, logs to `.agent-runs/`, and runs `eval-gate.ts`.

---

## 4. Component Categories at a Glance
- **Configuration**: `package.json`, `playwright.config.ts`, `tsconfig.json`, `.env.dev`, `.env.example`, `.eslintrc.cjs`, `.prettierrc.json`, `.gitignore`, `opencode.json`.
- **Reusable Page Objects**: `ui/pages/base.page.ts`, `ui/pages/login.page.ts`, `ui/pages/dashboard.page.ts`.
- **Reusable API & DB Clients**: `api/clients/auth.client.ts`, `api/clients/product.client.ts`, `api/clients/user.client.ts`, `lib/api/request.wrapper.ts`, `lib/db/db.client.ts`.
- **Dependency Injection**: `fixtures/test.context.ts`.
- **Utilities**: `lib/config/env.ts`, `lib/logger/logger.ts`, `lib/logger.ts`, `lib/screenshot.helper.ts`, `lib/utils/assertions.ts`, `lib/utils/excel.parser.ts`, `lib/utils/schema.validator.ts`.
- **Tests**: `tests/auth.setup.ts`, `tests/login.flow.spec.ts`, `tests/product.api.spec.ts`, `tests/product.db.spec.ts`, `tests/user.lifecycle.spec.ts`, `tests/sanity.spec.ts`.
- **AI Engine, Agents, Prompts, Skills**: `lib/ai/*.ts`, `agents/*.agent.md`, `prompts/*.v1.md`, `skills/*.skill.md`, `.claude/*`, `.opencode/*`.
- **Reports & Outputs**: `playwright-report/`, `allure-results/`, `test-results/`, `screenshots/`, `.agent-runs/`, `tasks/board.md`.
