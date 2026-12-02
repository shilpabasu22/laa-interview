import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
    readonly checkoutButton: Locator;

    constructor(page: Page) {
        super(page);
        this.checkoutButton = page.locator('[data-test="checkout"]');
    }

    async startCheckout(): Promise<void> {
        await expect(this.page).toHaveURL(/cart\.html/);
        await this.checkoutButton.click();
    }
}
