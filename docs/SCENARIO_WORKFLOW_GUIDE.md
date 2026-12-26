# Single-Scenario & Manual Excel Automation Guide

This framework supports two focused, **1-to-1** automation workflows without expanding one request into unrequested extra test cases:
- **Workflow A — AI Single Scenario (`/scenario`)**: One scenario -> **1** test case in `data/TestCases.xlsx` -> **1** Playwright test -> Execute -> Update that row.
- **Workflow B — Manual Excel Test Case (`/tescasecodegenerator`)**: One manually written `Test Case ID` in `data/TestCases.xlsx` -> Tag `Manual Run` -> **1** Playwright test -> Execute -> Update that row.

---

## 1. Workflow A: `/scenario` (1-to-1 Flow, No Approval Pause)

```mermaid
flowchart LR
  S["/scenario <exact scenario>"] --> Orch["Agent 1: Orchestrator (agents/orchestrator.agent.md)"]
  Orch --> Fwk["Agent 2: Framework Analyzer"]
  Fwk --> Case["Agent 3: Single Test Case Generator (1 row)"]
  Case --> Loc["Agent 4: Locator & UI Analyzer"]
  Loc --> Gen["Agent 5: Automation Code Generator (1 test)"]
  Gen --> Rev["Agent 6: Code Reviewer + npm run ai:gate"]
  Rev --> Excel["Add 1 row to data/TestCases.xlsx"]
  Excel --> Exec["Agent 7: Execute ONLY that 1 test"]
  Exec --> Upd["Agent 8: Update that row in data/TestCases.xlsx"]
```

- **Strict 1-to-1 Rule**: `/scenario` never generates extra positive, negative, boundary, or regression cases unless you explicitly ask for them.
- **No Duplicate Rows**: `upsertSingleTestCaseRow()` in `lib/ai/testcase-excel.ts` matches by `Test Case ID` or exact `Scenario` and updates in place, preserving all existing and manual rows.

---

## 2. Workflow B: `/tescasecodegenerator` (Manual Excel Test Cases)

```mermaid
flowchart LR
  Man["You add 1 row manually to data/TestCases.xlsx"] --> Cmd["/tescasecodegenerator <TestCaseID>"]
  Cmd --> Read["findTestCaseById() reads ONLY that row"]
  Read --> Tag["Tags 'Manual Run' in Remarks"]
  Tag --> Analyze["Framework Analyzer + Locator Analyzer"]
  Analyze --> Gen["Code Generator writes 1 test in tests/"]
  Gen --> Gate["Code Reviewer + npm run ai:gate"]
  Gate --> Exec["Execute ONLY that test -> Update row in data/TestCases.xlsx"]
```

- Never automates unselected rows in `data/TestCases.xlsx`.
- Preserves original manual `Test Steps` and `Expected Result`.

---

## 3. `data/TestCases.xlsx` Schema (16 Columns)
`Test Case ID` | `Module` | `Page` | `Scenario` | `Test Case Title` | `Test Type` | `Preconditions` | `Test Data` | `Test Steps` | `Expected Result` | `Actual Result` | `Priority` | `Status` | `Automation Status` | `Automation File` | `Remarks`

---

## 4. Actual Commands (`package.json`) vs. Agent Slash Commands

### Slash Commands (Inside OpenCode / Claude)
- `/scenario <exact scenario>` -> Runs Workflow A interactively and writes/updates the target POM, fixture, spec, and `data/TestCases.xlsx`.
- `/tescasecodegenerator <TestCaseID>` -> Runs Workflow B for that single manual Excel row.

### Terminal `npm` Commands (`package.json`)
| Purpose | Exact Command |
|---|---|
| Install dependencies | `npm install` |
| Install Chromium browser | `npx playwright install chromium` |
| Run Workflow A CLI (`lib/ai/cli.ts`) | `npm run ai:scenario -- "Verify SauceDemo login with valid credentials"` |
| Run Workflow B CLI (`lib/ai/cli.ts`) | `npm run ai:testcase -- TC_LOGIN_001` |
| Run Quality Gate (`tsc`, `waitForTimeout` scan, `pw --list`) | `npm run ai:gate` |
| Run all Playwright tests | `npm test` |
| Run Chromium project (`setup` + `chromium`) | `npm run test:chromium` |
| Run specific test file visibly | `npx playwright test tests/login.flow.spec.ts --headed` |
| Run UI / API / DB suites | `npm run test:ui` / `npm run test:api` / `npm run test:db` |
| View HTML Report | `npm run report` |
| Generate & open Allure Report | `npm run allure:generate` then `npm run allure:open` |

> **Difference:** `/scenario` is an interactive AI agent slash command (`.opencode/commands/scenario.md` / `.claude/commands/scenario.md`) that writes `.ts` files directly, whereas `npm run ai:scenario` runs `lib/ai/cli.ts` (`scenario-orchestrator.ts`) in the terminal to run the agent pipeline, update `data/TestCases.xlsx`, log to `.agent-runs/` + `tasks/board.md`, and verify `EvalGate`.
