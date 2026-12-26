# Prompt: New API State Builder (`v1`)

Target: `api/clients/`

## Instructions
1. Read `AGENTS.md`, `documenations/RUNNING_API_AUTOMATION.md`, `skills/schema-validation.skill.md`, and `lib/api/request.wrapper.ts`.
2. Create `api/clients/<resource>.client.ts` extending `RequestWrapper`.
3. Define strict TypeScript request/response interfaces (zero `any`) and Zod schemas for runtime validation via `validateSchema()`.
4. Provide clean state-builder methods (e.g. `create<Resource>()`, `get<Resource>()`, `delete<Resource>()`) for test setup/teardown.
5. Register the new client in `fixtures/test.context.ts`.
6. Run `npm run ai:gate`.
