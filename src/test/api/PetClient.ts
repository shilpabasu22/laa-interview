import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { Pet } from './types';


export class PetClient {
    constructor(private readonly request: APIRequestContext) {}

    create(pet: Pet): Promise<APIResponse> {
        return this.request.post('pet', { data: pet });
    }

    /** Sends a body exactly as given, for malformed-input tests. */
    createRaw(body: string): Promise<APIResponse> {
        return this.request.post('pet', {
            data: body,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    getById(id: number | string): Promise<APIResponse> {
        return this.request.get(`pet/${id}`);
    }

    delete(id: number): Promise<APIResponse> {
        return this.request.delete(`pet/${id}`, { headers: { api_key: 'special-key' } });
    }

    /**
     * Polling to avoid stale data
     */
    async waitForStatus(id: number, expectedStatus: number, timeoutMs = 10_000): Promise<APIResponse> {
        let last!: APIResponse;
        await expect
            .poll(async () => { last = await this.getById(id); return last.status(); },
                { timeout: timeoutMs, intervals: [250, 500, 1000] })
            .toBe(expectedStatus);
        return last;
    }
}
