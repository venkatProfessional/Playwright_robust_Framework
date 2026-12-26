import * as fs from 'fs';
import * as path from 'path';
import { runAgent } from './agent-runner';
import { runEvalGate, EvalGateResult } from './eval-gate';
import { writeRunLog } from './run-logger';
import { recordTaskOnBoard } from './task-board';
import {
    buildSingleTestCase,
    ExcelTestCaseRow,
    findTestCaseById,
    readWorkbookTestCases,
    updateExecutionResultForId,
    upsertSingleTestCaseRow,
} from './testcase-excel';

export interface SingleWorkflowResult {
    runId: string;
    mode: 'scenario' | 'manual-testcase' | 'existing-edit' | 'existing-new-scenario';
    testCase: ExcelTestCaseRow;
    excelPath: string;
    evalGate: EvalGateResult;
    runLogPath: string;
    generatedGuidance: string;
}

/**
 * Workflow A: /scenario <exact scenario>
 * Produces exactly ONE test case in data/TestCases.xlsx and runs Agents 2-6 + EvalGate sequentially.
 */
export async function runSingleScenarioWorkflow(
    scenario: string,
    rootDir = process.cwd()
): Promise<SingleWorkflowResult> {
    const runId = `scen-${Date.now()}`;
    recordTaskOnBoard(
        { id: runId, role: 'orchestrator', title: `/scenario ${scenario}`, status: 'in_progress', updatedAt: new Date().toISOString() },
        rootDir
    );

    const existing = readWorkbookTestCases(rootDir);
    const singleCase = buildSingleTestCase(scenario, existing.rows);

    await runAgent({
        role: 'framework-analyzer',
        task: `Analyze existing framework for single scenario: "${scenario}"`,
        rootDir,
    });
    await runAgent({
        role: 'test-case-generator',
        task: `Structure exactly ONE test case (${singleCase['Test Case ID']}) for: "${scenario}"`,
        rootDir,
    });
    await runAgent({
        role: 'locator-analyzer',
        task: `Identify reliable locators for ${singleCase['Test Case ID']} on ${singleCase.Page}`,
        skills: ['pages'],
        rootDir,
    });
    const genRes = await runAgent({
        role: 'test-generator',
        task: `Generate ONE Playwright test for ${singleCase['Test Case ID']}: "${scenario}"`,
        skills: ['pages', 'fixtures', 'assertions', 'atomic-tests'],
        promptTemplate: 'new-test-from-story',
        rootDir,
    });
    await runAgent({
        role: 'code-reviewer',
        task: `Review automation for ${singleCase['Test Case ID']}:\n${genRes.response.content}`,
        skills: ['assertions', 'pages'],
        rootDir,
    });

    const { filePath } = upsertSingleTestCaseRow(singleCase, rootDir);
    const evalGate = runEvalGate({ rootDir });

    const runLogPath = writeRunLog(
        {
            runId,
            role: 'orchestrator',
            task: `/scenario ${scenario}`,
            provider: genRes.response.provider,
            model: genRes.response.model,
            offlineFallback: genRes.response.offlineFallback,
            loadedFiles: genRes.context.loadedFiles,
            assumptions: [`1-to-1 Test Case ID: ${singleCase['Test Case ID']}`],
            failures: evalGate.checks.filter((c) => !c.passed).map((c) => `${c.name}: ${c.details}`),
            evalGatePassed: evalGate.passed,
            timestamp: new Date().toISOString(),
        },
        rootDir
    );

    recordTaskOnBoard(
        {
            id: runId,
            role: 'orchestrator',
            title: `/scenario ${singleCase['Test Case ID']} - ${scenario}`,
            status: evalGate.passed ? 'done' : 'blocked',
            updatedAt: new Date().toISOString(),
        },
        rootDir
    );

    return {
        runId,
        mode: 'scenario',
        testCase: singleCase,
        excelPath: filePath,
        evalGate,
        runLogPath,
        generatedGuidance: genRes.response.content,
    };
}

