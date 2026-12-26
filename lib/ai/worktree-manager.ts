import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface WorktreeInfo {
    branch: string;
    worktreePath: string;
    created: boolean;
}

export function createAgentWorktree(
    agentName: string,
    runId: string,
    rootDir = process.cwd()
): WorktreeInfo | null {
    const safeName = agentName.replace(/[^a-zA-Z0-9_-]/g, '-');
    const branch = `agent/${safeName}/${runId}`;
    const worktreePath = path.join(rootDir, '.worktrees', `${safeName}-${runId}`);

    try {
        execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {
            cwd: rootDir,
            stdio: 'ignore',
        });
    } catch {
        return null;
    }

    fs.mkdirSync(path.dirname(worktreePath), { recursive: true });
    execFileSync('git', ['worktree', 'add', '-b', branch, worktreePath], {
        cwd: rootDir,
        stdio: 'pipe',
    });

    return { branch, worktreePath, created: true };
}

export function mergeAndCleanupWorktree(
    info: WorktreeInfo,
    evalGatePassed: boolean,
    rootDir = process.cwd()
): { merged: boolean; reason: string } {
    try {
        if (evalGatePassed) {
            execFileSync('git', ['merge', '--no-ff', info.branch, '-m', `chore(ai): merge ${info.branch}`], {
                cwd: rootDir,
                stdio: 'pipe',
            });
        }
        return {
            merged: evalGatePassed,
            reason: evalGatePassed ? 'EvalGate passed and branch merged' : 'EvalGate failed; merge skipped',
        };
    } catch (err) {
        return {
            merged: false,
            reason: err instanceof Error ? err.message : String(err),
        };
    } finally {
        try {
            execFileSync('git', ['worktree', 'remove', '--force', info.worktreePath], {
                cwd: rootDir,
                stdio: 'ignore',
            });
        } catch {
            // ignore cleanup errors
        }
    }
}
