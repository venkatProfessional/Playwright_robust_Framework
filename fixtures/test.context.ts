import { test as base } from '@playwright/test';
import { LoginPage } from '../ui/pages/login.page';
import { DashboardPage } from '../ui/pages/dashboard.page';
import { AuthClient } from '../api/clients/auth.client';
import { UserClient } from '../api/clients/user.client';
import { ProductClient } from '../api/clients/product.client';
import logger from '../lib/logger/logger';

// Declare the types of your fixtures.
type MyFixtures = {
    loginPage: LoginPage;
    dashboardPage: DashboardPage;
    authClient: AuthClient;
    userClient: UserClient;
    productClient: ProductClient;
    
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
    logTestInfo: [async ({ }, use, testInfo) => {
        logger.info(`Starting test: ${testInfo.title}`);
        await use();
        logger.info(`Finished test: ${testInfo.title} - Status: ${testInfo.status}`);
    }, { auto: true }]
});

export { expect } from '@playwright/test';
