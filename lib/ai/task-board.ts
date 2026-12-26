import * as fs from 'fs';
import * as path from 'path';

export type TaskStatus = 'pending' | 'in_progress' | 'done' | 'blocked';

export interface BoardTask {
    id: string;
    role: string;
    title: string;
    status: TaskStatus;
    updatedAt: string;
}

const BOARD_HEADER = `# AI Agent Task Board

| Task ID | Agent Role | Task | Status | Updated At |
|---|---|---|---|---|
`;

export function ensureTaskBoard(rootDir = process.cwd()): string {
    const tasksDir = path.join(rootDir, 'tasks');
    const boardPath = path.join(tasksDir, 'board.md');
    if (!fs.existsSync(tasksDir)) {
        fs.mkdirSync(tasksDir, { recursive: true });
    }
    if (!fs.existsSync(boardPath)) {
        fs.writeFileSync(boardPath, BOARD_HEADER, 'utf8');
    }
    return boardPath;
}

export function recordTaskOnBoard(task: BoardTask, rootDir = process.cwd()): void {
    const boardPath = ensureTaskBoard(rootDir);
    const content = fs.readFileSync(boardPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const safeTitle = task.title.replace(/\|/g, '/').slice(0, 120);
    const newRow = `| ${task.id} | ${task.role} | ${safeTitle} | ${task.status} | ${task.updatedAt} |`;

    const existingIdx = lines.findIndex((line) => line.startsWith(`| ${task.id} |`));
    if (existingIdx >= 0) {
        lines[existingIdx] = newRow;
        fs.writeFileSync(boardPath, lines.join('\n'), 'utf8');
        return;
    }

    const prefix = content.endsWith('\n') ? content : `${content}\n`;
    fs.writeFileSync(boardPath, `${prefix}${newRow}\n`, 'utf8');
}
