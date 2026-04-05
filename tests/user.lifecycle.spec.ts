import { test, expect } from '../fixtures/test.context';

test.describe('User Lifecycle API Tests', () => {

    test('should create a new user', async ({ userClient }) => {
        const response = await userClient.createUser('John Doe', 'QA Automation Engineer');
        expect(response.status()).toBe(201);
        
        const body = await response.json();
        expect(body.name).toBe('John Doe');
        // JSONPlaceholder creates id 11 usually
        expect(body.id).toBeDefined();
    });

    test('should get a single user', async ({ userClient }) => {
        const response = await userClient.getUser('1'); // User 1 exists
        expect(response.status()).toBe(200);
        
        const body = await response.json();
        expect(body.id).toBe(1);
        expect(body.email).toBeDefined();
    });

});
