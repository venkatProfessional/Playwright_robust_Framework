import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export type DynamicCatalogSubmenu = 'Lazy Load' | 'Spinner' | 'Slider';

export class MenuPage extends BasePage {
    public readonly openMenuButton: Locator;
    public readonly closeMenuButton: Locator;
    public readonly allItemsButton: Locator;
    public readonly dynamicCatalogButton: Locator;
    public readonly aboutLink: Locator;
    public readonly logoutButton: Locator;
    public readonly resetAppStateButton: Locator;
    // No semantic locator exists for the page title; CSS is the last resort.
    public readonly pageTitle: Locator;

    constructor(page: Page) {
        super(page);
        this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
        this.closeMenuButton = page.getByRole('button', { name: 'Close Menu' });
        this.allItemsButton = page.getByRole('button', { name: 'All Items', exact: true });
        this.dynamicCatalogButton = page.getByRole('button', {
            name: 'Dynamic Catalog',
            exact: true,
        });
        this.aboutLink = page.getByRole('link', { name: 'About', exact: true });
        this.logoutButton = page.getByRole('button', { name: 'Logout', exact: true });
        this.resetAppStateButton = page.getByRole('button', {
            name: 'Reset App State',
            exact: true,
        });
        this.pageTitle = page.locator('[data-test="title"]');
    }

    public getDynamicCatalogSubmenu(submenu: DynamicCatalogSubmenu): Locator {
        return this.page.getByRole('button', { name: submenu, exact: true });
    }

    public async openMenu(): Promise<void> {
        await this.openMenuButton.click();
    }

    public async closeMenu(): Promise<void> {
        await this.closeMenuButton.click();
    }

    public async expandDynamicCatalog(): Promise<void> {
        await this.dynamicCatalogButton.click();
    }

    public async goToAllItems(): Promise<void> {
        await this.openMenu();
        await this.allItemsButton.click();
    }

    public async goToAbout(): Promise<void> {
        await this.openMenu();
        await this.aboutLink.click();
    }

    public async logout(): Promise<void> {
        await this.openMenu();
        await this.logoutButton.click();
    }

    public async resetAppState(): Promise<void> {
        await this.openMenu();
        await this.resetAppStateButton.click();
    }

    public async goToDynamicCatalogSubmenu(submenu: DynamicCatalogSubmenu): Promise<void> {
        await this.openMenu();
        await this.expandDynamicCatalog();
        await this.getDynamicCatalogSubmenu(submenu).click();
    }
}
