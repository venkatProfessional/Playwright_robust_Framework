# Skill: API Schema Validation (`lib/utils/schema.validator.ts`)

## Rules
- Define Zod schemas alongside API types in `api/clients/` or `api/schemas/`.
- Use `validateSchema(schema, payload, context)` from `lib/utils/schema.validator.ts` to assert response shapes with clear, structured error messages.
- Validate status codes first (`expect(response.status()).toBe(200)`), then parse JSON and validate the schema.
- Never use `any` for API response payloads; infer types with `z.infer<typeof MySchema>`.
