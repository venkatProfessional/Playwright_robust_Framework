import { test } from '../fixtures/test.context';
import { Assert } from '../lib/utils/assertions';

test.describe('User Lifecycle API Tests', () => {

    test('should create a new user', async ({ userClient }) => {
        const response = await userClient.createUser('John Doe', 'QA Automation Engineer');
        Assert.assertEquals(response.status(), 201, "Verify User Creation Status 201");
        
        const body = await response.json();
        Assert.assertEquals(body.name, 'John Doe', "Verify Created User Name");
        // JSONPlaceholder creates id 11 usually
        Assert.assertDefined(body.id, "Verify Target Target ID Generated");
    });

    test('should get a single user', async ({ userClient }) => {
        const response = await userClient.getUser('1'); // User 1 exists
        Assert.assertEquals(response.status(), 200, "Verify Single User Extracted Status 200");
        
        const body = await response.json();
        Assert.assertEquals(body.id, 1, "Verify Extracted Profile ID");
        Assert.assertDefined(body.email, "Verify Extracted Email Configuration");
    });

});
