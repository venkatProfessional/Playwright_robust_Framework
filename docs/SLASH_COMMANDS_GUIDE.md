# All `/` Slash Commands & How Each One Works

This guide documents **every `/` slash command** available in `.opencode/commands/` and `.claude/commands/`, how each command works, which files it touches, and its matching `npm run ai:*` terminal command.

---

## Quick Reference Table

| Slash Command | Terminal Equivalent (`package.json`) | Primary Purpose | Writes New Spec File? |
|---|---|---|---|
| `/scenario <scenario>` | `npm run ai:scenario -- "<scenario>"` | 1-to-1 single scenario -> **1** Excel row + **1** new test + execute + update Excel | **Yes** (or targets module) |
| `/tescasecodegenerator <TestCaseID>` | `npm run ai:testcase -- <TestCaseID>` | Automates **1** manually written row from `data/TestCases.xlsx` & tags `Manual Run` | **Yes** |
| `/existing <TestCaseID> <changes>` | `npm run ai:existing -- <TestCaseID> "<changes>"` | Modifies an **existing** test case in place (no new test, no new file) | **No** (edits existing) |
| `/existingModuleCaseWithNewScenario <specOrID> <scenario>` | `npm run ai:existing-new -- "<specOrID>" "<scenario>"` | Adds **1 new** test case inside an **existing** `.spec.ts` file (no new file) | **No** (appends to existing) |
| `/plan-story <story>` | `npm run ai:plan -- "<story>"` | Plans atomic, parallel-safe test scenarios reusing existing POMs/fixtures | **No** (plan only) |
| `/generate-test <story>` | `npm run ai:generate -- "<story>"` | Generates strict TypeScript tests/POMs reusing `fixtures/test.context.ts` | **Yes** |
| `/analyze-failures` | `npm run ai:analyze` | Parses `test-results/results.json` & classifies failures into `failure-analysis-report.md` | **No** (report only) |
| `/eval-gate` | `npm run ai:gate` | Runs `tsc --noEmit`, ESLint (if installed), `waitForTimeout(` scan, and `playwright test --list` | **No** (validation gate) |

---

## Detailed Explanation of Each `/` Command

### 1. `/scenario <exact testing scenario>`
- **Command Files**: `.opencode/commands/scenario.md`, `.claude/commands/scenario.md`
- **How It Works**:
  1. Receives your single scenario (e.g., `/scenario Verify SauceDemo login with valid credentials`).
  2. Runs sequentially: `framework-analyzer` -> `test-case-generator` (creates **1** row in `data/TestCases.xlsx`, never expanding into extra unrequested cases) -> `locator-analyzer` -> `test-generator` (writes **1** Playwright test) -> `code-reviewer` + `npm run ai:gate`.
  3. Executes **only** that generated test and updates that exact row in `data/TestCases.xlsx` (`Actual Result`, `Status`, `Automation Status`, `Automation File`, `Remarks`).

### 2. `/tescasecodegenerator <TestCaseID>`
- **Command Files**: `.opencode/commands/tescasecodegenerator.md`, `.claude/commands/tescasecodegenerator.md`
- **How It Works**:
  1. Looks up **only** the specified `Test Case ID` in `data/TestCases.xlsx` (never touches other rows).
  2. Tags `Manual Run` in `Remarks` while preserving your original `Test Steps` and `Expected Result`.
  3. Runs `framework-analyzer` -> `locator-analyzer` -> `test-generator` -> `code-reviewer` + `npm run ai:gate`.
  4. Executes **only** that test and updates its row in `data/TestCases.xlsx`.

### 3. `/existing <TestCaseID> <modification instructions>`
- **Command Files**: `.opencode/commands/existing.md`, `.claude/commands/existing.md`
- **How It Works**:
  1. Reads `data/TestCases.xlsx` to find `<TestCaseID>` and its existing `Automation File` (`tests/*.spec.ts`).
  2. Inspects that existing `.spec.ts` file and reused `ui/pages/` / `fixtures/test.context.ts`.
  3. Edits **only** the existing `test(...)` block in place — **never** creates a new test case or new `.spec.ts` file.
  4. Runs `npm run ai:gate`, executes that test, and updates the existing row in `data/TestCases.xlsx`.

### 4. `/existingModuleCaseWithNewScenario <specFileOrTestCaseID> <new scenario>`
- **Command Files**: `.opencode/commands/existingModuleCaseWithNewScenario.md`, `.claude/commands/existingModuleCaseWithNewScenario.md`
- **How It Works**:
  1. Accepts either an existing `.spec.ts` path (e.g., `tests\add-all-items-checkout.spec.ts`) or an existing `TestCaseID`.
  2. Creates **1** new test case row in `data/TestCases.xlsx` with `Automation File` pointing to that **same existing `.spec.ts` file**.
  3. Appends **1** new `test(...)` block inside that **same existing `.spec.ts` file** (never creates a new spec file).
  4. Runs `npm run ai:gate`, executes the new test, and updates its row in `data/TestCases.xlsx`.

### 5. `/plan-story <story>`
- **Command Files**: `.opencode/commands/plan-story.md`, `.claude/commands/plan-story.md`
- **How It Works**: Loads `AGENTS.md`, `agents/test-planner.agent.md`, and `prompts/new-test-from-story.v1.md` to design atomic, parallel-safe test scenarios and identify reusable `ui/pages/`, `api/clients/`, and `fixtures/test.context.ts`.

### 6. `/generate-test <story>`
- **Command Files**: `.opencode/commands/generate-test.md`, `.claude/commands/generate-test.md`
- **How It Works**: Loads `AGENTS.md`, `agents/test-generator.agent.md`, and `prompts/new-test-from-story.v1.md` to generate strict TypeScript tests in `tests/` (importing `{ test, expect }` from `../fixtures/test.context`), then runs `npm run ai:gate`.

### 7. `/analyze-failures`
- **Command Files**: `.opencode/commands/analyze-failures.md`, `.claude/commands/analyze-failures.md`
- **How It Works**: Runs `lib/ai/failure-analyzer.ts` (`npm run ai:analyze`) to recursively parse `test-results/results.json`, classify failures (`Application Defect`, `Test Code / Locator Drift`, `Environment / Infrastructure`, `Test Data`), and write `test-results/failure-analysis-report.md`.

### 8. `/eval-gate`
- **Command Files**: `.opencode/commands/eval-gate.md`, `.claude/commands/eval-gate.md`
- **How It Works**: Runs `lib/ai/eval-gate.ts` (`npm run ai:gate`) to enforce `tsc --noEmit`, ESLint (if installed), zero `waitForTimeout(` calls across `ui/`, `api/`, `fixtures/`, `tests/`, and `npx playwright test --list`.
