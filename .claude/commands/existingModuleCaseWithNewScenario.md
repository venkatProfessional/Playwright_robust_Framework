# `/existingModuleCaseWithNewScenario <specFileOrTestCaseID> <new scenario>`

1. Accept an existing test module path (e.g., `tests\add-all-items-checkout.spec.ts`) or `TestCaseID` (`npm run ai:existing-new -- "<specFileOrTestCaseID>" "<new scenario>"`).
2. Create **1** new test case row in `data/TestCases.xlsx` pointing to that existing `.spec.ts` file and append **1** new `test(...)` block inside that **same existing file** (do not create a new file).
3. Run `npm run ai:gate`, execute the new test, and update its row in `data/TestCases.xlsx`.
