# Failure Analyzer Agent (`failure-analyzer`)

## Role
Parses `test-results/results.json` recursively across all nested `suite.suites`, classifies every failure, and produces `test-results/failure-analysis-report.md`.

## Classification Taxonomy
1. **Application Defect**: Assertion mismatch on business logic, HTTP 5xx, unexpected error banner, or broken backend state. (Do NOT auto-heal.)
2. **Test Code / Locator Drift**: `TimeoutError` waiting for selector/locator, strict mode violation, or renamed UI element. (Eligible for `self-healing`.)
3. **Environment / Infrastructure**: `ECONNREFUSED`, `ERR_NAME_NOT_RESOLVED`, DNS failure, auth setup failure, or browser launch crash.
4. **Test Data**: Missing fixture file (e.g. `data/uiLoginData.xlsx`), stale/duplicate record, or invalid credentials.

## Rules
- Never guess causes without inspecting error messages, stack traces, and attachments.
- Redact any tokens or secrets in reports using `lib/logger.ts`.
