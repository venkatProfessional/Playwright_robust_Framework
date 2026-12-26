import * as fs from 'fs';
import * as path from 'path';
import * as xlsx from 'xlsx';
import { ExcelParser } from '../utils/excel.parser';

export interface ExcelTestCaseRow {
    'Test Case ID': string;
    Module: string;
    Page: string;
    Scenario: string;
    'Test Case Title': string;
    'Test Type': string;
    Preconditions: string;
    'Test Data': string;
    'Test Steps': string;
    'Expected Result': string;
    'Actual Result': string;
    Priority: string;
    Status: string;
    'Automation Status': string;
    'Automation File': string;
    Remarks: string;
}

export const WORKBOOK_REL_PATH = path.join('data', 'TestCases.xlsx');

function slugPrefix(scenario: string): string {
    const upper = scenario.toUpperCase();
    if (upper.includes('LOGIN') || upper.includes('AUTH')) return 'LOGIN';
    if (upper.includes('CART') || upper.includes('CHECKOUT')) return 'CART';
    if (upper.includes('EMPLOYEE') || upper.includes('EMP')) return 'EMP';
    if (upper.includes('PRODUCT') || upper.includes('INVENTORY')) return 'PROD';
    return (
        upper
            .replace(/[^A-Z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 8) || 'SCEN'
    );
}

function inferModuleAndPage(scenario: string): { module: string; page: string } {
    const lower = scenario.toLowerCase();
    if (lower.includes('login') || lower.includes('auth')) {
        return { module: 'Authentication', page: 'LoginPage' };
    }
    if (lower.includes('cart') || lower.includes('checkout')) {
        return { module: 'Checkout', page: 'CartPage / CheckoutPage' };
    }
    if (lower.includes('inventory') || lower.includes('sort') || lower.includes('product')) {
        return { module: 'Inventory', page: 'InventoryPage' };
    }
    if (lower.includes('employee') || lower.includes('user')) {
        return { module: 'UserManagement', page: 'EmployeePage' };
    }
    return { module: 'Core', page: 'ApplicationPage' };
}

function inferTestType(scenario: string): string {
    const lower = scenario.toLowerCase();
    if (
        lower.includes('invalid') ||
        lower.includes('error') ||
        lower.includes('empty') ||
        lower.includes('locked') ||
        lower.includes('reject')
    ) {
        return 'Negative';
    }
    if (lower.includes('boundary') || lower.includes('limit') || lower.includes('max')) {
        return 'Boundary';
    }
    return 'Positive';
}

function normalizeRow(raw: Partial<ExcelTestCaseRow>): ExcelTestCaseRow {
    return {
        'Test Case ID': String(raw['Test Case ID'] || '').trim(),
        Module: String(raw.Module || 'General'),
        Page: String(raw.Page || 'ApplicationPage'),
        Scenario: String(raw.Scenario || ''),
        'Test Case Title': String(raw['Test Case Title'] || ''),
        'Test Type': String(raw['Test Type'] || 'Positive'),
        Preconditions: String(raw.Preconditions || ''),
        'Test Data': String(raw['Test Data'] || ''),
        'Test Steps': String(raw['Test Steps'] || ''),
        'Expected Result': String(raw['Expected Result'] || ''),
        'Actual Result': String(raw['Actual Result'] || ''),
        Priority: String(raw.Priority || 'High'),
        Status: String(raw.Status || 'Not Run'),
        'Automation Status': String(raw['Automation Status'] || 'Pending'),
        'Automation File': String(raw['Automation File'] || ''),
        Remarks: String(raw.Remarks || ''),
    };
}

export function readWorkbookTestCases(rootDir = process.cwd()): {
    filePath: string;
    rows: ExcelTestCaseRow[];
} {
    const filePath = path.join(rootDir, WORKBOOK_REL_PATH);
    if (!fs.existsSync(filePath)) {
        return { filePath, rows: [] };
    }
    const rawRows = ExcelParser.convertExcelToJson(filePath) as Array<Partial<ExcelTestCaseRow>>;
    return {
        filePath,
        rows: rawRows.map(normalizeRow).filter((r) => r['Test Case ID'].length > 0),
    };
}

function writeWorkbook(filePath: string, rows: ExcelTestCaseRow[]): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const worksheet = xlsx.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
        { wch: 18 },
        { wch: 16 },
        { wch: 22 },
        { wch: 34 },
        { wch: 40 },
        { wch: 12 },
        { wch: 28 },
        { wch: 24 },
        { wch: 40 },
        { wch: 36 },
        { wch: 30 },
        { wch: 10 },
        { wch: 12 },
        { wch: 18 },
        { wch: 28 },
        { wch: 22 },
    ];
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'TestCases');
    xlsx.writeFile(workbook, filePath);
}

