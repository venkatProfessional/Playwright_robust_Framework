import logger from '../logger/logger';

// ----------------------------------------------------------------------------
// ENTERPRISE DB DRIVER INJECTION LAYER
// When you connect this to a real database, uncomment the actual package
// e.g., import { Client } from 'pg'; 
// ----------------------------------------------------------------------------

export class DBClient {
    private isConnected = false;
    private dbName = 'Mock PostgreSQL Database'; // Swap to actual connection instance

    constructor() { }

    /**
     * Initializes the DB Connection pool based on configurations found in .env.dev.
     * In an enterprise setup with 'pg', this is where your new Client({ connectionString }) binds.
     */
    async connect(connectionString: string): Promise<void> {
        logger.info(`[DB]: Initializing connection pool to backend: ${connectionString}`);
        // Example implementation when you add PostgreSQL:
        // this.client = new Client({ connectionString });
        // await this.client.connect();
        this.isConnected = true;
        logger.info(`[DB]: Successfully connected to ${this.dbName}`);
    }

    /**
     * Executes safe, parameterized SQL queries against the bound database.
     * @param sql The raw SQL string (e.g. 'SELECT * FROM users WHERE id = $1')
     * @param params Array of parameters binding to the SQL statement to prevent SQL Injection
     * @returns Array of Rows matching the query
     */
    async query(sql: string, params: any[] = []): Promise<any[]> {
        if (!this.isConnected) {
            throw new Error("[DB]: Cannot execute query. Database connection pool was not initialized.");
        }

        logger.info(`[DB]: Executing SQL ---> ${sql} | Params: [${params.join(', ')}]`);
        
        // --------------------------------------------------------------------
        // MOCK IMPLEMENTATION LAYER
        // In reality, this acts as: `const res = await this.client.query(sql, params); return res.rows;`
        // --------------------------------------------------------------------
        
        // Simulating the backend physically saving the JSON API mock from our earlier tests
        if (sql.includes('SELECT * FROM products WHERE id')) {
            const rawMockedBackendDataFound = [{ 
                id: params[0], 
                productName: "Intelligent Wooden Pizza", 
                category: "Tasty Frozen Cheese" 
            }];
            
            logger.info(`[DB]: Returned ${rawMockedBackendDataFound.length} rows from core database.`);
            return rawMockedBackendDataFound;
        }

        return [];
    }

    /**
     * Gracefully disconnects the connection pool at the end of the test runtime.
     */
    async disconnect(): Promise<void> {
        if (this.isConnected) {
            logger.info(`[DB]: Closing connection pools for ${this.dbName}`);
            // Example real implementation: await this.client.end();
            this.isConnected = false;
        }
    }
}
