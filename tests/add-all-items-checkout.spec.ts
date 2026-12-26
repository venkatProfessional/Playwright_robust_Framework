import { test, expect } from '../fixtures/test.context';
import Env from '../lib/config/env';

const checkoutDetails = {
    firstName: 'Test',
    lastName: 'User',
    postalCode: '12345',
};

test.describe('Add all items, remove all, re-add one and complete purchase', () => {
    test('TC_CART_001 - add all items, remove all, re-add one, checkout with details and complete', async ({
        page,
        inventoryPage,
        cartPage,
        checkoutPage,
        checkoutOverviewPage,
        checkoutCompletePage,
    }) => {
        // Global auth (playwright/.auth/user.json) provides the logged-in session.
        await inventoryPage.navigate(new URL('inventory.html', Env.BASE_URL as string).href);
        await expect(inventoryPage.inventoryContainer).toBeVisible();

        const totalItems = await inventoryPage.inventoryItems.count();
        expect(totalItems).toBeGreaterThan(0);

        const addedItems = await inventoryPage.addAllItemsToCart();
        expect(addedItems).toBe(totalItems);
        await expect(inventoryPage.cartBadge).toHaveText(String(totalItems));

        const removedItems = await inventoryPage.removeAllItemsFromCart();
        expect(removedItems).toBe(totalItems);
        await expect(inventoryPage.inventoryItems.getByRole('button', { name: 'Add to cart' })).toHaveCount(totalItems);
        await expect(inventoryPage.cartBadge).toBeHidden();

        await inventoryPage.addFirstItemToCart();
        await expect(inventoryPage.cartBadge).toHaveText('1');

        await inventoryPage.openCart();
        await expect(page).toHaveURL(/cart\.html$/);
        await expect(cartPage.cartItems).toHaveCount(1);

        await cartPage.proceedToCheckout();
        await expect(page).toHaveURL(/checkout-step-one\.html$/);
        await expect(checkoutPage.pageTitle).toBeVisible();
        await expect(checkoutPage.pageTitle).toHaveText('Checkout: Your Information');

        await checkoutPage.fillYourInformation(checkoutDetails);
        await checkoutPage.continueToOverview();

        await expect(page).toHaveURL(/checkout-step-two\.html$/);
        await expect(checkoutOverviewPage.pageTitle).toBeVisible();
        await expect(checkoutOverviewPage.pageTitle).toHaveText('Checkout: Overview');
        await expect(checkoutOverviewPage.cartItems).toHaveCount(1);

        await checkoutOverviewPage.finishPurchase();

        await expect(page).toHaveURL(/checkout-complete\.html$/);
        await expect(checkoutCompletePage.pageTitle).toBeVisible();
        await expect(checkoutCompletePage.pageTitle).toHaveText('Checkout: Complete!');
        await expect(checkoutCompletePage.completeHeader).toBeVisible();
        await expect(checkoutCompletePage.completeHeader).toHaveText('Thank you for your order!');
    });
});
