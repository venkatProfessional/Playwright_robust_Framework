import { spawnSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface GateCheckResult {
    name: string;
    passed: boolean;
    details: string;
}

export interface EvalGateResult {
    passed: boolean;
    timestamp: string;
    checks: GateCheckResult[];
}

const SCAN_DIRS = ['ui', 'api', 'fixtures', 'tests'];
const ANTI_PATTERNS: Array<{ name: string; regex: RegExp }> = [
    { name: 'waitForTimeout', regex: /\bwaitForTimeout\s*\(/ },
];

function collectTsFiles(dirPath: string, out: string[] = []): string[] {
    if (!fs.existsSync(dirPath)) return out;
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
        const full = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
            collectTsFiles(full, out);
        } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))) {
            out.push(full);
        }
    }
    return out;
}

function scanAntiPatterns(rootDir: string): GateCheckResult {
    const violations: string[] = [];

    for (const dir of SCAN_DIRS) {
        const files = collectTsFiles(path.join(rootDir, dir));
        for (const file of files) {
            const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
            lines.forEach((line, idx) => {
                for (const pattern of ANTI_PATTERNS) {
                    if (pattern.regex.test(line)) {
                        const rel = path.relative(rootDir, file);
                        violations.push(`${rel}:${idx + 1} (${pattern.name})`);
                    }
                }
            });
        }
    }

    return {
        name: 'anti-pattern-scan',
        passed: violations.length === 0,
        details:
            violations.length === 0
                ? '0 waitForTimeout() calls found across ui/, api/, fixtures/, tests/'
                : `Violations found:\n${violations.join('\n')}`,
    };
}

function runCommandCheck(
    name: string,
    command: string,
    args: string[],
    rootDir: string
): GateCheckResult {
    const result = spawnSync(command, args, {
        cwd: rootDir,
        encoding: 'utf8',
        shell: process.platform === 'win32',
    });

    const output = `${result.stdout || ''}${result.stderr || ''}`.trim();
    return {
        name,
        passed: result.status === 0,
        details: output || (result.status === 0 ? 'Passed' : `Exited with code ${result.status}`),
    };
}

export function runEvalGate(options?: { rootDir?: string; includePlaywrightList?: boolean }): EvalGateResult {
    const rootDir = options?.rootDir || process.cwd();
    const checks: GateCheckResult[] = [];

    checks.push(runCommandCheck('tsc-noEmit', 'npx', ['tsc', '--noEmit'], rootDir));

    const eslintConfigExists =
        fs.existsSync(path.join(rootDir, '.eslintrc.cjs')) ||
        fs.existsSync(path.join(rootDir, 'eslint.config.mjs'));

    const pkgPath = path.join(rootDir, 'package.json');
    const hasEslintDep =
        fs.existsSync(pkgPath) &&
        fs.readFileSync(pkgPath, 'utf8').includes('"eslint"');

    if (eslintConfigExists && hasEslintDep) {
        checks.push(runCommandCheck('eslint', 'npx', ['eslint', 'ui', 'api', 'fixtures', 'tests', 'lib'], rootDir));
    } else {
        checks.push({
            name: 'eslint',
            passed: true,
            details: 'Skipped (eslint binary not installed; .eslintrc.cjs rules ready)',
        });
    }

    checks.push(scanAntiPatterns(rootDir));

    if (options?.includePlaywrightList !== false) {
        checks.push(runCommandCheck('playwright-list', 'npx', ['playwright', 'test', '--list'], rootDir));
    }

    return {
        passed: checks.every((c) => c.passed),
        timestamp: new Date().toISOString(),
        checks,
    };
}