/**
 * Workflow B: /tescasecodegenerator <TestCaseID>
 * Reads ONLY the specified manual row from data/TestCases.xlsx, tags "Manual Run",
 * runs Framework/Locator/Generator/Reviewer + EvalGate, and updates that single row.
 */
export async function runManualTestCaseWorkflow(
    testCaseId: string,
    rootDir = process.cwd()
): Promise<SingleWorkflowResult> {
    const runId = `manual-${Date.now()}`;
    const { row } = findTestCaseById(testCaseId, rootDir);

    recordTaskOnBoard(
        { id: runId, role: 'test-generator', title: `/tescasecodegenerator ${row['Test Case ID']}`, status: 'in_progress', updatedAt: new Date().toISOString() },
        rootDir
    );

    const caseSummary = `${row['Test Case ID']} | ${row.Module} | ${row.Page} | ${row['Test Case Title']}\nSteps: ${row['Test Steps']}\nExpected: ${row['Expected Result']}`;

    await runAgent({ role: 'framework-analyzer', task: `Analyze framework for manual case:\n${caseSummary}`, rootDir });
    await runAgent({ role: 'locator-analyzer', task: `Map locators for manual case:\n${caseSummary}`, skills: ['pages'], rootDir });
    const genRes = await runAgent({
        role: 'test-generator',
        task: `Generate ONE Playwright test for manual Excel case:\n${caseSummary}`,
        skills: ['pages', 'fixtures', 'assertions', 'atomic-tests'],
        promptTemplate: 'new-test-from-story',
        rootDir,
    });
    await runAgent({
        role: 'code-reviewer',
        task: `Review code for manual case ${row['Test Case ID']}:\n${genRes.response.content}`,
        skills: ['assertions', 'pages'],
        rootDir,
    });

    const evalGate = runEvalGate({ rootDir });
    const remarks = row.Remarks && row.Remarks.includes('Manual Run')
        ? row.Remarks
        : [row.Remarks, 'Manual Run'].filter(Boolean).join(' | ');

    const excelPath = updateExecutionResultForId(
        row['Test Case ID'],
        {
            actualResult: row['Actual Result'] || 'Pending Playwright execution',
            status: (row.Status as 'Pass' | 'Fail' | 'Blocked' | 'Not Run') || 'Not Run',
            automationStatus: row['Automation Status'] === 'Automated' ? 'Automated' : 'Pending',
            remarks,
        },
        rootDir
    );

    const updated = findTestCaseById(row['Test Case ID'], rootDir).row;

    const runLogPath = writeRunLog(
        {
            runId,
            role: 'test-generator',
            task: `/tescasecodegenerator ${row['Test Case ID']}`,
            provider: genRes.response.provider,
            model: genRes.response.model,
            offlineFallback: genRes.response.offlineFallback,
            loadedFiles: genRes.context.loadedFiles,
            assumptions: [`Manual Run for ${row['Test Case ID']}`],
            failures: evalGate.checks.filter((c) => !c.passed).map((c) => `${c.name}: ${c.details}`),
            evalGatePassed: evalGate.passed,
            timestamp: new Date().toISOString(),
        },
        rootDir
    );

    recordTaskOnBoard(
        {
            id: runId,
            role: 'test-generator',
            title: `/tescasecodegenerator ${row['Test Case ID']} (Manual Run)`,
            status: evalGate.passed ? 'done' : 'blocked',
            updatedAt: new Date().toISOString(),
        },
        rootDir
    );

    return {
        runId,
        mode: 'manual-testcase',
        testCase: updated,
        excelPath,
        evalGate,
        runLogPath,
        generatedGuidance: genRes.response.content,
    };
}

/**
 * Workflow C: /existing <TestCaseID> <instructions>
 * Modifies an existing test case in place without creating a new test case or new spec file.
 */
