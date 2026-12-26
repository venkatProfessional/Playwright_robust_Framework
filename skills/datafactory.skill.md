# Skill: Test Data Factories

## Rules
- Place dynamic builders in `data/factories/*.factory.ts`.
- Use `@faker-js/faker` to generate unique, collision-free data for parallel runs.
- Always accept `overrides: Partial<T> = {}` so tests can override only the fields they care about:
  ```ts
  export function buildProductPayload(overrides: Partial<ProductInput> = {}): ProductInput {
      return {
          name: faker.commerce.productName(),
          price: Number(faker.commerce.price({ min: 10, max: 500 })),
          ...overrides,
      };
  }
  ```
- Keep existing static data in `data/*.json` and `data/*.xlsx` untouched.
