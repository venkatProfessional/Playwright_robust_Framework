# Skill: Web-First Assertions

## Rules
- **Always** use Playwright web-first assertions with auto-retry:
  - `await expect(locator).toBeVisible()`
  - `await expect(locator).toHaveText('...')`
  - `await expect(locator).toContainText('...')`
  - `await expect(locator).toHaveCount(n)`
  - `await expect(page).toHaveURL(/dashboard/)`
- For async API/DB state polling, use `await expect.poll(async () => ..., { timeout: 10000 }).toBe(...)`.
- **Never** use `page.waitForTimeout(...)`.
- **Never** assert `expect(await locator.isVisible()).toBe(true)` in new tests; use `await expect(locator).toBeVisible()`.
