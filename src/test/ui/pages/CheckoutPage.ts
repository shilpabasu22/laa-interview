import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Covers the three checkout screens: your information, overview, complete. */
export class CheckoutPage extends BasePage {
    readonly firstName: Locator;
    readonly lastName: Locator;
    readonly postalCode: Locator;
    readonly continueButton: Locator;
    readonly finishButton: Locator;
    readonly error: Locator;
    readonly itemPrices: Locator;
    readonly subtotal: Locator;
    readonly tax: Locator;
    readonly total: Locator;
    readonly completeHeader: Locator;

    constructor(page: Page) {
        super(page);
        this.firstName = page.locator('[data-test="firstName"]');
        this.lastName = page.locator('[data-test="lastName"]');
        this.postalCode = page.locator('[data-test="postalCode"]');
        this.continueButton = page.locator('[data-test="continue"]');
        this.finishButton = page.locator('[data-test="finish"]');
        this.error = page.locator('[data-test="error"]');
        this.itemPrices = page.locator('.inventory_item_price');
        this.subtotal = page.locator('.summary_subtotal_label');
        this.tax = page.locator('.summary_tax_label');
        this.total = page.locator('.summary_total_label');
        this.completeHeader = page.locator('.complete-header');
    }

    async enterDetails(first: string, last: string, postcode: string): Promise<void> {
        await expect(this.page).toHaveURL(/checkout-step-one\.html/);
        await this.firstName.fill(first);
        await this.lastName.fill(last);
        await this.postalCode.fill(postcode);
        await this.continueButton.click();
    }

    async getItemPrices(): Promise<number[]> {
        await expect(this.page).toHaveURL(/checkout-step-two\.html/);
        const texts = await this.itemPrices.allTextContents();
        return texts.map((t) => BasePage.money(t));
    }

    async getSubtotal(): Promise<number> { return BasePage.money(await this.subtotal.textContent()); }
    async getTax(): Promise<number> { return BasePage.money(await this.tax.textContent()); }
    async getTotal(): Promise<number> { return BasePage.money(await this.total.textContent()); }

    async finish(): Promise<void> {
        await this.finishButton.click();
        await expect(this.page).toHaveURL(/checkout-complete\.html/);
    }
}
