import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class InventoryPage extends BasePage {
    public readonly inventoryContainer: Locator;
    public readonly inventoryItems: Locator;
    public readonly cartBadge: Locator;
    private readonly cartLink: Locator;

    constructor(page: Page) {
        super(page);
        // No semantic locator exists for these SauceDemo containers; CSS is the last resort.
        this.inventoryContainer = page.locator('[data-test="inventory-container"]');
        this.inventoryItems = page.locator('[data-test="inventory-item"]');
        this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
        this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    }

    public getItemButton(itemName: string, buttonName: 'Add to cart' | 'Remove'): Locator {
        return this.inventoryItems
            .filter({ hasText: itemName })
            .getByRole('button', { name: buttonName });
    }

    public async addItemByName(itemName: string): Promise<void> {
        await this.getItemButton(itemName, 'Add to cart').click();
    }

    public async removeItemByName(itemName: string): Promise<void> {
        await this.getItemButton(itemName, 'Remove').click();
    }

    public async addAllItemsToCart(): Promise<number> {
        const addToCartButtons = this.inventoryItems.getByRole('button', { name: 'Add to cart' });
        const totalItems = await addToCartButtons.count();
        // Each click turns that button into "Remove", so always click the first remaining "Add to cart".
        for (let index = 0; index < totalItems; index++) {
            await addToCartButtons.first().click();
        }
        return totalItems;
    }

    public async removeAllItemsFromCart(): Promise<number> {
        const removeButtons = this.inventoryItems.getByRole('button', { name: 'Remove' });
        const totalItems = await removeButtons.count();
        // Each click turns that button back into "Add to cart", so always click the first remaining "Remove".
        for (let index = 0; index < totalItems; index++) {
            await removeButtons.first().click();
        }
        return totalItems;
    }

    public async addFirstItemToCart(): Promise<void> {
        await this.inventoryItems.getByRole('button', { name: 'Add to cart' }).first().click();
    }

    public async openCart(): Promise<void> {
        await this.cartLink.click();
    }
}
