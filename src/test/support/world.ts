import {IWorldOptions, setWorldConstructor, World} from "@cucumber/cucumber";
import {APIRequestContext, APIResponse, BrowserContext, Page} from "@playwright/test";
import {PetClient} from "../api/PetClient";
import {Pet} from "../api/types";
import {LoginPage} from "../ui/pages/LoginPage";
import {InventoryPage} from "../ui/pages/InventoryPage";
import {CartPage} from "../ui/pages/CartPage";
import {CheckoutPage} from "../ui/pages/CheckoutPage";

const safeName = (label: string) => label.replace(/[<>:"/\\|?*.]/g, '_').trim();
export class CustomWorld  extends World{
    api?: APIRequestContext;
    pets?: PetClient;
    pet?: Pet;
    response?: APIResponse;
    createdPetIds: number[] = [];

    context?: BrowserContext;
    page?: Page;
    loginPage?: LoginPage;
    inventoryPage?: InventoryPage;
    cartPage?: CartPage;
    checkoutPage?: CheckoutPage;

    constructor(options: IWorldOptions) {
        super(options);

    }

    ui() {
        if (!this.page || !this.loginPage || !this.inventoryPage || !this.cartPage || !this.checkoutPage) {
            throw new Error('No browser page - tag the scenario or feature with @ui');
        }
        return {
            page: this.page, login: this.loginPage, inventory: this.inventoryPage,
            cart: this.cartPage, checkout: this.checkoutPage,
        };
    }


    petClient(): PetClient{
        if(!this.pets) throw new Error('No API context');
        return this.pets;
    }

    lastResponse(): APIResponse{
        if(!this.response) throw new Error('No API response');
        return this.response;
    }

    async attachResponse(res: APIResponse, label = 'Response') {
        const text = await res.text();
        let body = text;
        try { body = JSON.stringify(JSON.parse(text), null, 2); } catch { /* not JSON, keep raw text */ }

        this.attach(
            `${res.status()} ${res.statusText()}\n${res.url()}\n\n${body}`,
            { mediaType: 'text/plain', fileName: safeName(label) }
        );
    }

    attachRequest(body: unknown, label = 'Request body') {
        const text = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
        this.attach(text, { mediaType: 'application/json', fileName: safeName(label) });
    }
}

setWorldConstructor(CustomWorld);