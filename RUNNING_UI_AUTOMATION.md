# Running UI Automation in Playwright

This guide explains how to execute UI automated tests in this framework.

## Prerequisites
Before running tests, ensure all dependencies are installed:
```bash
npm install
```

Ensure your browsers are installed for Playwright:
```bash
npx playwright install
```

## Running Tests from the Command Line

### 1. Run All UI Tests
To run all tests (UI and API mixed) in headless mode:
```bash
npx playwright test
```

### 2. Run Specific UI Tests
To run only a specific UI test file (e.g., the Login flow):
```bash
npx playwright test tests/login.flow.spec.ts
```

### 3. Run Tests in UI Mode 
Playwright's interactive UI mode allows you to explore, run, and debug tests visually with full traces!
```bash
npx playwright test --ui
```

### 4. Run Tests in Headed Mode
To visibly watch the browser perform the actions during test execution:
```bash
npx playwright test --headed
```

### 5. Run Tests in a Specific Project / Browser
Your `playwright.config.ts` handles browser configurations. To run explicitly on Chromium:
```bash
npx playwright test --project=chromium
```

## Environment Configuration
The framework automatically injects environment variables using `dotenv`.
By default, tests will use the `.env.dev` file configurations. You can modify the target environment by passing standard environment variables before your run command:

**Windows (PowerShell):**
```powershell
$env:ENV="qa"; npx playwright test
```

**Mac/Linux:**
```bash
ENV=qa npx playwright test
```

## Viewing the Reports
After your tests finish running, Playwright may automatically launch a report if tests fail. To manually view the HTML report from the latest run:
```bash
npx playwright show-report
```

If you are using Allure reports, use the following command to generate and open the allure report:
```bash
npx allure serve allure-results
```
