# Setup and Usage Guide (Beginner-Friendly)

## 1. Real-World Analogy
Think of this framework like a **modern restaurant kitchen**:
- **`.env.dev` & `playwright.config.ts`** = Kitchen rules and oven temperatures.
- **`ui/pages/` & `api/clients/`** = Specialized stations (grill, salad, drinks) so recipes don't repeat work.
- **`fixtures/test.context.ts`** = The prep table that hands every chef the exact tools they need automatically.
- **`tests/*.spec.ts`** = The actual orders being cooked.
- **`AGENTS.md` + `lib/ai/`** = The head chef & quality inspector (`ai:gate`) who check every new recipe before it goes out.

---

## 2. Step-by-Step Setup

### Step 1: Install Dependencies & Browser
```powershell
cd "D:\V Personal\AI automation\playwright_aiautomation_framework"
npm install
npx playwright install chromium
```
*Why?* Installs Playwright, TypeScript, `tsx`, `zod`, `@faker-js/faker`, and the Chromium browser binary.

### Step 2: Review `.env.dev`
`.env.dev` holds your target URL and credentials:
```env
BASE_URL=https://www.saucedemo.com/
USERNAME=standard_user
PASSWORD=secret_sauce
LOG_LEVEL=info
AI_PROVIDER=none
```
*What happens if missing?* `Env.BASE_URL` becomes `undefined`, and `tests/auth.setup.ts` falls back or fails to navigate.

### Step 3: Verify Framework Health
```powershell
npm run ai:gate
```
*Expected output:* JSON with `"passed": true`, confirming `tsc --noEmit`, `0 waitForTimeout()` calls, and `20 tests in 6 files` discovered.

---

## 3. Running Tests

| Goal | Command |
|---|---|
| Run all tests (headless/config default) | `npm test` |
| Run all Chromium tests (`setup` + `chromium`) | `npm run test:chromium` |
| Run UI login tests in headed mode | `npx playwright test tests/login.flow.spec.ts --headed` |
| Run API tests | `npm run test:api` |
| Run DB validation test | `npm run test:db` |
| Open interactive Playwright UI | `npx playwright test --ui` |
| Open HTML Report | `npm run report` |
| Generate & open Allure Report | `npm run allure:generate` then `npm run allure:open` |

---

## 4. Using AI Commands

| Command | Purpose |
|---|---|
| `npm run ai:plan -- "<story>"` | Generate a test plan using `test-planner` |
| `npm run ai:generate -- "<story>"` | Generate test/POM suggestions using `test-generator` |
| `npm run ai:broker -- test-planner "<task>"` | Run agent with `tasks/board.md`, `.agent-runs/` log, and `EvalGate` |
| `npm run ai:gate` | Run deterministic quality gate |
| `npm run ai:analyze` | Parse `test-results/results.json` into `test-results/failure-analysis-report.md` |
| `npm run ai:heal` | Suggest resilient semantic locators for `ui/pages/` |
| `npm run ai:review` | Review changes against `AGENTS.md` |

---

## 5. Known Gaps & Current Limitations
- **Mock DB Client**: `lib/db/db.client.ts` currently mocks SQL queries; install `pg` and uncomment the PostgreSQL client code to query a live database.
- **Excel UI Login File**: `data/uiLoginData.xlsx` has not been generated yet; run `node tmp/generateUILoginExcel.js` if you want Excel-driven UI login tests.
- **ESLint Binary**: `.eslintrc.cjs` is configured, but `eslint` is not installed in `package.json` `devDependencies` yet, so `ai:gate` skips the `eslint` check until installed.
- **Auth API Client**: `api/clients/auth.client.ts` points to `reqres.in` as a demo and has an empty `loginHRM()` placeholder.
