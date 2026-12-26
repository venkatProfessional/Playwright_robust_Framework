import { test } from '../fixtures/test.context';
import Env from '../lib/config/env';
import { Assert } from '../lib/utils/assertions';
import { ExcelParser } from '../lib/utils/excel.parser';
import * as path from 'path';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('SauceDemo Login Flow - Data Driven', () => {

    test.describe('Execution Without Excel (JSON Only)', () => {
        const loginCases = require('../data/uiLoginData.json');

        for (const record of loginCases) {
            test(`${record.testName}`, async ({ loginPage, dashboardPage }) => {
                await loginPage.navigate(Env.BASE_URL as string);
                await loginPage.login(record.username, record.password);
                
                if (record.isValid) {
                    Assert.assertTrue(await dashboardPage.isLoggedIn(), "Verify Valid Dashboard Load");
                    Assert.assertContains(await dashboardPage.getWelcomeText(), record.expectedMessage, "Verify Valid Dashboard Header Match");
                } else {
                    Assert.assertFalse(await dashboardPage.isLoggedIn(), "Verify Invalid Dashboard Load Blocked");
                    const errMsg = await loginPage.getErrorMessage();
                    Assert.assertEquals(errMsg, record.expectedMessage, "Verify Expected Alert Message populated");
                }
            });
        }
    });

    test.describe('Execution With Excel (.xlsx Format)', () => {
        // Read our newly created or integrated UI Excel test configurations
        const excelPath = path.resolve(__dirname, '../data/uiLoginData.xlsx');
        
        let excelLoginCases: any[] = [];
        try {
            excelLoginCases = ExcelParser.convertExcelToJson(excelPath);
        } catch (error) {
            console.log("Excel file not found yet! Ensure you populate uiLoginData.xlsx.");
        }

        for (const record of excelLoginCases) {
            test(`${record.testName}`, async ({ loginPage, dashboardPage }) => {
                await loginPage.navigate(Env.BASE_URL as string);
                await loginPage.login(record.username, record.password);
                
                if (record.isValid) {
                    Assert.assertTrue(await dashboardPage.isLoggedIn(), "Verify Valid Dashboard Load");
                    Assert.assertContains(await dashboardPage.getWelcomeText(), record.expectedMessage, "Verify Valid Dashboard Header Match");
                } else {
                    Assert.assertFalse(await dashboardPage.isLoggedIn(), "Verify Invalid Dashboard Load Blocked");
                    const errMsg = await loginPage.getErrorMessage();
                    Assert.assertEquals(errMsg, record.expectedMessage, "Verify Expected Alert Message populated");
                }
            });
        }
    });

});
