import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../support/world';
import { config } from '../../support/config';

// ---------- Given ----------
Given('I am on the login page', async function (this: CustomWorld) {
    await this.ui().login.goto();
});

/**
 * For scenarios that are NOT about login, skip the form. Sauce Demo keeps the
 * session in a "session-username" cookie, so setting it is the same as logging in.
 * This is the "do setup below the UI" idea from the brief. LOGIN_MODE=ui switches it off.
 */
Given('I am logged in as {string}', async function (this: CustomWorld, username: string) {
    const { page, login, inventory } = this.ui();
    if (config.loginMode === 'ui') {
        await login.goto();
        await login.login(username, config.saucePassword);
    } else {
        const domain = new URL(config.uiBaseUrl).hostname;
        await page.context().addCookies([{ name: 'session-username', value: username, domain, path: '/' }]);
        await inventory.goto();
    }
    await inventory.expectLoaded();
});

Given('I have {string} in my cart', async function (this: CustomWorld, product: string) {
    const { inventory } = this.ui();
    await inventory.addToCart(product);
    await expect(inventory.cartBadge).toHaveText('1');
});

// ---------- When ----------
When('I log in with username {string} and password {string}', async function (this: CustomWorld, username: string, password: string) {
    await this.ui().login.login(username, password);
});

When('I add {string} to the cart', async function (this: CustomWorld, product: string) {
    await this.ui().inventory.addToCart(product);
});

When('I check out with first name {string} last name {string} and postcode {string}',
    async function (this: CustomWorld, first: string, last: string, postcode: string) {
        const { inventory, cart, checkout } = this.ui();
        await inventory.openCart();
        await cart.startCheckout();
        await checkout.enterDetails(first, last, postcode);
    });

When('I finish the order', async function (this: CustomWorld) {
    await this.ui().checkout.finish();
});

// ---------- Then ----------
Then('I should see the login error {string}', async function (this: CustomWorld, message: string) {
    await expect(this.ui().login.error).toHaveText(message);
});

Then('I should still be on the login page', async function (this: CustomWorld) {
    const { page, login } = this.ui();
    await expect(page).not.toHaveURL(/inventory\.html/);
    await expect(login.loginButton).toBeVisible();
});

Then('the cart badge should show {int}', async function (this: CustomWorld, count: number) {
    await expect(this.ui().inventory.cartBadge).toHaveText(String(count));
});

Then('the item total should equal the sum of the item prices', async function (this: CustomWorld) {
    const { checkout } = this.ui();
    const prices = await checkout.getItemPrices();
    const sum = prices.reduce((a, b) => a + b, 0);
    expect(await checkout.getSubtotal()).toBeCloseTo(sum, 2);
});

Then('the order total should equal the item total plus tax', async function (this: CustomWorld) {
    const { checkout } = this.ui();
    const [subtotal, tax, total] = [await checkout.getSubtotal(), await checkout.getTax(), await checkout.getTotal()];
    // toBeCloseTo avoids floating-point errors such as 29.99 + 2.40 = 32.390000000000004
    expect(total).toBeCloseTo(subtotal + tax, 2);
});

Then('I should see the order confirmation {string}', async function (this: CustomWorld, message: string) {
    await expect(this.ui().checkout.completeHeader).toHaveText(message);
});

Then('the cart should be empty', async function (this: CustomWorld) {
    await expect(this.ui().inventory.cartBadge).toHaveCount(0);
});

Then('I should see the checkout error {string}', async function (this: CustomWorld, message: string) {
    const { page, checkout } = this.ui();
    await expect(checkout.error).toHaveText(message);
    await expect(page).toHaveURL(/checkout-step-one\.html/);
});
