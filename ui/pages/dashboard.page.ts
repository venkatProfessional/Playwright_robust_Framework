import type { Page } from 'playwright';
import { BasePage } from './base.page';

export class DashboardPage extends BasePage {
    private userDropdown = '.oxd-userdropdown-name';
    private headerTitle = '.oxd-topbar-header-breadcrumb > h6';

    constructor(page: Page) {
        super(page);
    }

    async getWelcomeText(): Promise<string> {
         return await this.getText(this.headerTitle);
    }
    
    async isLoggedIn(): Promise<boolean> {
        try {
            await this.page.waitForSelector(this.userDropdown, { timeout: 5000 });
            return true;
        } catch (e) {
            return false;
        }
    }
}
