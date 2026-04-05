import { test } from '../fixtures/test.context';
import { Assert } from '../lib/utils/assertions';

test.describe('End-to-End Database Save Validation', () => {

    test('should verify API product creation is physically saved into the SQL backend correctly', async ({ productClient, dbClient }) => {
        // --- 1. THE ACTION (API/UI Layer) ---
        const rawPayload = {
            id: 31,
            productName: "Intelligent Wooden Pizza",
            description: "Unbranded Rubber Pizza",
            category: "Tasty Frozen Cheese"
        };

        // Create the product through the top-level API
        const createResponse = await productClient.createProduct(rawPayload);
        Assert.assertContains([200, 201], createResponse.status(), "Verify API correctly returns Success Status");

        // --- 2. THE VALIDATION (Database Layer) ---
        // Instead of querying the API back via a GET request (which could be cached or spoofed),
        // we reach directly into the Database to confirm the core logic wrote to the disks!
        
        // Use parameterized queries to prevent SQL injection ($1 syntax standard in pg)
        const sqlQuery = "SELECT * FROM products WHERE id = $1";
        const dbVerificationRows = await dbClient.query(sqlQuery, [rawPayload.id]);

        // Verify the database indeed extracted 1 raw row physically saved inside it
        Assert.assertEquals(dbVerificationRows.length, 1, "Verify Database actually extracted exactly 1 row");

        const savedRow = dbVerificationRows[0];

        // Ensure the data didn't get mangled, truncated, or dropped during the backend database save procedure
        Assert.assertEquals(savedRow.productName, rawPayload.productName, "DB Verification: Product Name matches");
        Assert.assertEquals(savedRow.category, rawPayload.category, "DB Verification: Category matches");
    });

});
