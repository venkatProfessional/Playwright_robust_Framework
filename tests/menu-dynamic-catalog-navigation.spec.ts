import { test, expect } from '../fixtures/test.context';
import Env from '../lib/config/env';
import type { DynamicCatalogSubmenu } from '../ui/pages/menu.page';

const catalogPages: Array<{ submenu: DynamicCatalogSubmenu; url: RegExp; title: string }> = [
    { submenu: 'Lazy Load', url: /dynamic-catalog-lazy-load\.html$/, title: 'Dynamic Catalog - Lazy Load' },
    { submenu: 'Spinner', url: /dynamic-catalog-spinner\.html$/, title: 'Dynamic Catalog - Spinner' },
    { submenu: 'Slider', url: /dynamic-catalog-slider\.html$/, title: 'Dynamic Catalog - Slider' },
];

test.describe('Menu bar Dynamic Catalog sub-module navigation', () => {
    test('TC_MENU_001 - all three Dynamic Catalog sub-modules navigate properly from the menu bar', async ({
        page,
        inventoryPage,
        menuPage,
    }) => {
        // Global auth (playwright/.auth/user.json) provides the logged-in session.
        await inventoryPage.navigate(new URL('inventory.html', Env.BASE_URL as string).href);
        await expect(inventoryPage.inventoryContainer).toBeVisible();

        for (const catalogPage of catalogPages) {
            await menuPage.goToDynamicCatalogSubmenu(catalogPage.submenu);
            await expect(page).toHaveURL(catalogPage.url);
            await expect(menuPage.pageTitle).toBeVisible();
            await expect(menuPage.pageTitle).toHaveText(catalogPage.title);
        }
    });
});
