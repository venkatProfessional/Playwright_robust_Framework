import { expect } from '@playwright/test';
import logger from '../logger/logger';

export class Assert {

    /**
     * Asserts that actual equals expected (softly), and logs the verification intent.
     */
    static assertEquals(actual: any, expected: any, description: string) {
        logger.info(`[ASSERT]: ${description} | Expected: '${expected}', Actual: '${actual}'`);
        expect.soft(actual, description).toBe(expected);
    }

    /**
     * Asserts that the condition is truthy (softly).
     */
    static assertTrue(condition: boolean | any, description: string) {
        logger.info(`[ASSERT]: ${description} | Expecting condition to be true.`);
        expect.soft(condition, description).toBeTruthy();
    }

    /**
     * Asserts that the condition is falsy (softly).
     */
    static assertFalse(condition: boolean | any, description: string) {
        logger.info(`[ASSERT]: ${description} | Expecting condition to be false.`);
        expect.soft(condition, description).toBeFalsy();
    }

    /**
     * Asserts that the actual string/array contains the expected value (softly).
     */
    static assertContains(actual: any, expected: any, description: string) {
        logger.info(`[ASSERT]: ${description} | Expecting '${actual}' to contain '${expected}'`);
        expect.soft(actual, description).toContain(expected);
    }

    /**
     * Asserts that a value is defined (softly).
     */
    static assertDefined(actual: any, description: string) {
        logger.info(`[ASSERT]: ${description} | Expecting property to be defined.`);
        expect.soft(actual, description).toBeDefined();
    }
}
