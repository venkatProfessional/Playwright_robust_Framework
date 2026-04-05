import { test as setup, expect } from '../fixtures/test.context';
import Env from '../lib/config/env';

const authFile = 'playwright/.auth/user.json';

setup('Global Authentication Setup', async ({ loginPage, dashboardPage, page }) => {
    // 1. Navigate to the login screen
    await loginPage.navigate(Env.BASE_URL as string);
    
    // 2. Perform the actual UI Login exactly ONE TIME
    await loginPage.login(Env.USERNAME as string, Env.PASSWORD as string);
    
    // 3. Wait until we confirm we successfully reached the Dashboard
    expect(await dashboardPage.isLoggedIn()).toBeTruthy();
    
    // 4. Extract all resulting Auth Cookies, LocalStorage, and SessionStorage 
    //    and freeze it into the authFile JSON payload
    await page.context().storageState({ path: authFile });
});
