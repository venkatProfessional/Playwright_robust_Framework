import * as fs from 'fs';
import * as path from 'path';
import { redactSecrets } from '../logger';

export type FailureCategory =
    | 'Application Defect'
    | 'Test Code / Locator Drift'
    | 'Environment / Infrastructure'
    | 'Test Data';

export interface AnalyzedFailure {
    testTitle: string;
    file: string;
    category: FailureCategory;
    errorMessage: string;
    recommendation: string;
}

interface PlaywrightResultEntry {
    status?: string;
    error?: { message?: string; stack?: string };
    errors?: Array<{ message?: string; stack?: string }>;
}

interface PlaywrightTestNode {
    results?: PlaywrightResultEntry[];
}

interface PlaywrightSpecNode {
    title?: string;
    file?: string;
    tests?: PlaywrightTestNode[];
}

interface PlaywrightSuiteNode {
    title?: string;
    file?: string;
    specs?: PlaywrightSpecNode[];
    suites?: PlaywrightSuiteNode[];
}

interface PlaywrightJsonReport {
    suites?: PlaywrightSuiteNode[];
}

export function classifyFailure(message: string): {
    category: FailureCategory;
    recommendation: string;
} {
    const lower = message.toLowerCase();

    if (
        lower.includes('econnrefused') ||
        lower.includes('enotfound') ||
        lower.includes('err_name_not_resolved') ||
        lower.includes('auth.setup') ||
        lower.includes('browser has been closed')
    ) {
        return {
            category: 'Environment / Infrastructure',
            recommendation: 'Verify target URL, network connectivity, .env.dev/.env.qa, and global auth setup.',
        };
    }

    if (
        lower.includes('enoent') ||
        lower.includes('uilopindata') ||
        lower.includes('uilogindata.xlsx') ||
        lower.includes('test data') ||
        lower.includes('invalid credentials')
    ) {
        return {
            category: 'Test Data',
            recommendation: 'Check data/*.json, data/*.xlsx, or data/factories/ payloads for missing or stale records.',
        };
    }

    if (
        lower.includes('strict mode violation') ||
        lower.includes('waiting for locator') ||
        lower.includes('waiting for selector') ||
        (lower.includes('timeout') && (lower.includes('locator') || lower.includes('click') || lower.includes('fill')))
    ) {
        return {
            category: 'Test Code / Locator Drift',
            recommendation: 'Run `npm run ai:heal` to inspect resilient semantic locators in ui/pages/ without weakening assertions.',
        };
    }

    return {
        category: 'Application Defect',
        recommendation: 'Inspect screenshot/trace in test-results/ and report defect; do NOT weaken test assertions.',
    };
}

function traverseSuites(
    suites: PlaywrightSuiteNode[],
    collected: AnalyzedFailure[],
    parentTitle = ''
): void {
    for (const suite of suites) {
        const suiteTitle = [parentTitle, suite.title].filter(Boolean).join(' > ');

        for (const spec of suite.specs || []) {
            for (const testItem of spec.tests || []) {
                for (const result of testItem.results || []) {
                    if (result.status === 'failed' || result.status === 'timedOut') {
                        const rawError =
                            result.error?.message ||
                            result.errors?.[0]?.message ||
                            'Unknown test failure';
                        const cleanError = redactSecrets(rawError.split('\n').slice(0, 6).join(' '));
                        const { category, recommendation } = classifyFailure(cleanError);

                        collected.push({
                            testTitle: [suiteTitle, spec.title].filter(Boolean).join(' > '),
                            file: spec.file || suite.file || 'unknown',
                            category,
                            errorMessage: cleanError,
                            recommendation,
                        });
                    }
                }
            }
        }

        if (suite.suites && suite.suites.length > 0) {
            traverseSuites(suite.suites, collected, suiteTitle);
        }
    }
}

export function analyzeFailures(rootDir = process.cwd()): {
    reportPath: string;
    failures: AnalyzedFailure[];
} {
    const jsonPath = path.join(rootDir, 'test-results', 'results.json');
    const reportPath = path.join(rootDir, 'test-results', 'failure-analysis-report.md');
    const failures: AnalyzedFailure[] = [];

    if (fs.existsSync(jsonPath)) {
        const raw = fs.readFileSync(jsonPath, 'utf8');
        const report = JSON.parse(raw) as PlaywrightJsonReport;
        traverseSuites(report.suites || [], failures);
    }

    const lines: string[] = [
        '# Failure Analysis Report',
        '',
        `Generated: ${new Date().toISOString()}`,
        `Source: ${fs.existsSync(jsonPath) ? 'test-results/results.json' : 'No results.json found (run npx playwright test first)'}`,
        `Total Failures Analyzed: ${failures.length}`,
        '',
    ];

    if (failures.length === 0) {
        lines.push('No failed tests found.');
    } else {
        lines.push('| Test | File | Category | Error | Recommendation |');
        lines.push('|---|---|---|---|---|');
        for (const f of failures) {
            const esc = (s: string) => s.replace(/\|/g, '/').replace(/\r?\n/g, ' ');
            lines.push(
                `| ${esc(f.testTitle)} | ${esc(f.file)} | ${f.category} | ${esc(f.errorMessage)} | ${esc(f.recommendation)} |`
            );
        }
    }

    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, `${lines.join('\n')}\n`, 'utf8');

    return { reportPath, failures };
}
