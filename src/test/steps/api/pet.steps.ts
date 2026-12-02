import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../support/world';
import { PetBuilder } from '../../api/PetBuilder';
import { ApiError, Pet, PetStatus } from '../../api/types';

// ---------- Given ----------
Given('I have a new pet named {string} with status {string}', function (this: CustomWorld, name: string, status: string) {
    this.pet = new PetBuilder().withName(name).withStatus(status as PetStatus).build();
});

/** Setup goes through the API directly: fast, and not the thing under test in that scenario. */
Given('a pet named {string} exists in the store', async function (this: CustomWorld, name: string) {
    this.pet = new PetBuilder().withName(name).build();
    const res = await this.petClient().create(this.pet);
    await this.attachResponse(res,"Setup - create pet response");
    expect(res.status(), 'Setup failed: could not create pet').toBe(200);
    this.createdPetIds.push(this.pet.id);
    await this.petClient().waitForStatus(this.pet.id, 200);
});

// ---------- When ----------
When('I create the pet', async function (this: CustomWorld) {
    this.attachRequest(this.pet, "Create pet- request body");
    this.response = await this.petClient().create(this.pet!);
    this.createdPetIds.push(this.pet!.id);
});

When('I create a pet with the raw body {string}', async function (this: CustomWorld, body: string) {
    this.attachRequest(body, "Create pet- request body");
    this.response = await this.petClient().createRaw(body);
});

When('I delete the pet', async function (this: CustomWorld) {
    this.response = await this.petClient().delete(this.pet!.id);
    await this.attachResponse(this.response, 'Delete pet – response');
});

When('I request the pet by its id', async function (this: CustomWorld) {
    // Poll for the 404 so a slow server behind the load balancer doesn't cause a false failure
    this.response = await this.petClient().waitForStatus(this.pet!.id, 404);
    await this.attachResponse(this.response, 'Get pet by id – response');
});

When('I request the pet with id {string}', async function (this: CustomWorld, id: string) {
    this.response = await this.petClient().getById(id);
    await this.attachResponse(this.response, `Get pet "${id}" – response`);
});

// ---------- Then ----------
Then('the response status should be {int}', function (this: CustomWorld, status: number) {
    expect(this.lastResponse().status()).toBe(status);
});

Then('the response body should match the pet I sent', async function (this: CustomWorld) {
    expect(this.lastResponse().headers()['content-type']).toContain('application/json');
    const body = (await this.lastResponse().json()) as Pet;
    expect(body).toEqual(this.pet);
});

Then('retrieving the pet by its id should return the same pet', async function (this: CustomWorld) {
    const res = await this.petClient().waitForStatus(this.pet!.id, 200);
    await this.attachResponse(res, 'Get pet by id – response');
    expect(await res.json()).toEqual(this.pet);
});

Then('the error message should be {string}', async function (this: CustomWorld, message: string) {
    const body = (await this.lastResponse().json()) as ApiError;
    expect(body.message).toBe(message);
});

Then('the error message should contain {string}', async function (this: CustomWorld, fragment: string) {
    const body = (await this.lastResponse().json()) as ApiError;
    expect(body.message).toContain(fragment);
});
