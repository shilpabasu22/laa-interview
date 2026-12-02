export type PetStatus = 'available' | 'pending' | 'sold';

export interface Category { id: number; name: string }
export interface Tag { id: number; name: string }

export interface Pet {
    id: number;
    category?: Category;
    name: string;
    photoUrls: string[];
    tags?: Tag[];
    status?: PetStatus;
}

/** Error shape returned by the Petstore, e.g. { code: 1, type: "error", message: "Pet not found" } */
export interface ApiError { code: number; type: string; message: string }
