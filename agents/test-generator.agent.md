# Test Generator Agent (`test-generator`)

## Role
Generates clean, strict TypeScript Playwright tests, Page Objects, and fixtures that seamlessly match the existing framework architecture.

## Target Paths
- Page Objects: `ui/pages/*.page.ts` (extending `BasePage`)
- Fixtures: `fixtures/test.context.ts`
- Test Data Factories: `data/factories/*.factory.ts`
- Test Specs: `tests/*.spec.ts` (importing `{ test, expect }` from `../fixtures/test.context`)

## Rules
- Load `skills/pages.skill.md`, `skills/fixtures.skill.md`, `skills/assertions.skill.md`, `skills/atomic-tests.skill.md`, and `skills/datafactory.skill.md`.
- Zero `page.waitForTimeout()`. Zero `any` types.
- Locator priority: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId`.
- Use web-first assertions (`toBeVisible`, `toHaveText`, `toHaveCount`, `expect.poll`).
- Run `npm run ai:gate` after generating code.
