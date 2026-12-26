import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CheckoutCompletePage extends BasePage {
    public readonly pageTitle: Locator;
    public readonly completeHeader: Locator;
    public readonly backHomeButton: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = page.getByText('Checkout: Complete!', { exact: true });
        this.completeHeader = page.getByText('Thank you for your order!');
        this.backHomeButton = page.getByRole('button', { name: 'Back Home' });
    }
}
