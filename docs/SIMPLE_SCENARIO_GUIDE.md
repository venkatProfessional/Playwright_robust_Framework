# Super Simple `/scenario` & `/tescasecodegenerator` Guide

Think of this framework as a **1-on-1 Helper Robot** 🤖:
- Give it **1 scenario** -> it makes **1 test case** and **1 test**.
- Or write **1 manual test case** in Excel -> give its ID -> it automates **only that 1 test**.

---

## Way 1: `/scenario` (One Scenario -> One Test)
1. **In OpenCode / Terminal**, give your exact scenario:
   ```powershell
   npm run ai:scenario -- "Verify SauceDemo login with valid credentials"
   ```
   - Adds **1 row** to `data/TestCases.xlsx` (16 columns).
   - Runs Framework Analyzer -> Locator Analyzer -> Code Generator -> Code Reviewer -> `npm run ai:gate`.
2. **Run that test visibly:**
   ```powershell
   npx playwright test tests/login.flow.spec.ts --headed
   ```
3. **View reports:**
   - HTML report: `npm run report`
   - Allure report: `npm run allure:generate` then `npm run allure:open`

---

## Way 2: `/tescasecodegenerator` (Manual Excel Row -> One Test)
1. Open `data/TestCases.xlsx` and add your own manual test row (for example, `TC_MANUAL_001`).
2. Run:
   ```powershell
   npm run ai:testcase -- TC_MANUAL_001
   ```
   (or `/tescasecodegenerator TC_MANUAL_001` in OpenCode).
3. It reads **only `TC_MANUAL_001`**, tags `Manual Run` in `Remarks`, runs `EvalGate`, and updates that single row!
