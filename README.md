# Playwright SDET Framework

A robust, scalable test automation framework using Playwright and TypeScript, designed for both UI and API testing.

## Features
- **Clean Architecture**: Separation of concerns with Page Object Model (POM) and API Clients.
- **Hybrid Testing**: Supports both UI (SauceDemo) and API (JSONPlaceholder) tests.
- **Robustness**: Build-in retries, structured logging (Pino), and environment configuration.
- **Reporting**: Configured for Allure and HTML reports.
- **Typing**: Full TypeScript support.

## Project Structure
```
├── api/
│   ├── clients/       # API Clients (e.g., Auth, User)
│   └── validators/    # specific response validators
├── ui/
│   ├── pages/         # Page Objects
├── lib/
│   ├── api/           # API Wrappers and Helpers
│   ├── config/        # Environment Configuration
│   └── logger/        # Logger Implementation
├── fixtures/          # Test Fixtures / Dependency Injection
├── tests/             # Test Specs
└── playwright.config.ts
```

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Install Browsers**
   ```bash
   npx playwright install chromium
   ```

3. **Configure Environment**
   - `.env.dev` is provided with default credentials.

## Running Tests

- **Run All Tests**
  ```bash
  npx playwright test
  ```

- **Run Specific Test**
  ```bash
  npx playwright test tests/login.flow.spec.ts
  ```

- **View Report**
  ```bash
  npx playwright show-report
  ```

## Allure Reporting
To generate Allure reports:
```bash
npx playwright test --reporter=line,allure-playwright
npx allure serve allure-results
```

## Documentation
Detailed guides are located in the `documenations/` folder:
- [Framework Guide](documenations/FRAMEWORK_GUIDE.md)
- [Global Auth Setup](documenations/GLOBAL_AUTH_SETUP.md)
- [Running UI Automation](documenations/RUNNING_UI_AUTOMATION.md)
- [Running API Automation](documenations/RUNNING_API_AUTOMATION.md)
- [Running DB Validations](documenations/RUNNING_DB_VALIDATIONS.md)
- [AI Integration Guide](documenations/AI_INTEGRATION_GUIDE.md)
- [AI & OpenCode Workflow Guide](documenations/AI_OPENCODE_WORKFLOW_GUIDE.md)
- [/plan-story Flow & Complete File Map](documenations/PLAN_STORY_AND_FILE_MAP.md)
- [Step-by-Step Guide (Tanglish)](documenations/TANGLISH_STEP_BY_STEP_GUIDE.md)
