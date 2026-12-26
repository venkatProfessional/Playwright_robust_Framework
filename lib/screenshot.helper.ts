import type { Page, TestInfo } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

function sanitizeSegment(value: string): string {
    return value.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'default';
}

export async function captureSuiteScreenshot(
    page: Page,
    suiteName: string,
    stepName: string,
    rootDir = process.cwd()
): Promise<string> {
    const dir = path.join(rootDir, 'screenshots', 'captured', sanitizeSegment(suiteName));
    fs.mkdirSync(dir, { recursive: true });
    const filePath = path.join(dir, `${sanitizeSegment(stepName)}-${Date.now()}.png`);
    await page.screenshot({ path: filePath, fullPage: true });
    return filePath;
}

export async function captureFailureScreenshot(
    page: Page,
    testInfo: TestInfo,
    rootDir = process.cwd()
): Promise<string | null> {
    if (testInfo.status === testInfo.expectedStatus) {
        return null;
    }
    const dir = path.join(rootDir, 'screenshots', 'failures');
    fs.mkdirSync(dir, { recursive: true });
    const fileName = `${sanitizeSegment(testInfo.title)}-retry${testInfo.retry}-${Date.now()}.png`;
    const filePath = path.join(dir, fileName);
    await page.screenshot({ path: filePath, fullPage: true });
    return filePath;
}
