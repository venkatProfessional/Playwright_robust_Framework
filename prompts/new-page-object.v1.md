# Prompt: New Page Object (`v1`)

Target: `ui/pages/`

## Instructions
1. Read `AGENTS.md`, `skills/pages.skill.md`, `ui/pages/base.page.ts`, and `ui/pages/login.page.ts`.
2. Create `ui/pages/<feature>.page.ts` extending `BasePage`.
3. Define `readonly` `Locator` properties in the constructor using Playwright's priority order:
   `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId`.
4. Expose domain-focused action methods (e.g., `submitForm(...)`) without embedding test assertions inside the Page Object (or expose locators/state getters for web-first assertions in specs).
5. Zero `page.waitForTimeout()` and zero `any`.
6. Wire the new Page Object into `fixtures/test.context.ts` and run `npm run ai:gate`.
