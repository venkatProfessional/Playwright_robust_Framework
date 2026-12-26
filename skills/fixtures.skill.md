# Skill: Playwright Fixtures (`fixtures/test.context.ts`)

## Rules
- All Page Objects (`ui/pages/`), API clients (`api/clients/`), and shared clients (`dbClient`) are injected via `fixtures/test.context.ts`.
- Add new fixture types to `MyFixtures` and wire them in `base.extend<MyFixtures>({ ... })`.
- Use automatic fixtures (`{ auto: true }`) for cross-cutting concerns like logging or failure screenshot organization (`lib/screenshot.helper.ts`).
- Always clean up resources (e.g., DB connections, created API records) after `await use(...)`.
