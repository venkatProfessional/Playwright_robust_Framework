import type { Page, Locator } from '@playwright/test';
import logger from '../../lib/logger/logger';

export class BasePage {
    protected readonly page: Page;  // 👈 better

    constructor(page: Page) {
        this.page = page;
    }

    async navigate(url: string) {
        logger.info(`Navigating to ${url}`);
        await this.page.goto(url);
    }

    async getTitle(): Promise<string> {
        return await this.page.title();
    }

    async waitAndClick(selector: string) {
        logger.info(`Clicking on ${selector}`);
        await this.page.click(selector);
    }

    async waitAndType(selector: string, text: string) {
        logger.info(`Typing "${text}" into ${selector}`);
        await this.page.fill(selector, text);
    }

    async getText(selector: string): Promise<string> {
        logger.info(`Getting text from ${selector}`);
        return await this.page.innerText(selector);
    }
}
