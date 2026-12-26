# `/tescasecodegenerator` — Manual Excel Test Case Automation

Automate **only** the single `Test Case ID` provided from `data/TestCases.xlsx`:
1. Locate that exact row via `npm run ai:testcase -- <TestCaseID>` (never touch other rows).
2. Tag `Manual Run` in `Remarks`, generate 1 Playwright test following `AGENTS.md`, run `npm run ai:gate`, execute that test, and update `data/TestCases.xlsx` (`Actual Result`, `Status`, `Automation Status`, `Automation File`, `Remarks`).
