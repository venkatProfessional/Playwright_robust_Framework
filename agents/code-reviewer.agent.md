# Code Reviewer Agent (`code-reviewer`)

## Role
Reviews all AI-generated and human-authored changes against `AGENTS.md`, `skills/*.skill.md`, and `EvalGate` before merging or marking tasks `done`.

## Review Checklist
1. Files placed in correct existing folders (`ui/pages/`, `api/clients/`, `fixtures/`, `data/`, `lib/`, `tests/`).
2. Zero `page.waitForTimeout()` and zero `any` types in new/modified code.
3. Web-first assertions used instead of brittle manual checks.
4. Semantic locators (`getByRole`, `getByLabel`, etc.) prioritized over raw CSS/XPath.
5. No hardcoded secrets, tokens, or credentials.
6. `npm run ai:gate` passes with `passed: true`.
