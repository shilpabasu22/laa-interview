import {Pet, PetStatus} from './types';

/**
 * Builds valid Pet payloads with a unique id, so tests never collide with
 * each other or with other people using the shared public Petstore.
 */
export class PetBuilder {
    private pet: Pet;

    constructor() {
        this.pet = {
            id: PetBuilder.uniqueId(),
            category: {id: 1, name: 'Dogs'},
            name: 'Test pet',
            photoUrls: ['https://example.com/pet.png'],
            tags: [{id: 1, name: 'automation'}],
            status: 'available',
        };
    }

    static uniqueId(): number {
        return Date.now() * 1000 + Math.floor(Math.random() * 1000);
    }

    withName(name: string): this {
        this.pet.name = name;
        return this;
    }

    withStatus(status: PetStatus): this {
        this.pet.status = status;
        return this;
    }

    build(): Pet {
        return structuredClone(this.pet);
    }
}
