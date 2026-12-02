import {Page} from "@playwright/test";

export abstract class BasePage {
    constructor(protected readonly page: Page) {
    }
    /** Paths are relative to UI_BASE_URL (set as baseURL on the browser context). */
    protected async open(path = ''): Promise<void> {
        await this.page.goto(path);
    }

    /** Turns "Total: $32.39" into 32.39. */
    protected static money(text: string | null): number {
        const match = text?.match(/\$(\d+(?:\.\d{2})?)/);
        if (!match) throw new Error(`No price found in "${text}"`);
        return Number(match[1]);
    }
}