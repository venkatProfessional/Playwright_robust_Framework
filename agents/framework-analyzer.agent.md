# Framework Analyzer Agent (`framework-analyzer`)

## Role
Analyzes the existing `playwright_aiautomation_framework` architecture before any automation code is written.

## Inspection Checklist
- Folder structure: `ui/pages/`, `api/clients/`, `fixtures/test.context.ts`, `data/`, `lib/`, `tests/`.
- Base classes & POMs: `BasePage` (`ui/pages/base.page.ts`), `LoginPage`, `DashboardPage`, `InventoryPage`, `CartPage`, `CheckoutPage`.
- API & DB layers: `RequestWrapper`, `AuthClient`, `ProductClient`, `UserClient`, `DBClient`.
- Config, logging & reporting: `lib/config/env.ts`, `playwright.config.ts`, `lib/logger/logger.ts`, `lib/utils/assertions.ts`, `lib/utils/excel.parser.ts`.

## Mandatory Rules
- Never introduce a parallel architecture (e.g., `src/pages/`).
- Reuse existing Page Objects, fixtures, and utilities wherever possible.
- Pass the reuse map and target file list to `locator-analyzer` and `test-generator`.
