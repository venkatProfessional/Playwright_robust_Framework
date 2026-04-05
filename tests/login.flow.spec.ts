import { test } from '../fixtures/test.context';
import Env from '../lib/config/env';
import { Assert } from '../lib/utils/assertions';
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
                Assert.assertTrue(await dashboardPage.isLoggedIn(), "Verify Valid Dashboard Load");
                Assert.assertContains(await dashboardPage.getWelcomeText(), record.expectedMessage, "Verify Valid Dashboard Header Match");
            } else {
                // If it's an invalid login, ensure the dashboard does NOT load
                Assert.assertFalse(await dashboardPage.isLoggedIn(), "Verify Invalid Dashboard Load Blocked");
                // Then verify the exact error message element appears with correct text
                const errMsg = await loginPage.getErrorMessage();
                Assert.assertEquals(errMsg, record.expectedMessage, "Verify Expected Alert Message populated");
            }
        });
    }

});
