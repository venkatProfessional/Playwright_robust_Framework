import { APIRequestContext, APIResponse } from '@playwright/test';
import { RequestWrapper } from '../../lib/api/request.wrapper';

export class ProductClient extends RequestWrapper {
    constructor(request: APIRequestContext) {
        super(request);
    }

    async createProduct(data: Record<string, any>): Promise<APIResponse> {
        return this.post('https://fake.jsonmockapi.com/products', data, {
            'Content-Type': 'application/json'
        });
    }
}