export async function runExistingTestCaseEditWorkflow(
    testCaseId: string,
    instructions = 'Update existing test case per user instructions',
    rootDir = process.cwd()
): Promise<SingleWorkflowResult> {
    const runId = `existing-${Date.now()}`;
    const { row } = findTestCaseById(testCaseId, rootDir);

    recordTaskOnBoard(
        { id: runId, role: 'test-generator', title: `/existing ${row['Test Case ID']}`, status: 'in_progress', updatedAt: new Date().toISOString() },
        rootDir
    );

    const targetSpec = row['Automation File'] || 'tests/<existing>.spec.ts';
    const contextSummary = `${row['Test Case ID']} | File: ${targetSpec} | Title: ${row['Test Case Title']}\nRequested change: ${instructions}`;

    await runAgent({ role: 'framework-analyzer', task: `Inspect ${targetSpec} for in-place edit:\n${contextSummary}`, rootDir });
    await runAgent({ role: 'locator-analyzer', task: `Verify locators in ${targetSpec} for ${row['Test Case ID']}`, skills: ['pages'], rootDir });
    const genRes = await runAgent({
        role: 'test-generator',
        task: `Modify ONLY the existing test for ${row['Test Case ID']} inside ${targetSpec} (do NOT create a new test case or new file):\n${contextSummary}`,
        skills: ['pages', 'fixtures', 'assertions', 'atomic-tests'],
        rootDir,
    });
    await runAgent({
        role: 'code-reviewer',
        task: `Review in-place edit for ${row['Test Case ID']} in ${targetSpec}:\n${genRes.response.content}`,
        skills: ['assertions', 'pages'],
        rootDir,
    });

    const evalGate = runEvalGate({ rootDir });
    const remarks = [row.Remarks, `Updated in-place (${new Date().toISOString().slice(0, 10)})`]
        .filter(Boolean)
        .join(' | ');

    const excelPath = updateExecutionResultForId(
        row['Test Case ID'],
        {
            actualResult: row['Actual Result'] || 'Updated in-place; ready for re-run',
            status: (row.Status as 'Pass' | 'Fail' | 'Blocked' | 'Not Run') || 'Not Run',
            automationStatus: (row['Automation Status'] as 'Pending' | 'Automated') || 'Pending',
            remarks,
        },
        rootDir
    );

    const updated = findTestCaseById(row['Test Case ID'], rootDir).row;
    const runLogPath = writeRunLog(
        {
            runId,
            role: 'test-generator',
            task: `/existing ${row['Test Case ID']}: ${instructions}`,
            provider: genRes.response.provider,
            model: genRes.response.model,
            offlineFallback: genRes.response.offlineFallback,
            loadedFiles: genRes.context.loadedFiles,
            assumptions: [`In-place edit of ${row['Test Case ID']} in ${targetSpec}`],
            failures: evalGate.checks.filter((c) => !c.passed).map((c) => `${c.name}: ${c.details}`),
            evalGatePassed: evalGate.passed,
            timestamp: new Date().toISOString(),
        },
        rootDir
    );

    recordTaskOnBoard(
        {
            id: runId,
            role: 'test-generator',
            title: `/existing ${row['Test Case ID']} (in-place edit)`,
            status: evalGate.passed ? 'done' : 'blocked',
            updatedAt: new Date().toISOString(),
        },
        rootDir
    );

    return {
        runId,
        mode: 'existing-edit',
        testCase: updated,
        excelPath,
        evalGate,
        runLogPath,
        generatedGuidance: genRes.response.content,
    };
}

/**
 * Workflow D: /existingModuleCaseWithNewScenario <specFileOrTestCaseID> <newScenario>
 * Creates 1 new test case row in data/TestCases.xlsx targeting the SAME existing Automation File.
 */