/**
 * Builds exactly ONE structured test case matching the provided scenario.
 */
export function buildSingleTestCase(
    scenario: string,
    existingRows: ExcelTestCaseRow[]
): ExcelTestCaseRow {
    const matchingScenario = existingRows.find(
        (r) => r.Scenario.trim().toLowerCase() === scenario.trim().toLowerCase()
    );
    if (matchingScenario) {
        return matchingScenario;
    }

    const prefix = slugPrefix(scenario);
    const { module, page } = inferModuleAndPage(scenario);
    const testType = inferTestType(scenario);

    const existingNums = existingRows
        .map((r) => r['Test Case ID'])
        .filter((id) => id.startsWith(`TC_${prefix}_`))
        .map((id) => Number(id.split('_').pop()))
        .filter((n) => Number.isFinite(n));

    const nextNum = (existingNums.length > 0 ? Math.max(...existingNums) : 0) + 1;
    const suffix = String(nextNum).padStart(3, '0');

    return {
        'Test Case ID': `TC_${prefix}_${suffix}`,
        Module: module,
        Page: page,
        Scenario: scenario,
        'Test Case Title': scenario,
        'Test Type': testType,
        Preconditions: 'Target application is accessible and test environment (.env.dev) is configured',
        'Test Data': 'Inputs aligned with the requested scenario',
        'Test Steps': `1. Navigate to ${page}\n2. Execute: ${scenario}\n3. Verify expected behavior`,
        'Expected Result': `Scenario "${scenario}" completes with expected UI/API outcome`,
        'Actual Result': '',
        Priority: 'High',
        Status: 'Not Run',
        'Automation Status': 'Pending',
        'Automation File': '',
        Remarks: 'AI-generated single scenario',
    };
}

/**
 * Adds or updates exactly ONE row in data/TestCases.xlsx without overwriting other/manual rows.
 */
export function upsertSingleTestCaseRow(
    row: ExcelTestCaseRow,
    rootDir = process.cwd()
): { filePath: string; row: ExcelTestCaseRow } {
    const { filePath, rows } = readWorkbookTestCases(rootDir);
    const idx = rows.findIndex((r) => r['Test Case ID'] === row['Test Case ID']);
    const nextRows = [...rows];
    if (idx >= 0) {
        nextRows[idx] = row;
    } else {
        nextRows.push(row);
    }
    writeWorkbook(filePath, nextRows);
    return { filePath, row };
}

export function findTestCaseById(
    testCaseId: string,
    rootDir = process.cwd()
): { filePath: string; row: ExcelTestCaseRow } {
    const { filePath, rows } = readWorkbookTestCases(rootDir);
    const match = rows.find(
        (r) => r['Test Case ID'].toLowerCase() === testCaseId.trim().toLowerCase()
    );
    if (!match) {
        throw new Error(`Test Case ID "${testCaseId}" not found in ${filePath}`);
    }
    return { filePath, row: match };
}

export function updateExecutionResultForId(
    testCaseId: string,
    update: {
        actualResult: string;
        status: 'Pass' | 'Fail' | 'Blocked' | 'Not Run';
        automationStatus: 'Pending' | 'Automated';
        automationFile?: string;
        remarks?: string;
    },
    rootDir = process.cwd()
): string {
    const { filePath, rows } = readWorkbookTestCases(rootDir);
    const nextRows = rows.map((row) => {
        if (row['Test Case ID'].toLowerCase() !== testCaseId.trim().toLowerCase()) {
            return row;
        }
        return {
            ...row,
            'Actual Result': update.actualResult,
            Status: update.status,
            'Automation Status': update.automationStatus,
            'Automation File': update.automationFile ?? row['Automation File'],
            Remarks: update.remarks ?? row.Remarks,
        };
    });
    writeWorkbook(filePath, nextRows);
    return filePath;
}
