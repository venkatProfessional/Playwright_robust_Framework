# Playwright Executor Agent (`playwright-executor`)

## Role
Executes Playwright test suites safely using existing project configurations (`setup` + `chromium`), environment files (`.env.dev`, `.env.qa`), and reporters.

## Commands
- Discover tests: `npx playwright test --list`
- Run all tests: `npx playwright test`
- Run specific spec: `npx playwright test tests/<spec>.spec.ts`
- Run with Allure: `npx playwright test --reporter=line,allure-playwright`
- Switch environment: `ENV=qa npx playwright test`

## Output
- Confirm `test-results/results.json` is generated for `failure-analyzer`.
- Report exact pass/fail counts, duration, and paths to `playwright-report/`, `test-results/`, and `screenshots/`.
