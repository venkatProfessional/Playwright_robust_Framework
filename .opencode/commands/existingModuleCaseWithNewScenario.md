# `/existingModuleCaseWithNewScenario <specFileOrTestCaseID> <new scenario>`

Add **1 new test case** for `<new scenario>` **inside the specified existing test module/file** (e.g., `tests/add-all-items-checkout.spec.ts`), without creating a new `.spec.ts` file.

Follow this strict workflow:
1. Resolve the target existing `.spec.ts` file:
   - If the first argument is a file path (e.g., `tests\add-all-items-checkout.spec.ts`), use that exact file.
   - If it is a `Test Case ID`, look up its `Automation File` in `data/TestCases.xlsx`.
   - You can also run `npm run ai:existing-new -- "<specFileOrTestCaseID>" "<new scenario>"`.
2. Read the existing `.spec.ts` file, `ui/pages/`, and `fixtures/test.context.ts` to match its `test.describe(...)` block, fixtures, and coding style.
3. Generate **1** new unique `Test Case ID` in `data/TestCases.xlsx` with `Automation File` pointing to that existing `.spec.ts` file (preserving all existing rows).
4. Append **1** new `test(...)` block inside that **same existing `.spec.ts` file** (do **not** create a new `.spec.ts` file).
5. Run `npm run ai:gate`, execute the new test (`npx playwright test <specFile> -g "<new TestCaseID>" --headed`), and update the new row in `data/TestCases.xlsx`.
