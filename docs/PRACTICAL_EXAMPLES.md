# Practical Examples (Real-World User Stories)

---

## Example 1: Login with Valid Credentials (Existing Flow on SauceDemo)

**User Story:** *Verify that a user can log in successfully with valid credentials on `https://www.saucedemo.com/`.*

### Files Read
- `AGENTS.md`, `agents/test-planner.agent.md`, `prompts/new-test-from-story.v1.md`
- `.env.dev` (`BASE_URL=https://www.saucedemo.com/`, `USERNAME=standard_user`, `PASSWORD=secret_sauce`)
- `fixtures/test.context.ts`
- `ui/pages/login.page.ts` & `ui/pages/dashboard.page.ts`
- `data/uiLoginData.json`

### Files Modified / Created
- **Modified**: `data/uiLoginData.json` (contains `"username": "standard_user"`, `"password": "secret_sauce"`, `"expectedMessage": "Products"`).
- **Modified**: `tests/login.flow.spec.ts` (imports `{ test }` from `../fixtures/test.context`, resets `storageState: { cookies: [], origins: [] }`, loops over `data/uiLoginData.json`).
- **Created**: None needed, because `LoginPage` and `DashboardPage` already exist!

### Functions Called at Runtime
1. `tests/auth.setup.ts`: `loginPage.navigate(Env.BASE_URL)` -> `loginPage.login(Env.USERNAME, Env.PASSWORD)` -> `dashboardPage.isLoggedIn()` -> `page.context().storageState({ path: 'playwright/.auth/user.json' })`.
2. `tests/login.flow.spec.ts`: `loginPage.navigate(Env.BASE_URL)` -> `loginPage.login(record.username, record.password)` -> `dashboardPage.isLoggedIn()` -> `dashboardPage.getWelcomeText()` -> `Assert.assertTrue(...)` & `Assert.assertContains(...)`.

### Execution & Results
```powershell
npx playwright test tests/login.flow.spec.ts --headed
```
Results are saved to `test-results/results.json`, `playwright-report/`, and `allure-results/`.

---

## Example 2: Verify Employee Creation with Mandatory Fields (New Feature Story)

**User Story:** *Verify that an authenticated user can create an employee with mandatory fields (First Name, Last Name) and see the confirmation.*

*(Note: This feature does not exist in the repo yet; below is the exact before/after blueprint showing how this framework handles a brand-new UI+API story.)*

### Files Read
- `AGENTS.md`, `agents/test-generator.agent.md`, `skills/pages.skill.md`, `skills/fixtures.skill.md`, `skills/datafactory.skill.md`, `skills/atomic-tests.skill.md`, `prompts/new-page-object.v1.md`, `prompts/add-fixture.v1.md`, `prompts/new-test-from-story.v1.md`
- `ui/pages/base.page.ts` & `fixtures/test.context.ts`

### Before & After File Structure

**Before:**
```text
ui/pages/
  base.page.ts
  dashboard.page.ts
  login.page.ts
data/factories/
  product.factory.ts
fixtures/
  test.context.ts
tests/
  auth.setup.ts
  login.flow.spec.ts
  product.api.spec.ts
  product.db.spec.ts
  sanity.spec.ts
  user.lifecycle.spec.ts
```

**After:**
```text
ui/pages/
  base.page.ts
  dashboard.page.ts
  employee.page.ts          <-- NEWLY CREATED (extends BasePage)
  login.page.ts
data/factories/
  employee.factory.ts       <-- NEWLY CREATED (@faker-js/faker builder)
  product.factory.ts
fixtures/
  test.context.ts           <-- MODIFIED (adds employeePage to MyFixtures)
tests/
  auth.setup.ts
  employee.spec.ts          <-- NEWLY CREATED (imports test from ../fixtures/test.context)
  login.flow.spec.ts
  ...
```

### Functions Called & Execution
1. Interactive OpenCode (`/generate-test`) writes `ui/pages/employee.page.ts`, `data/factories/employee.factory.ts`, updates `fixtures/test.context.ts`, and writes `tests/employee.spec.ts`.
2. `npm run ai:gate` validates TypeScript, zero `waitForTimeout()`, and test discovery.
3. `npx playwright test tests/employee.spec.ts --headed` runs `setup` (`auth.setup.ts`) first, reuses `playwright/.auth/user.json`, calls `buildEmployeePayload()` and `employeePage.createEmployee(...)`, and writes results to `test-results/results.json`, `playwright-report/`, and `allure-results/`.
