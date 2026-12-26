# Reusable Prompt Library

Versioned prompts tailored to `playwright_aiautomation_framework` conventions (`ui/pages/`, `api/clients/`, `fixtures/`, `data/`, `lib/`, `tests/`).

| Prompt | Target Area | Purpose |
|---|---|---|
| `onboarding.v1.md` | Whole repo | Onboard an AI agent to the existing framework structure |
| `new-page-object.v1.md` | `ui/pages/` | Create a new Page Object extending `BasePage` |
| `add-fixture.v1.md` | `fixtures/test.context.ts` | Register a new Page Object, API client, or helper fixture |
| `new-api-state-builder.v1.md` | `api/clients/` | Build an API client/state builder extending `RequestWrapper` |
| `new-test-from-story.v1.md` | `tests/` | Generate an atomic, parallel-safe test from a user story |
| `refactor-to-web-first.v1.md` | `ui/pages/`, `tests/` | Replace arbitrary waits and brittle checks with web-first assertions |
