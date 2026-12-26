# Prompt: Refactor to Web-First Assertions (`v1`)

Target: `ui/pages/`, `tests/`

## Instructions
1. Read `AGENTS.md`, `skills/assertions.skill.md`, and `skills/pages.skill.md`.
2. Scan target files for `page.waitForTimeout()`, manual `isVisible()` / `textContent()` assertions, or brittle CSS/XPath selectors.
3. Replace arbitrary waits with Playwright auto-waiting and web-first assertions (`await expect(locator).toBeVisible()`, `toHaveText()`, `toContainText()`, `expect.poll()`).
4. Upgrade locators to `getByRole` / `getByLabel` / `getByPlaceholder` / `getByText` / `getByTestId` where possible.
5. Preserve existing test coverage and intent; never weaken assertions.
6. Run `npm run ai:gate`.
