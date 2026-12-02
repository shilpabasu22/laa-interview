import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
    readonly title: Locator;
    readonly cartBadge: Locator;
    readonly cartLink: Locator;

    constructor(page: Page) {
        super(page);
        this.title = page.locator('.title');
        this.cartBadge = page.locator('.shopping_cart_badge');
        this.cartLink = page.locator('.shopping_cart_link');
    }

    async goto(): Promise<void> {
        await this.open('inventory.html');
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(/inventory\.html/);
        await expect(this.title).toHaveText('Products');
    }

    /** Finds the product card by its visible name, not a generated id. */
    async addToCart(productName: string): Promise<void> {
        const card = this.page.locator('.inventory_item').filter({ hasText: productName });
        await expect(card, `Product "${productName}" not found`).toHaveCount(1);
        await card.getByRole('button', { name: 'Add to cart' }).click();
    }

    async openCart(): Promise<void> {
        await this.cartLink.click();
    }
}
