# Prompt: New Test From Story (`v1`)

Target: `tests/`

## Instructions
1. Read `AGENTS.md`, `skills/atomic-tests.skill.md`, `skills/assertions.skill.md`, and `skills/datafactory.skill.md`.
2. Reuse existing fixtures from `../fixtures/test.context` (`{ test, expect }`), Page Objects in `ui/pages/`, API clients in `api/clients/`, and data factories in `data/factories/`.
3. Determine auth requirement:
   - Authenticated flow: uses default `chromium` `storageState` (`playwright/.auth/user.json`).
   - Unauthenticated / login flow: add `test.use({ storageState: { cookies: [], origins: [] } });`.
4. Keep each `test(...)` atomic, isolated, and parallel-safe (`fullyParallel: true`).
5. Use web-first assertions (`await expect(locator).toBeVisible()`, `toHaveText()`, etc.) and zero `page.waitForTimeout()`.
6. Run `npm run ai:gate` and `npx playwright test --list`.
