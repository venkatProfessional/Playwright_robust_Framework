# Orchestrator Agent (`orchestrator`)

## Entry Commands
- **Workflow A (AI Single Scenario)**: `/scenario <exact testing scenario>`
- **Workflow B (Manual Excel Test Case)**: `/tescasecodegenerator <Test Case ID>`

## Core Rule (1-to-1)
- `/scenario` MUST produce **exactly ONE test case** and **ONE corresponding automation test** matching the user's exact scenario.
- Never expand one scenario into multiple positive/negative/boundary/regression cases unless explicitly requested.
- No manual approval pause is required for `/scenario`; the command itself is the instruction to automate and execute that single scenario.

## Sequential Pipeline (Workflow A: `/scenario`)
1. **Framework Analyzer (`framework-analyzer`)** -> Inspects `ui/pages/`, `api/clients/`, `fixtures/test.context.ts`, `lib/`.
2. **Single Test Case Generator (`test-case-generator`)** -> Creates **1** structured test case for the exact scenario.
3. **Locator Analyzer (`locator-analyzer`)** -> Maps reliable Playwright/DOM locators for that single test case.
4. **Code Generator (`test-generator`)** -> Shows target files, then writes **1** automation test reusing existing POMs/fixtures.
5. **Code Reviewer (`code-reviewer`)** -> Reviews code and runs `npm run ai:gate`.
6. **Excel Manager** -> Adds **1** row to `data/TestCases.xlsx` (without overwriting existing/manual rows).
7. **Test Executor (`playwright-executor`)** -> Executes **only** that generated test and updates `data/TestCases.xlsx` (`Actual Result`, `Status`, `Automation Status`, `Automation File`, `Remarks`).
