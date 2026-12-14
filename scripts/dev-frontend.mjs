import { spawn } from 'node:child_process';
import { createConnection } from 'node:net';
import { resolve } from 'node:path';

const projectRoot = process.cwd();
const frontendUrl = 'http://127.0.0.1:5173';

const portIsOpen = () => new Promise(resolvePort => {
  const socket = createConnection({ host: '127.0.0.1', port: 5173 });
  const finish = isOpen => {
    socket.destroy();
    resolvePort(isOpen);
  };
  socket.setTimeout(700);
  socket.once('connect', () => finish(true));
  socket.once('timeout', () => finish(false));
  socket.once('error', () => finish(false));
});

const inspectFrontend = async () => {
  try {
    const response = await fetch(`${frontendUrl}/src/pages/owner/OwnerCatalog.tsx`, {
      signal: AbortSignal.timeout(1500),
      cache: 'no-store',
    });
    if (response.ok) {
      const source = await response.text();
      if (source.includes('getOwnerMenuItems') && source.includes('Daily Specials')) return 'running';
    }
  } catch { /* The frontend may not be started yet. */ }
  return await portIsOpen() ? 'occupied' : 'free';
};

const startFrontend = () => {
  const child = spawn(process.execPath, [
    '--max-old-space-size=4096',
    resolve(projectRoot, 'node_modules/vite/bin/vite.js'),
    '--host',
    '127.0.0.1',
  ], {
    cwd: projectRoot,
    stdio: 'inherit',
    env: { ...process.env, RAYON_NUM_THREADS: process.env.RAYON_NUM_THREADS || '1' },
  });

  child.on('error', error => {
    console.error('[dev] Could not start Vite:', error.message);
    process.exitCode = 1;
  });

  child.on('exit', (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exitCode = code ?? 1;
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => child.kill(signal));
  }
};

const frontendState = await inspectFrontend();
if (frontendState === 'running') {
  console.log('[dev] Reusing this project’s frontend on http://127.0.0.1:5173.');
  try {
    const response = await fetch('http://127.0.0.1:5174/health', { signal: AbortSignal.timeout(1500) });
    const health = response.ok ? await response.json() : null;
    if (health?.project !== 'brew-and-bite-fullstack') {
      console.warn('[dev] The Brew & Bite API is not healthy. Stop duplicate services and run npm run dev:all.');
    }
  } catch {
    console.warn('[dev] The Brew & Bite API is not reachable. Run npm run dev:all in a separate terminal.');
  }
} else if (frontendState === 'occupied') {
  console.error('[dev] Port 5173 is in use by a different app. Stop that app before starting this project.');
  process.exitCode = 1;
} else {
  startFrontend();
}
