import type { Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
    private usernameInput = 'input[name="username"]';
    private passwordInput = 'input[name="password"]';
    private loginButton = 'button[type="submit"]';

    constructor(page: Page) {
        super(page);
    }

    async login(username: string, password: string) {
        await this.waitAndType(this.usernameInput, username);
        await this.waitAndType(this.passwordInput, password);
        await this.waitAndClick(this.loginButton);
    }
}
