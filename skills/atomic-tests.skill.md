# Skill: Atomic & Parallel-Safe Tests

## Rules
- `playwright.config.ts` runs with `fullyParallel: true`. Every `test(...)` in `tests/` must be 100% independent.
- Never rely on execution order or shared mutable variables across tests.
- Import `{ test, expect }` from `../fixtures/test.context`.
- Use `test.use({ storageState: { cookies: [], origins: [] } })` when testing unauthenticated flows (e.g., login failure cases).
- Prefer API state setup (`authClient`, `userClient`, `productClient`) over slow UI setup when creating test preconditions.
