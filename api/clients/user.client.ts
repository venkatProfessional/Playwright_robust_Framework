import { APIRequestContext, APIResponse } from '@playwright/test';
import { RequestWrapper } from '../../lib/api/request.wrapper';

export class UserClient {
    private request: RequestWrapper;

    constructor(request: APIRequestContext) {
        this.request = new RequestWrapper(request);
    }

    async createUser(name: string, job: string): Promise<APIResponse> {
        return this.request.post('https://jsonplaceholder.typicode.com/users', { name, job });
    }

    async getUser(userId: string): Promise<APIResponse> {
        return this.request.get(`https://jsonplaceholder.typicode.com/users/${userId}`);
    }
    
    async deleteUser(userId: string): Promise<APIResponse> {
        return this.request.delete(`https://jsonplaceholder.typicode.com/users/${userId}`);
    }
}
