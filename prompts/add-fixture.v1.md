# Prompt: Add Fixture (`v1`)

Target: `fixtures/test.context.ts`

## Instructions
1. Read `AGENTS.md`, `skills/fixtures.skill.md`, and `fixtures/test.context.ts`.
2. Import the new Page Object (`../ui/pages/<name>.page`) or API Client (`../api/clients/<name>.client`) or helper.
3. Add its typed property to `MyFixtures`.
4. Register the fixture implementation in `base.extend<MyFixtures>({ ... })` with proper setup/teardown (`use(...)`).
5. Preserve all existing fixtures (`loginPage`, `dashboardPage`, `authClient`, `userClient`, `productClient`, `dbClient`, `logTestInfo`).
6. Run `npm run ai:gate` to verify TypeScript and Playwright test discovery.
