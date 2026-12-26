import { defineConfig } from '@playwright/test';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables based on an environment variable, e.g., ENV=qa
dotenv.config({ path: path.resolve(__dirname, `.env.${process.env.ENV || 'dev'}`) });

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['list'],
    ['allure-playwright'],
    ['json', { outputFile: 'test-results/results.json' }]
  ],
  use: {
    headless: false,
    actionTimeout: 0,
    trace: 'on-first-retry',
    screenshot: 'on',
    video: 'retain-on-failure',
    baseURL: process.env.BASE_URL || 'https://www.saucedemo.com/',
    extraHTTPHeaders: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    },
  },
  projects: [
    // Setup project for Global Authentication
    { 
      name: 'setup', 
      testMatch: /.*auth\.setup\.ts/ 
    },
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 720 },
        // Use the auth state from the setup project to bypass UI login
        storageState: 'playwright/.auth/user.json',
      },
      // Ensure the setup runs before our main tests execute
      dependencies: ['setup'],
    },
  ],
});
