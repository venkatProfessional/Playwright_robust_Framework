# Running API Automation in Playwright

This guide explains how to execute strictly API automated tests within this framework framework and details how API interactions are structured.

## Framework Structure

The API automation utilizes a robust structure consisting of:
1. **Request Wrapper (`lib/api/request.wrapper.ts`)**: A base class handling underlying Playwright `APIRequestContext` executions (GET, POST, PUT, DELETE) and standardized logging using `pino` (e.g. logging responses and parsing body on failures).
2. **API Clients (`api/clients/*.ts`)**: Specific domain clients (like `product.client.ts` or `user.client.ts`) that inherit the `RequestWrapper`. They construct the domains endpoints, headers, and payloads.
3. **Fixtures (`fixtures/test.context.ts`)**: Initializes the aforementioned client classes per test and injects them efficiently directly into the tests `({ productClient }) => { ... }`.

## Running API Tests from the Command Line

### 1. Run Specific API Tests
To run only a specific API test file (e.g., the Product API suite):
```bash
npx playwright test tests/product.api.spec.ts
```

### 2. Run All Tests
To run all tests (UI and API mixed) in your suite (this executes in parallel natively!):
```bash
npx playwright test
```

## Best Practices for Real-Time Industry API Tests

When designing API tests, especially negative ones, it is industry standard to look beyond simply checking response code `200` validations. Your tests should actively try to break the endpoint via:

- **Missing Mandatory Fields**: Omitting required schema JSON keys and asserting response `400 Bad Request`.
- **Invalid Data Types**: Fuzzing integer fields with booleans, string fields with arrays, etc.
- **Boundary / Throttling Tests**: Attempting to send ridiculously large string payloads (e.g., repeating a generic string 10,000 times) to ensure the API catches it cleanly (return `413 Payload Too Large` or `400`) instead of crashing the internal server causing `500`.
- **Malformed JSON Data**: Injecting raw unparseable payloads (e.g., unbalanced braces or trailing commas).
- **Not Allowed Methods**: Calling a `PATCH` request to an endpoint intended to explicitly only support `POST` validating a `405 Method Not Allowed`.

(Refer to `tests/product.api.spec.ts` for comprehensive implementations of these examples).
