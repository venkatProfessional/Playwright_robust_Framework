# Framework Full Lifecycle — Oru Tester-oda Complete Guide (Tanglish)

Indha document-la **starting-la irundhu ending varaikkum** oru QA Tester indha **Playwright + Agentic AI Framework**-ai (`https://www.saucedemo.com/`) epdi use panni test pannanum, AI epdi help pannum, matrum **failure vandha AI vachu epdi resolve panradhu** nu full lifecycle-a paakkalam.

---

## 1. Complete End-to-End Lifecycle (Big Picture)

```mermaid
flowchart TB
  S1["1. Setup & Config (.env.dev, opencode.json)"] --> S2["2. User Story / Requirement"]
  S2 --> S3["3. AI Test Planning (/plan-story or ai:plan)"]
  S3 --> S4["4. AI Test & POM Generation (/generate-test)"]
  S4 --> S5["5. Eval Gate Check (npm run ai:gate)"]
  S5 -->|PASS| S6["6. Playwright Execution (npm run test:chromium)"]
  S5 -->|FAIL| S4
  S6 -->|All Pass| S7["7. Reports & Screenshots (HTML / Allure)"]
  S6 -->|Failure| S8["8. AI Failure Analysis (npm run ai:analyze)"]
  S8 -->|App Defect| S9["Log Bug to Dev (Do NOT heal!)"]
  S8 -->|Locator Drift| S10["9. AI Self-Healing (npm run ai:heal)"]
  S10 --> S5
```

---

## 2. Phase 1: Starting-la Iruthu Setup (Day 1)

Oru tester-a neenga project-ai open panna udane:
1. **Environment Ready Pannunga:**
   ```powershell
   cd "D:\V Personal\AI automation\playwright_aiautomation_framework"
   npm install
   npx playwright install chromium
   ```
   > `.env.dev` already configured with `BASE_URL=https://www.saucedemo.com/`, `USERNAME=standard_user`, `PASSWORD=secret_sauce` (reference template: `.env.example`).

2. **AI Connect Pannunga (Optional):**
   - Free-a use panna **OpenCode** (`opencode .`) illa local **Ollama** (`AI_PROVIDER=local` in `.env.dev`) use pannalam.
   - AI illanaalum `AI_PROVIDER=none` vechu normal Playwright tests & deterministic AI gates run pannalam.

3. **Health Check Pannunga:**
   ```powershell
   npm run ai:gate
   ```
   Idhu `tsc --noEmit`, ESLint (if installed), banned `waitForTimeout(` anti-pattern scan across `ui/`, `api/`, `fixtures/`, `tests/`, matrum `npx playwright test --list` ellam clean-a irukka nu verify pannum.

---

## 3. Phase 2: AI Vachu Epdi Test Plan & Code Generate Panradhu?

Oru pudhu **User Story** vandha (example: *"User can sort products by price low to high on SauceDemo"*):

### Step 1: Test Scenarios Plan Pannunga (`Test Planner Agent`)
- **OpenCode-la:**
  ```text
  /plan-story User can sort products by price low to high on SauceDemo inventory page
  ```
- **Terminal CLI-la:**
  ```powershell
  npm run ai:plan -- "User can sort products by price low to high"
  ```
- **Enna Kidaikkum?** Positive, Negative, Boundary, Edge scenarios, existing `ui/pages/` & `fixtures/test.context.ts` reuse map, matrum expected web-first assertions.

### Step 2: Page Object, Fixture & Test Generate Pannunga (`Test Generator Agent`)
AI automatic-a:
1. `AGENTS.md`-ai padikkum (rules: no `waitForTimeout`, `getByRole` / `getByLabel` / `getByPlaceholder` / `getByText` / `getByTestId` priority).
2. `prompts/new-test-from-story.v1.md` & thevaiyaana `skills/` (`assertions`, `atomic-tests`, `pages`, `fixtures`, `datafactory`) mattum load pannum.
3. Existing `ui/pages/login.page.ts`, `ui/pages/dashboard.page.ts`, & `fixtures/test.context.ts`-ai reuse panni pudhu `.spec.ts` `tests/`-la ezhudhum.

- **OpenCode-la:**
  ```text
  /generate-test Sort products by price low to high on SauceDemo
  ```
- **Terminal CLI-la:**
  ```powershell
  npm run ai:generate -- "Sort products by price low to high on SauceDemo"
  ```

