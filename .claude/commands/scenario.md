# `/scenario` — Single Scenario End-to-End Automation

Follow `agents/orchestrator.agent.md` strictly:
1. Produce **exactly ONE** test case and **ONE** automation test for the given scenario (no extra positive/negative/boundary expansion).
2. Sequence: `framework-analyzer` -> `test-case-generator` -> `locator-analyzer` -> `test-generator` -> `code-reviewer` + `npm run ai:gate` -> add 1 row to `data/TestCases.xlsx` -> execute that 1 test -> update that row in `data/TestCases.xlsx`.
