import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CheckoutPage extends BasePage {
    public readonly pageTitle: Locator;
    public readonly firstNameInput: Locator;
    public readonly lastNameInput: Locator;
    public readonly postalCodeInput: Locator;
    public readonly continueButton: Locator;
    public readonly cancelButton: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = page.getByText('Checkout: Your Information', { exact: true });
        this.firstNameInput = page.getByPlaceholder('First Name');
        this.lastNameInput = page.getByPlaceholder('Last Name');
        this.postalCodeInput = page.getByPlaceholder('Zip/Postal Code');
        this.continueButton = page.getByRole('button', { name: 'Continue' });
        this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    }

    public async fillYourInformation(details: {
        firstName: string;
        lastName: string;
        postalCode: string;
    }): Promise<void> {
        await this.firstNameInput.fill(details.firstName);
        await this.lastNameInput.fill(details.lastName);
        await this.postalCodeInput.fill(details.postalCode);
    }

    public async continueToOverview(): Promise<void> {
        await this.continueButton.click();
    }
}