### Step 3: `CoreBroker` + Worktree + `EvalGate` (Automated Governance)
Neenga `npm run ai:broker -- test-planner "Verify SauceDemo integration"` run panna:
1. `CoreBroker` (`lib/ai/core-broker.ts`) `.claude/ownership.json` check pannum.
2. `useWorktree: true` irundha isolated **Git worktree** (`.worktrees/`) create pannum.
3. `tasks/board.md`-la status `in_progress` nu update pannum.
4. Work mudinjadhum **Eval Gate** (`npm run ai:gate`) run pannum — **Gate PASS aana mattum dhaan** `tasks/board.md`-la `done` aagum!
5. Assumptions, loaded files, & failures ellam `.agent-runs/<runId>.json` & `.agent-runs/runs.jsonl`-la save aagum.

---

## 4. Phase 3: Test Execution (Playwright Runner)

Code ready aana apram Playwright tests-ai run pannunga:

```powershell
# Ella tests-um Chromium-la run panna (auth.setup.ts + chromium)
npm run test:chromium

# Specific suite mattum
npm run test:ui
npm run test:api
npm run test:db

# Live browser-la (headed mode) paathukitte run panna
npx playwright test tests/login.flow.spec.ts --project=chromium --headed
```

Test run aagum podhu automatic-a:
- **JSON results:** `test-results/results.json`
- **HTML Report:** `playwright-report/` (`npm run report`)
- **Allure Results:** `allure-results/` (`npm run allure:generate` & `npm run allure:open`, or `npx allure serve allure-results`)
- **Screenshots:** Manual -> `screenshots/captured/<suite>/`, Failures -> `screenshots/failures/`
- **Traces & Videos:** `test-results/<test>/trace.zip` & `video.webm`

---

## 5. Phase 4: Failure Vandha AI Vachu Epdi Resolve Panradhu?

Test fail aayiduchu na panic aagaadheenga — indha **5-Step AI Failure Resolution** follow pannunga:

```mermaid
flowchart LR
  Fail["Test Fails"] --> Evidence["Playwright Saves Screenshot + Trace + results.json"]
  Evidence --> Analyze["1. npm run ai:analyze"]
  Analyze --> Classify{"Root Cause?"}
  Classify -->|App Defect| Bug["2A. Report Bug to Dev (Never weaken expect!)"]
  Classify -->|Env / Network| Env["2B. Fix .env.dev / Server / Network"]
  Classify -->|Test Data| Data["2C. Fix data/ or data/factories/"]
  Classify -->|Locator Drift| Heal["2D. npm run ai:heal -> Update ui/pages/"]
  Heal --> Rerun["3. Re-run Spec + npm run ai:gate"]
```

### Step 1: Failure Analyzer Run Pannunga
```powershell
npm run ai:analyze
```
- `lib/ai/failure-analyzer.ts` `test-results/results.json`-ai recursively scan panni **`test-results/failure-analysis-report.md`** generate pannum.
- Ovvoru failure-aiyum 4 categories-la classify pannum:
  1. **Application Defect** (App-laye unmaiyana bug!)
  2. **Test Code / Locator Drift** (UI button/text/selector maariduchu)
  3. **Environment / Infrastructure** (`ENOTFOUND`, `ECONNREFUSED`, server down, `.env.dev` missing)
  4. **Test Data** (Stale data, missing `.xlsx`/`.json`, invalid factory input)

### Step 2: Root Cause-kku Etha Action Edunga
- **If `Application Defect`:**
  - **Kandippa test assertion-ai change panni pass panna koodaadhu!**
  - `screenshots/failures/` + `trace.zip` + `test-results/failure-analysis-report.md` attach panni Developer-kku bug raise pannunga.
- **If `Test Code / Locator Drift`:**
  - **Self-Healing Agent** run pannunga:
    ```powershell
    npm run ai:heal
    ```
    (Illa OpenCode-la `/analyze-failures` type pannunga).
  - Agent `ui/pages/`-la irukkura Page Objects-ku better web-first locator (`getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`, `getByTestId`) suggest pannum.

### Step 3: Fix Apply Panni Re-run & Eval Gate Verify Pannunga
```powershell
npx playwright test tests/login.flow.spec.ts --project=chromium --headed
npm run ai:gate
```
Rendum **PASS** aana dhaan fix verified!

---

## 6. Oru Tester-oda Daily Routine Checklist

| Time | Enna Pannanum? | Command / Tool |
| :--- | :--- | :--- |
| **Morning** | Latest code pull panni health check pannunga | `npm run ai:gate` |
| **New Story** | Scenarios & tests generate pannunga | OpenCode `/plan-story` & `/generate-test` |
| **Regression** | Full suite run panni report paakkunga | `npm run test:chromium` -> `npm run report` |
| **Failure** | Root cause triage & locator heal pannunga | `npm run ai:analyze` -> `npm run ai:heal` |
| **Before Commit** | Quality gate & pre-commit pass aagudha nu check | `npm run ai:gate` |
