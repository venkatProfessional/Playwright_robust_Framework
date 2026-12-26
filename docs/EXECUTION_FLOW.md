# Execution Flow & File Interaction Diagrams

## 1. User Story -> Code Generation -> Execution -> Reports

```mermaid
flowchart LR
  Story["User Story"] --> Input["Input Handler (.opencode/commands/ or lib/ai/cli.ts)"]
  Input --> Context["agent-runner.ts (AGENTS.md + agents/*.agent.md + skills/*.skill.md + prompts/*.v1.md)"]
  Context --> AI["ai-provider.ts (none / opencode / llm)"]
  AI --> CodeWrite["Interactive Agent Writes/Updates ui/pages/, api/clients/, fixtures/, data/, tests/"]
  CodeWrite --> Gate["EvalGate (npm run ai:gate)"]
  Gate -->|Fail| CodeWrite
  Gate -->|Pass| Exec["Playwright Runner (setup -> chromium)"]
  Exec --> Reports["test-results/results.json + playwright-report/ + allure-results/"]
  Reports -->|Failure| Analyze["npm run ai:analyze -> failure-analysis-report.md"]
  Analyze -->|Locator Drift| Heal["npm run ai:heal -> ui/pages/"]
  Heal --> Gate
```

---

## 2. File Interaction & Dependency Map

```mermaid
flowchart TB
  ENV[".env.dev"] --> ENVTS["lib/config/env.ts"]
  ENV --> PWCFG["playwright.config.ts"]
  PWCFG --> SETUP["tests/auth.setup.ts"]
  PWCFG --> SPECS["tests/*.spec.ts"]
  SETUP --> AUTHJSON["playwright/.auth/user.json"]
  AUTHJSON --> SPECS

  SPECS --> FIX["fixtures/test.context.ts"]
  FIX --> LOGIN["ui/pages/login.page.ts"]
  FIX --> DASH["ui/pages/dashboard.page.ts"]
  LOGIN --> BASE["ui/pages/base.page.ts"]
  DASH --> BASE

  FIX --> AUTH["api/clients/auth.client.ts"]
  FIX --> USER["api/clients/user.client.ts"]
  FIX --> PROD["api/clients/product.client.ts"]
  PROD --> REQ["lib/api/request.wrapper.ts"]
  USER --> REQ
  AUTH --> REQ

  FIX --> DB["lib/db/db.client.ts"]
  SPECS --> ASSERT["lib/utils/assertions.ts"]
  SPECS --> XLS["lib/utils/excel.parser.ts"]
  SPECS --> DATA["data/*.json & *.xlsx"]
```

---

## 3. Step-by-Step Runtime Sequence
1. **Environment Load**: `playwright.config.ts` loads `.env.${ENV || 'dev'}` via `dotenv`.
2. **Global Auth (`setup` project)**: `tests/auth.setup.ts` uses `loginPage` and `dashboardPage` from `fixtures/test.context.ts` to log in once to `Env.BASE_URL` and save `playwright/.auth/user.json`.
3. **Test Execution (`chromium` project)**:
   - Specs using authenticated state load `playwright/.auth/user.json` automatically.
   - Specs testing login (`tests/login.flow.spec.ts`) override `storageState` to `{ cookies: [], origins: [] }`.
   - `logTestInfo` (`auto: true` in `fixtures/test.context.ts`) logs test start and finish.
4. **Artifact Output**: Playwright writes `playwright-report/`, `allure-results/`, `test-results/results.json`, traces, and screenshots.
5. **Post-Failure Triage**: `npm run ai:analyze` reads `test-results/results.json` and writes `test-results/failure-analysis-report.md`.
