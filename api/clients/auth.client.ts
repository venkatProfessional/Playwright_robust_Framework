import { APIRequestContext, APIResponse } from '@playwright/test';
import { RequestWrapper } from '../../lib/api/request.wrapper';
import Env from '../../lib/config/env';

export class AuthClient {
    private request: RequestWrapper;

    constructor(request: APIRequestContext) {
        this.request = new RequestWrapper(request);
    }

    async login(username = Env.USERNAME, password = Env.PASSWORD): Promise<string> {
        // Example login implementation - adapting to ReqRes for demo purposes as it has a clean API
        // For OrangeHRM, it might be form data or cookie based.
        // Using ReqRes login for stability in this demo.
        const response = await this.request.post('https://reqres.in/api/login', {
            email: "eve.holt@reqres.in", // Use dummy data for reqres
            password: "cityslicka"
        });
        
        if (response.ok()) {
            const body = await response.json();
            return body.token;
        }
        throw new Error('Login failed');
    }
    
    // Placeholder for actual OrangeHRM login if API is available
    async loginHRM(): Promise<void> {
       // Implementation depends on specific HRM API endpoints
    }
}
