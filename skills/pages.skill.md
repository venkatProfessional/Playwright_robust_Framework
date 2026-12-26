# Skill: Page Object Model (`ui/pages/`)

## Rules
- Extend `BasePage` from `ui/pages/base.page.ts`.
- Define `readonly` `Locator` properties in the constructor using Playwright's locator priority:
  1. `page.getByRole(...)`
  2. `page.getByLabel(...)`
  3. `page.getByPlaceholder(...)`
  4. `page.getByText(...)`
  5. `page.getByTestId(...)`
  6. CSS/XPath only as a last resort.
- Keep Page Object methods focused on user actions and state exposure; perform test assertions in `tests/*.spec.ts`.
- Never use `page.waitForTimeout()` or `{ force: true }`.
