import { spawn } from 'node:child_process';
import { createConnection } from 'node:net';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const frontendUrl = 'http://127.0.0.1:5173';
const backendUrl = 'http://127.0.0.1:5174';
const children = [];
let stopping = false;

const request = async url => {
  try {
    return await fetch(url, { signal: AbortSignal.timeout(1500), cache: 'no-store' });
  } catch {
    return null;
  }
};

const portIsOpen = port => new Promise(resolvePort => {
  const socket = createConnection({ host: '127.0.0.1', port });
  const finish = isOpen => {
    socket.destroy();
    resolvePort(isOpen);
  };
  socket.setTimeout(700);
  socket.once('connect', () => finish(true));
  socket.once('timeout', () => finish(false));
  socket.once('error', () => finish(false));
});

async function inspectFrontend() {
  const moduleResponse = await request(`${frontendUrl}/src/pages/owner/OwnerCatalog.tsx`);
  if (moduleResponse?.ok) {
    const source = await moduleResponse.text();
    if (source.includes('getOwnerMenuItems') && source.includes('Daily Specials')) return 'running';
  }
  return await portIsOpen(5173) ? 'occupied' : 'free';
}

async function inspectBackend() {
  const healthResponse = await request(`${backendUrl}/health`);
  if (healthResponse?.ok) {
    const health = await healthResponse.json().catch(() => ({}));
    if (health.service === 'Brew & Bite Ordering API' && health.project === 'brew-and-bite-fullstack') {
      const ownerResponse = await request(`${backendUrl}/api/menu-items/owner`);
      const ownerError = await ownerResponse?.json().catch(() => ({}));
      if (ownerResponse?.status === 401) return 'running';
      if (ownerResponse?.status === 503) {
        if (/owner authentication/i.test(ownerError?.error || '')) return 'running';
      }
    }
  }
  return await portIsOpen(5174) ? 'occupied' : 'free';
}

function stopManagedServices() {
  if (stopping) return;
  stopping = true;
  children.forEach(child => {
    if (child.exitCode === null && !child.killed) child.kill();
  });
}

function startService(name, cwd, args) {
  const child = spawn(process.execPath, args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, RAYON_NUM_THREADS: process.env.RAYON_NUM_THREADS || '1' },
  });

  child.on('error', error => {
    console.error(`[dev:all] Could not start ${name}:`, error.message);
    process.exitCode = 1;
    stopManagedServices();
  });

  child.on('exit', (code, signal) => {
    if (stopping) return;
    console.error(`[dev:all] ${name} stopped (${signal || `exit ${code}`}); stopping services started by this command.`);
    if (code !== 0) process.exitCode = code ?? 1;
    stopManagedServices();
  });

  children.push(child);
  return child;
}

async function waitForBackend(child) {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline && !stopping) {
    if (child.exitCode !== null) throw new Error('Backend exited before becoming healthy.');
    if (await inspectBackend() === 'running') return;
    await new Promise(resolveDelay => setTimeout(resolveDelay, 250));
  }
  throw new Error('Backend did not become healthy on 127.0.0.1:5174 within 15 seconds.');
}

try {
  const [frontendState, backendState] = await Promise.all([inspectFrontend(), inspectBackend()]);

  if (frontendState === 'occupied') {
    throw new Error('Port 5173 is in use by a different or older app. Stop that app before starting this project.');
  }
  if (backendState === 'occupied') {
    throw new Error('Port 5174 is in use by a different or older API. Stop that API before starting this project.');
  }

  if (frontendState === 'running') console.log('[dev:all] Reusing this project’s frontend on http://localhost:5173.');
  if (backendState === 'running') {
    console.log('[dev:all] Reusing this project’s backend on http://localhost:5174.');
    const health = await request(`${backendUrl}/health`).then(response => response?.json()).catch(() => null);
    if (health?.supabaseConfigured === false) {
      console.warn('[dev:all] Supabase is not configured. Replace the example values in .env and backend/.env, then restart dev:all.');
    }
  }

  if (frontendState === 'running' && backendState === 'running') {
    console.log('[dev:all] Both services are already running; no duplicate servers were started.');
  }

  const backend = backendState === 'running' ? null : startService(
    'backend',
    resolve(projectRoot, 'backend'),
    ['--max-old-space-size=4096', resolve(projectRoot, 'backend/node_modules/tsx/dist/cli.mjs'), 'watch', 'src/app.ts'],
  );

  if (backend) await waitForBackend(backend);

  if (frontendState === 'free') {
    startService('frontend', projectRoot, ['--max-old-space-size=4096', resolve(projectRoot, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1']);
  }
} catch (error) {
  console.error(`[dev:all] ${error instanceof Error ? error.message : 'Could not start local services.'}`);
  process.exitCode = 1;
  stopManagedServices();
}

process.on('SIGINT', stopManagedServices);
process.on('SIGTERM', stopManagedServices);

if (children.length > 0) {
  await new Promise(resolveExit => {
    if (children.some(child => child.exitCode !== null)) return resolveExit();
    children.forEach(child => child.once('exit', resolveExit));
  });
}
