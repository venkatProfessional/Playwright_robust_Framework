# `/existing <TestCaseID> <changes>` — Modify Existing Test Case In-Place

1. Locate `<TestCaseID>` in `data/TestCases.xlsx` and its existing `Automation File` (`npm run ai:existing -- <TestCaseID> "<changes>"`).
2. Edit only that existing `test(...)` block in place without creating a new test case or new spec file.
3. Run `npm run ai:gate`, execute that test, and update that existing row in `data/TestCases.xlsx`.
