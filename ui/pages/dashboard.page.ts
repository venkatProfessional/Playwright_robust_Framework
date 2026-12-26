import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class DashboardPage extends BasePage {
    private readonly inventoryContainer: Locator;
    private readonly headerTitle: Locator;

    constructor(page: Page) {
        super(page);
        this.inventoryContainer = page.locator('[data-test="inventory-container"]');
        this.headerTitle = page.locator('[data-test="title"]');
    }

    async getWelcomeText(): Promise<string> {
        const text = await this.headerTitle.textContent();
        return text ? text.trim() : '';
    }

    async isLoggedIn(): Promise<boolean> {
        try {
            await this.inventoryContainer.waitFor({ state: 'visible', timeout: 5000 });
            return true;
        } catch {
            return false;
        }
    }
}
