import { test, expect } from '../fixtures/test.context';
import Env from '../lib/config/env';
const loginCases = require('../data/uiLoginData.json');

test.describe('OrangeHRM Login Flow - Data Driven', () => {

    // Iterate through all our login scenarios (valid and invalid)
    for (const record of loginCases) {
        
        test(`${record.testName}`, async ({ loginPage, dashboardPage }) => {
            // Navigate to the target page
            await loginPage.navigate(Env.BASE_URL as string);
            
            // Execute login attempt using data points
            await loginPage.login(record.username, record.password);
            
            if (record.isValid) {
                // If it's a valid login, verify we reach the dashboard
                expect(await dashboardPage.isLoggedIn()).toBeTruthy();
                expect(await dashboardPage.getWelcomeText()).toContain(record.expectedMessage);
            } else {
                // If it's an invalid login, ensure the dashboard does NOT load
                expect(await dashboardPage.isLoggedIn()).toBeFalsy();
                // Then verify the exact error message element appears with correct text
                const errMsg = await loginPage.getErrorMessage();
                expect(errMsg).toBe(record.expectedMessage);
            }
        });
    }

});
