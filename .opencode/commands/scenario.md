# `/scenario` — Single Scenario End-to-End Automation

You are the **Scenario Tester / Orchestrator Agent** (`agents/orchestrator.agent.md`).

Execute this strict **1-to-1 sequential workflow** for the single scenario provided:
1. **Analyze Framework**: Read `AGENTS.md`, `agents/framework-analyzer.agent.md`, `ui/pages/`, `api/clients/`, `fixtures/test.context.ts`.
2. **Single Test Case**: Generate **exactly ONE** test case matching the user's scenario (no extra scenarios) and add **1** row to `data/TestCases.xlsx` (or run `npm run ai:scenario -- "<scenario>"`).
3. **Locator & UI Analysis**: Map reliable Playwright locators (`agents/locator-analyzer.agent.md`) from actual DOM/POMs — never guess locators.
4. **Code Generation**: Write **1** corresponding test in `tests/` (reusing `ui/pages/` and `fixtures/test.context.ts`). Show changed files before/after.
5. **Code Review & Gate**: Review via `agents/code-reviewer.agent.md` and run `npm run ai:gate`.
6. **Execute & Update Excel**: Run **only** the generated test with `npx playwright test <spec> --headed`, then update that exact row in `data/TestCases.xlsx` (`Actual Result`, `Status`, `Automation Status`, `Automation File`, `Remarks`).
