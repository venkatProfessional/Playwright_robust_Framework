# Global Authentication Setup

This framework utilizes Playwright's **Global Setup** (Project Dependencies) pattern to significantly reduce UI test execution times.

## How it Works

When you have hundreds of UI tests, automating the login page (typing username, typing password, clicking submit, waiting for the dashboard) for every single test adds immense overhead (often 30+ minutes on large suites). 

Instead, this framework implements a bypass mechanism:

1. **The Setup Project (`tests/auth.setup.ts`)**: 
   When `npx playwright test` is executed, Playwright first runs a special configuration project named `setup`. This project exclusively executes the `auth.setup.ts` file. 
   
2. **State Extraction**:
   This script performs the standard OrangeHRM login exactly *once*. Instead of closing the browser normally, it executes:
   ```typescript
   await page.context().storageState({ path: 'playwright/.auth/user.json' });
   ```
   This command extracts all Authentication Cookies, LocalStorage items, and SessionTokens obtained from the login, and writes them into a static `user.json` file.

3. **Injection (`playwright.config.ts`)**:
   Under the `chromium` project definitions in the config, we append a `storageState` property:
   ```typescript
   storageState: 'playwright/.auth/user.json',
   dependencies: ['setup']
   ```
   Because `chromium` statically depends on `setup`, Playwright guarantees the cookies are extracted first. Then, for every subsequent test in your framework, Playwright natively boots up the browser and immediately injects `user.json` directly into the engine state.

**Result**: Every UI test you build will instantly open to the Dashboard, entirely skipping the login GUI!

## Security 

The `playwright/.auth` folder contains live session tokens which pose a major security vulnerability if exposed.
To prevent token leakage, the root `.gitignore` file has been structurally updated to permanently ignore the entire `.auth/` directory.

## Bypassing Global Setup
If you need to test the actual Login UI negative scenarios (e.g., verifying "Invalid Credentials" banners), those specific tests must *not* inherit the global setup state.

In tests where you want to test the raw, logged-out login flow (like `tests/login.flow.spec.ts`), simply declare `test.use({ storageState: { cookies: [], origins: [] } })` at the top of the `describe` block to clear the state specifically for that file!
