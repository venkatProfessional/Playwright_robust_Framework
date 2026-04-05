import { test } from '@playwright/test';

test('force fail', async () => {
    console.log('SANITY TEST RUNNING');
    throw new Error('INTENTIONAL FAILURE');
});
