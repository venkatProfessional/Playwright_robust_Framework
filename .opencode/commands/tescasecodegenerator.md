# `/tescasecodegenerator` — Manual Excel Test Case Automation

You are automating **one manually written test case** from `data/TestCases.xlsx` identified by its `Test Case ID`.

Follow this strict workflow:
1. Read `data/TestCases.xlsx` and locate the **exact row** matching the provided `Test Case ID` (or run `npm run ai:testcase -- <TestCaseID>`).
   - Do **not** automate any other rows in `data/TestCases.xlsx`.
2. Mark that row with `"Manual Run"` in `Remarks` (preserving all original manual `Test Steps` and `Expected Result`).
3. Inspect the framework (`ui/pages/`, `api/clients/`, `fixtures/test.context.ts`, `AGENTS.md`).
4. Generate **1** Playwright test in `tests/` matching that row's exact steps and expected result, reusing `BasePage` / Page Objects / fixtures.
5. Run `npm run ai:gate`, execute **only** that test (`npx playwright test <spec> --headed`), and update that row's `Actual Result`, `Status`, `Automation Status`, `Automation File`, and `Remarks` (`Manual Run`) in `data/TestCases.xlsx`.
