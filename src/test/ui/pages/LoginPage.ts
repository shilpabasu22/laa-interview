import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
    readonly username: Locator;
    readonly password: Locator;
    readonly loginButton: Locator;
    readonly error: Locator;

    constructor(page: Page) {
        super(page);
        // data-test attributes are there for automation and survive styling changes
        this.username = page.locator('[data-test="username"]');
        this.password = page.locator('[data-test="password"]');
        this.loginButton = page.locator('[data-test="login-button"]');
        this.error = page.locator('[data-test="error"]');
    }

    async goto(): Promise<void> {
        await this.open('');
        await expect(this.loginButton).toBeVisible();
    }

    async login(username: string, password: string): Promise<void> {
        // fill('') still clears the field, so empty-value cases work the same way
        await this.username.fill(username);
        await this.password.fill(password);
        await this.loginButton.click();
    }
}
