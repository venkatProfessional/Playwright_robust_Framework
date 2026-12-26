import * as fs from 'fs';
import * as path from 'path';
import { redactSecrets } from '../logger';

export interface AgentRunRecord {
    runId: string;
    role: string;
    task: string;
    provider: string;
    model: string;
    offlineFallback: boolean;
    loadedFiles: string[];
    assumptions: string[];
    failures: string[];
    evalGatePassed: boolean;
    worktreeBranch?: string;
    timestamp: string;
}

export function writeRunLog(record: AgentRunRecord, rootDir = process.cwd()): string {
    const runsDir = path.join(rootDir, '.agent-runs');
    if (!fs.existsSync(runsDir)) {
        fs.mkdirSync(runsDir, { recursive: true });
    }

    const sanitized: AgentRunRecord = {
        ...record,
        task: redactSecrets(record.task),
        assumptions: record.assumptions.map(redactSecrets),
        failures: record.failures.map(redactSecrets),
    };

    const runFile = path.join(runsDir, `${sanitized.runId}.json`);
    fs.writeFileSync(runFile, JSON.stringify(sanitized, null, 2), 'utf8');

    const jsonlFile = path.join(runsDir, 'runs.jsonl');
    fs.appendFileSync(jsonlFile, `${JSON.stringify(sanitized)}\n`, 'utf8');

    return runFile;
}
