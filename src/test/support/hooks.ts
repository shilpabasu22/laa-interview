import {After, AfterAll, Before, setDefaultTimeout, Status} from "@cucumber/cucumber";
import {config} from "./config";
import {Browser, chromium, request} from "@playwright/test";
import {CustomWorld} from "./world";
import {CheckoutPage} from "../ui/pages/CheckoutPage";
import {CartPage} from "../ui/pages/CartPage";
import {InventoryPage} from "../ui/pages/InventoryPage";
import {LoginPage} from "../ui/pages/LoginPage";
import {PetClient} from "../api/PetClient";


setDefaultTimeout(config.stepTimeoutMs ?? 120_000);

let browser: Browser| undefined;

Before({ tags: '@api' }, async function (this: CustomWorld) {
    this.api = await request.newContext({
        baseURL: config.apiBaseUrl,
        extraHTTPHeaders: { Accept: 'application/json' },
    });
    this.pets = new PetClient(this.api);
});

After({ tags: '@api' }, async function (this: CustomWorld, { result }) {
    // Put the last response in the report when a test fails - it is the first thing you need to debug.
    if (result?.status === Status.FAILED && this.response) {
        const body = await this.response.text().catch(() => '<no body>');
        this.attach(`${this.response.status()} ${this.response.url()}\n${body}`, 'text/plain');
    }

    for (const id of this.createdPetIds) {
        await this.pets?.delete(id).catch(() => undefined);
    }
    await this.api?.dispose();
});

Before({ tags: '@ui' }, async function (this: CustomWorld) {
    browser ??= await chromium.launch({ headless: config.headless });
    // A new context per scenario = clean cookies and storage, like a new incognito window.
    this.context = await browser.newContext({ baseURL: config.uiBaseUrl });
    await this.context.tracing.start({ screenshots: true, snapshots: true });
    this.page = await this.context.newPage();
    this.loginPage = new LoginPage(this.page);
    this.inventoryPage = new InventoryPage(this.page);
    this.cartPage = new CartPage(this.page);
    this.checkoutPage = new CheckoutPage(this.page);
});

After({ tags: '@ui' }, async function (this: CustomWorld, { pickle, result }) {
    if (result?.status === Status.FAILED && this.page) {
        this.attach(await this.page.screenshot({ fullPage: true }), 'image/png');
        const file = `reports/traces/${pickle.name.replace(/\W+/g, '_')}.zip`;
        await this.context?.tracing.stop({ path: file });
        this.attach(`Trace saved: ${file}  (open with: npx playwright show-trace ${file})`, 'text/plain');
    } else {
        await this.context?.tracing.stop();
    }
    await this.context?.close();
});

After(async function (this: CustomWorld, { result }) {
    if (result?.status === Status.FAILED && this.page) {
        const screenshot = await this.page.screenshot({ fullPage: true });
        this.attach(screenshot, 'image/png');
    }
});

AfterAll(async () => {
    await browser?.close();
});
