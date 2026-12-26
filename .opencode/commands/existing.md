# `/existing <TestCaseID> <changes>` — Modify Existing Test Case In-Place

You are modifying an **existing** automated test case **without creating a new test case or a new spec file**.

Follow this strict workflow:
1. Read `data/TestCases.xlsx` (or run `npm run ai:existing -- <TestCaseID> "<changes>"`) to locate the exact row for `<TestCaseID>` and its `Automation File` (`tests/*.spec.ts`).
2. Inspect that existing `tests/*.spec.ts` file and any reused `ui/pages/*.page.ts` / `fixtures/test.context.ts`.
3. Edit **only** the existing `test(...)` block for `<TestCaseID>` (and its Page Object method if needed) in place — **never** add a duplicate `test(...)` or a new `.spec.ts` file, and **never** add a new row to `data/TestCases.xlsx`.
4. Run `npm run ai:gate`, execute that test (`npx playwright test <spec> -g "<TestCaseID>" --headed`), and update that same row in `data/TestCases.xlsx`.
