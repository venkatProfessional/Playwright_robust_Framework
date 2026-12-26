module.exports = {
    root: true,
    parser: '@typescript-eslint/parser',
    parserOptions: {
        ecmaVersion: 2020,
        sourceType: 'module',
    },
    plugins: ['@typescript-eslint', 'playwright'],
    extends: [
        'eslint:recommended',
        'plugin:@typescript-eslint/recommended',
        'plugin:playwright/recommended',
    ],
    env: {
        node: true,
        es2020: true,
    },
    rules: {
        'playwright/no-wait-for-timeout': 'error',
        'playwright/prefer-web-first-assertions': 'error',
        '@typescript-eslint/no-explicit-any': 'error',
    },
    ignorePatterns: ['dist/', 'node_modules/', 'playwright-report/', 'allure-results/', 'test-results/'],
};
