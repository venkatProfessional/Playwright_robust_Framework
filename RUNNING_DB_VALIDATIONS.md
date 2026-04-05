# Running Database Validations

This framework natively supports verifying actual backend database records alongside UI and API tests. This prevents "false positives" where the UI shows success, but the backend dropped the data.

## 1. Entering your Database Credentials
If you want to plug this mock architecture into your company's live PostgreSQL, MySQL, or MongoDB environments, update your connection string inside the environment file:
*   Open `.env.dev`
*   Add: `DB_CONNECTION_STRING=postgres://username:password@localhost:5432/myEnterpriseDB`

## 2. Converting the Wrapper for Real Databases
Currently, the `lib/db/db.client.ts` is configured as a **Mock Wrapper**. To execute real parameterized queries:

1. Intall your SQL package:
   ```bash
   npm install pg
   npm install -D @types/pg
   ```
2. Open `lib/db/db.client.ts`. Uncomment the real configurations:
   ```typescript
   import { Client } from 'pg';
   
   ...
   
   async connect(connectionString: string) {
       this.client = new Client({ connectionString });
       await this.client.connect();
   }
   
   async query(sql: string, params: any[]) {
       const response = await this.client.query(sql, params);
       return response.rows; 
   }
   ```

## 3. How Tests Query the DB
The framework uses Playwright's native DI (Dependency Injection) via `fixtures/test.context.ts` to boot up the DB connection pool before the test starts, and safely close it off afterwards.
You simply type `dbClient` in the parameter block to query instantly:

```typescript
test('Verify DB Record', async ({ dbClient }) => {
    const rows = await dbClient.query("SELECT * FROM products WHERE id = $1", [31]);
    Assert.assertEquals(rows.length, 1, "Verify 1 row exists in SQL");
});
```

## 4. Executing the Test Suites
To run the database validation suite:
```bash
npx playwright test tests/product.db.spec.ts
```
