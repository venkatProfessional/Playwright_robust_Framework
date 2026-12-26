import * as fs from 'fs';
import * as path from 'path';
import { runAgent } from './agent-runner';
import { runEvalGate, EvalGateResult } from './eval-gate';
import { writeRunLog } from './run-logger';
import { recordTaskOnBoard } from './task-board';
import { createAgentWorktree, mergeAndCleanupWorktree } from './worktree-manager';

export interface OwnershipRule {
    paths: string[];
}

export interface BrokerDispatchOptions {
    role: string;
    task: string;
    skills?: string[];
    promptTemplate?: string;
    useWorktree?: boolean;
    rootDir?: string;
}

export interface BrokerDispatchResult {
    runId: string;
    role: string;
    status: 'done' | 'blocked';
    provider: string;
    offlineFallback: boolean;
    evalGate: EvalGateResult;
    runLogPath: string;
    output: string;
}

export function loadOwnershipMap(rootDir = process.cwd()): Record<string, OwnershipRule> {
    const ownershipPath = path.join(rootDir, '.claude', 'ownership.json');
    if (!fs.existsSync(ownershipPath)) {
        return {};
    }
    try {
        return JSON.parse(fs.readFileSync(ownershipPath, 'utf8')) as Record<string, OwnershipRule>;
    } catch {
        return {};
    }
}

export async function dispatchBrokerTask(
    options: BrokerDispatchOptions
): Promise<BrokerDispatchResult> {
    const rootDir = options.rootDir || process.cwd();
    const runId = `run-${Date.now()}`;
    const now = new Date().toISOString();

    const ownership = loadOwnershipMap(rootDir);
    const ownedPaths = ownership[options.role]?.paths || [];

    recordTaskOnBoard(
        {
            id: runId,
            role: options.role,
            title: options.task,
            status: 'in_progress',
            updatedAt: now,
        },
        rootDir
    );

    const worktree = options.useWorktree
        ? createAgentWorktree(options.role, runId, rootDir)
        : null;

    const taskWithOwnership =
        ownedPaths.length > 0
            ? `${options.task}\n\nOwnership scope for ${options.role}: ${ownedPaths.join(', ')}`
            : options.task;

    const { context, response } = await runAgent({
        role: options.role,
        task: taskWithOwnership,
        skills: options.skills,
        promptTemplate: options.promptTemplate,
        rootDir,
    });

    const evalGate = runEvalGate({ rootDir });

    if (worktree) {
        mergeAndCleanupWorktree(worktree, evalGate.passed, rootDir);
    }

    const finalStatus = evalGate.passed ? 'done' : 'blocked';
    recordTaskOnBoard(
        {
            id: runId,
            role: options.role,
            title: options.task,
            status: finalStatus,
            updatedAt: new Date().toISOString(),
        },
        rootDir
    );

    const failures = evalGate.checks
        .filter((c) => !c.passed)
        .map((c) => `${c.name}: ${c.details}`);

    const assumptions: string[] = [];
    if (response.offlineFallback) {
        assumptions.push(`Executed in offline fallback mode (provider=${response.provider})`);
    }
    if (ownedPaths.length > 0) {
        assumptions.push(`Enforced ownership scope: ${ownedPaths.join(', ')}`);
    }

    const runLogPath = writeRunLog(
        {
            runId,
            role: options.role,
            task: options.task,
            provider: response.provider,
            model: response.model,
            offlineFallback: response.offlineFallback,
            loadedFiles: context.loadedFiles,
            assumptions,
            failures,
            evalGatePassed: evalGate.passed,
            worktreeBranch: worktree?.branch,
            timestamp: new Date().toISOString(),
        },
        rootDir
    );

    return {
        runId,
        role: options.role,
        status: finalStatus,
        provider: response.provider,
        offlineFallback: response.offlineFallback,
        evalGate,
        runLogPath,
        output: response.content,
    };
}
