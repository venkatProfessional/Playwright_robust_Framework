import { faker } from '@faker-js/faker';

export interface ProductPayload {
    name: string;
    price: number;
    category: string;
    inStock: boolean;
}

export function buildProductPayload(overrides: Partial<ProductPayload> = {}): ProductPayload {
    return {
        name: faker.commerce.productName(),
        price: Number(faker.commerce.price({ min: 10, max: 500 })),
        category: faker.commerce.department(),
        inStock: true,
        ...overrides,
    };
}
