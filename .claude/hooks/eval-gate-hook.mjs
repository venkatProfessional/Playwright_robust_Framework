import { spawnSync } from 'node:child_process';

const res = spawnSync('npm', ['run', 'ai:gate'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
});

process.exit(res.status ?? 1);
