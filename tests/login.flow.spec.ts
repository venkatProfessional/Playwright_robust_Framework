import { test, expect } from '../fixtures/test.context';
import Env from '../lib/config/env';

test.describe('OrangeHRM Login Flow', () => {
    
    test('should login successfully with valid credentials', async ({ loginPage, dashboardPage }) => {
        await loginPage.navigate(Env.BASE_URL as string);
        await loginPage.login(Env.USERNAME as string, Env.PASSWORD as string);
        
        expect(await dashboardPage.isLoggedIn()).toBeTruthy();
        expect(await dashboardPage.getWelcomeText()).toContain('Dashboard');
    });

});
