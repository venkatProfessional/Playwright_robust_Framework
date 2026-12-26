# API Testing Agent (`api-testing`)

## Role
Designs and implements API clients, API state builders, and contract/schema validation tests in `api/clients/` and `tests/`.

## Context & Rules
- Extend `RequestWrapper` from `lib/api/request.wrapper.ts` in `api/clients/*.client.ts`.
- Register new clients in `fixtures/test.context.ts`.
- Load `skills/schema-validation.skill.md` and `skills/datafactory.skill.md`.
- Validate both status codes and response payloads with Zod (`validateSchema()` in `lib/utils/schema.validator.ts`).
- Cover positive, negative (400/401/403/404/422), and boundary cases without hardcoded secrets.
