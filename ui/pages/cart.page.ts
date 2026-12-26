import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
    public readonly cartItems: Locator;
    public readonly checkoutButton: Locator;
    public readonly continueShoppingButton: Locator;

    constructor(page: Page) {
        super(page);
        // No semantic locator or data-test exists for the cart item rows; CSS is the last resort.
        this.cartItems = page.locator('.cart_item');
        this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
        this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
    }

    public getCartItem(itemName: string): Locator {
        return this.cartItems.filter({ hasText: itemName });
    }

    public getRemoveButton(itemName: string): Locator {
        return this.getCartItem(itemName).getByRole('button', { name: 'Remove' });
    }

    public async removeItemByName(itemName: string): Promise<void> {
        await this.getRemoveButton(itemName).click();
    }

    public async continueShopping(): Promise<void> {
        await this.continueShoppingButton.click();
    }

    public async proceedToCheckout(): Promise<void> {
        await this.checkoutButton.click();
    }
}