export async function runExistingFileNewScenarioWorkflow(
    targetOrTestCaseId: string,
    newScenario: string,
    rootDir = process.cwd()
): Promise<SingleWorkflowResult> {
    const runId = `extnew-${Date.now()}`;
    const isFilePath =
        targetOrTestCaseId.endsWith('.ts') ||
        targetOrTestCaseId.includes('/') ||
        targetOrTestCaseId.includes('\\');

    const existing = readWorkbookTestCases(rootDir);
    let targetSpec: string;
    let baseModule: string | undefined;
    let basePage: string | undefined;
    let sourceLabel: string;

    if (isFilePath) {
        const normalizedRel = targetOrTestCaseId.replace(/\\/g, '/');
        const absPath = path.isAbsolute(targetOrTestCaseId)
            ? targetOrTestCaseId
            : path.join(rootDir, normalizedRel);
        if (!fs.existsSync(absPath)) {
            throw new Error(`Existing test module file not found: ${normalizedRel}`);
        }
        targetSpec = path.relative(rootDir, absPath).replace(/\\/g, '/');
        const matchingRow = existing.rows.find(
            (r) => r['Automation File'].replace(/\\/g, '/') === targetSpec
        );
        baseModule = matchingRow?.Module;
        basePage = matchingRow?.Page;
        sourceLabel = targetSpec;
    } else {
        const { row: baseRow } = findTestCaseById(targetOrTestCaseId, rootDir);
        targetSpec = baseRow['Automation File'] || 'tests/<existing>.spec.ts';
        baseModule = baseRow.Module;
        basePage = baseRow.Page;
        sourceLabel = baseRow['Test Case ID'];
    }

    recordTaskOnBoard(
        { id: runId, role: 'test-generator', title: `/existingModuleCaseWithNewScenario ${sourceLabel} -> ${newScenario}`, status: 'in_progress', updatedAt: new Date().toISOString() },
        rootDir
    );

    const newCase = buildSingleTestCase(newScenario, existing.rows);
    if (baseModule) newCase.Module = baseModule;
    if (basePage) newCase.Page = basePage;
    newCase['Automation File'] = targetSpec;
    newCase.Remarks = `Added to existing file ${targetSpec} (from ${sourceLabel})`;

    await runAgent({ role: 'framework-analyzer', task: `Inspect ${targetSpec} to append 1 new test for ${newCase['Test Case ID']}`, rootDir });
    await runAgent({ role: 'locator-analyzer', task: `Map locators for ${newCase['Test Case ID']} on ${newCase.Page}`, skills: ['pages'], rootDir });
    const genRes = await runAgent({
        role: 'test-generator',
        task: `Append ONE new test (${newCase['Test Case ID']}: "${newScenario}") inside the EXISTING file ${targetSpec} (do NOT create a new spec file).`,
        skills: ['pages', 'fixtures', 'assertions', 'atomic-tests'],
        promptTemplate: 'new-test-from-story',
        rootDir,
    });
    await runAgent({
        role: 'code-reviewer',
        task: `Review appended test ${newCase['Test Case ID']} in ${targetSpec}:\n${genRes.response.content}`,
        skills: ['assertions', 'pages'],
        rootDir,
    });

    const { filePath } = upsertSingleTestCaseRow(newCase, rootDir);
    const evalGate = runEvalGate({ rootDir });

    const runLogPath = writeRunLog(
        {
            runId,
            role: 'test-generator',
            task: `/existingModuleCaseWithNewScenario ${sourceLabel} -> ${newScenario}`,
            provider: genRes.response.provider,
            model: genRes.response.model,
            offlineFallback: genRes.response.offlineFallback,
            loadedFiles: genRes.context.loadedFiles,
            assumptions: [`Appended ${newCase['Test Case ID']} into existing file ${targetSpec}`],
            failures: evalGate.checks.filter((c) => !c.passed).map((c) => `${c.name}: ${c.details}`),
            evalGatePassed: evalGate.passed,
            timestamp: new Date().toISOString(),
        },
        rootDir
    );

    recordTaskOnBoard(
        {
            id: runId,
            role: 'test-generator',
            title: `/existingModuleCaseWithNewScenario ${newCase['Test Case ID']} -> ${targetSpec}`,
            status: evalGate.passed ? 'done' : 'blocked',
            updatedAt: new Date().toISOString(),
        },
        rootDir
    );

    return {
        runId,
        mode: 'existing-new-scenario',
        testCase: newCase,
        excelPath: filePath,
        evalGate,
        runLogPath,
        generatedGuidance: genRes.response.content,
    };
}
