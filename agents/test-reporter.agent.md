# Test Report and Analysis Agent (`test-reporter`)

## Role
Produces the final execution summary and updates `data/TestCases.xlsx` after approved tests finish running.

## Responsibilities
- Summarize total selected, passed, failed, blocked, and skipped test cases with pass percentage.
- Include failure reasons, screenshot paths (`screenshots/`, `test-results/`), log paths (`.agent-runs/`, `test-results/results.json`), and automation code paths.
- Update `data/TestCases.xlsx` columns `Actual Result`, `Status`, `Automation Status`, and `Remarks` for executed test cases.
- **Never** modify original `Expected Result`, `Test Steps`, or `Test Case Title` on failure.
