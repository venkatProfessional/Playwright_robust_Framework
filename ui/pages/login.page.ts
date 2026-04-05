import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
    private usernameInput = 'input[name="username"]';
    private passwordInput = 'input[name="password"]';
    private loginButton = 'button[type="submit"]';
    private errorMessageAlert = '.oxd-alert-content-text';

    constructor(page: Page) {
        super(page);
    }

    async login(username: string, password: string) {
        await this.waitAndType(this.usernameInput, username);
        await this.waitAndType(this.passwordInput, password);
        await this.waitAndClick(this.loginButton);
    }

    async getErrorMessage(): Promise<string> {
        // We wait for the actual alert box text to appear
        const locator = this.page.locator(this.errorMessageAlert);
        await locator.waitFor({ state: 'visible' });
        const text = await locator.textContent();
        return text ? text.trim() : '';
    }
}
