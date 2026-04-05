import { test as base } from '@playwright/test';
import { LoginPage } from '../ui/pages/login.page';
import { DashboardPage } from '../ui/pages/dashboard.page';
import { AuthClient } from '../api/clients/auth.client';
import { UserClient } from '../api/clients/user.client';
import { ProductClient } from '../api/clients/product.client';
import { DBClient } from '../lib/db/db.client';
import logger from '../lib/logger/logger';
import Env from '../lib/config/env';

// Declare the types of your fixtures.
type MyFixtures = {
    loginPage: LoginPage;
    dashboardPage: DashboardPage;
    authClient: AuthClient;
    userClient: UserClient;
    productClient: ProductClient;
    dbClient: DBClient; // Global Database hook
    
    // Hooks
    logTestInfo: void;
};

export const test = base.extend<MyFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    dashboardPage: async ({ page }, use) => {
        await use(new DashboardPage(page));
    },
    authClient: async ({ request }, use) => {
        await use(new AuthClient(request));
    },
    userClient: async ({ request }, use) => {
        await use(new UserClient(request));
    },
    productClient: async ({ request }, use) => {
        await use(new ProductClient(request));
    },
    // The DBClient fixture automatically connects to the server BEFORE the test runs, and tears it down AFTER
    dbClient: async ({}, use) => {
        const db = new DBClient();
        await db.connect(Env.DB_CONNECTION_STRING as string);
        await use(db);
        await db.disconnect();
    },
    logTestInfo: [async ({ }, use, testInfo) => {
        logger.info(`Starting test: ${testInfo.title}`);
        await use();
        logger.info(`Finished test: ${testInfo.title} - Status: ${testInfo.status}`);
    }, { auto: true }]
});

export { expect } from '@playwright/test';
