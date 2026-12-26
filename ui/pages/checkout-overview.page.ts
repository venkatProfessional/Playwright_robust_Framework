import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CheckoutOverviewPage extends BasePage {
    public readonly pageTitle: Locator;
    public readonly cartItems: Locator;
    public readonly finishButton: Locator;
    public readonly cancelButton: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = page.getByText('Checkout: Overview', { exact: true });
        // No semantic locator or data-test exists for the overview item rows; CSS is the last resort.
        this.cartItems = page.locator('.cart_item');
        this.finishButton = page.getByRole('button', { name: 'Finish' });
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    }

    public async finishPurchase(): Promise<void> {
        await this.finishButton.click();
    }
}
