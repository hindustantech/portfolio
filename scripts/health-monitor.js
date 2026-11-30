#!/usr/bin/env node
/**
 * Portfolio Health Monitor - Customized for terminal-portfolio
 * 
 * Checks:
 * 1. Express server health endpoint (/api/health)
 * 2. MongoDB connection status
 * 3. API endpoints responsiveness (profile, jobs, auth)
 * 4. CLI portfolio binary availability
 * 
 * Usage:
 *   npm run health           # One-time check (exit code 0/1)
 *   npm run health:cron      # Internal cron, runs every 60s
 *   node scripts/health-monitor.js --internal
 */

const HEALTH_URL = process.env.HEALTH_URL || 'http://localhost:3000/api/health';
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const ALERT_WEBHOOK = process.env.ALERT_WEBHOOK;
const TIMEOUT_MS = 5000;

const ENDPOINTS = [
  { path: '/api/health', name: 'health', critical: true },
  { path: '/api/profile', name: 'profile', critical: true },
  { path: '/api/jobs', name: 'jobs', critical: false },
  { path: '/api/auth/register', name: 'auth', critical: false, method: 'POST', body: { name: 'test', phone: '+919999999999' }, expectStatus: [200, 201, 400, 409] },
];

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function checkEndpoint(ep) {
  const start = Date.now();
  const url = `${BASE_URL}${ep.path}`;
  try {
    const opts = { method: ep.method || 'GET' };
    if (ep.body) opts.body = JSON.stringify(ep.body);
    if (ep.body) opts.headers = { 'Content-Type': 'application/json' };

    const res = await fetchWithTimeout(url, opts);
    const latency = Date.now() - start;
    let data = {};
    try { data = await res.json(); } catch {}

    const validStatus = ep.expectStatus || (res.ok ? [200, 201] : []);
    const isOk = validStatus.includes(res.status) || res.ok;

    return {
      name: ep.name,
      path: ep.path,
      status: isOk ? 'ok' : 'error',
      httpStatus: res.status,
      latency,
      critical: ep.critical,
      data: ep.name === 'health' ? data : undefined
    };
  } catch (e) {
    return {
      name: ep.name,
      path: ep.path,
      status: 'error',
      error: e.message,
      latency: Date.now() - start,
      critical: ep.critical
    };
  }
}

async function checkCliBinary() {
  try {
    const { spawn } = await import('node:child_process');
    const { fileURLToPath } = await import('node:url');
    const { dirname, join } = await import('node:path');
    const { accessSync, constants } = await import('node:fs');
    const __dirname = dirname(fileURLToPath(import.meta.url));
    const cliPath = join(__dirname, '..', 'bin', 'rupesh.js');

    // Check file exists
    try {
      accessSync(cliPath, constants.F_OK);
    } catch {
      return { name: 'cli', status: 'error', error: 'CLI binary not found' };
    }

    // Test it runs cross-platform
    return new Promise((resolve) => {
      const isWin = process.platform === 'win32';
      let cmd, args;
      if (isWin) {
        // On Windows, spawn node directly with stdin pipe
        cmd = process.execPath; // node.exe
        args = [cliPath];
      } else {
        cmd = 'sh';
        args = ['-c', `echo exit | node "${cliPath}"`];
      }
      
      const child = spawn(cmd, args, { timeout: 10000 });
      let out = '';
      child.stdout.on('data', d => out += d);
      child.stderr.on('data', d => out += d);
      
      // Send exit command on Windows (node direct spawn)
      if (process.platform === 'win32') {
        setTimeout(() => child.stdin.write('exit\n'), 500);
      }
      
      child.on('close', (code, signal) => {
        const cleanOut = out.replace(/\u001b\[[0-9;]*m/g, ''); // strip ANSI
        const ok = cleanOut.includes('Available Commands') || cleanOut.includes('Goodbye') || cleanOut.includes('rupesh@portfolio') || cleanOut.includes('Rupesh Kushwaha');
        resolve({ name: 'cli', status: ok ? 'ok' : 'error', output: cleanOut.trim().split('\n')[0], code, signal });
      });
      child.on('error', (e) => resolve({ name: 'cli', status: 'error', error: e.message }));
    });
  } catch (e) {
    return { name: 'cli', status: 'error', error: e.message };
  }
}

async function runChecks() {
  const results = await Promise.all([
    ...ENDPOINTS.map(checkEndpoint),
    checkCliBinary()
  ]);

  const criticalFailed = results.some(r => r.critical && r.status !== 'ok');
  const anyFailed = results.some(r => r.status !== 'ok');

  const summary = {
    timestamp: new Date().toISOString(),
    overall: criticalFailed ? 'critical' : (anyFailed ? 'degraded' : 'healthy'),
    checks: results
  };

  // Pretty console output
  console.log(`\n[${summary.timestamp}] Portfolio Health Check`);
  console.log('='.repeat(50));
  results.forEach(r => {
    const icon = r.status === 'ok' ? '✓' : '✗';
    const crit = r.critical ? ' [CRITICAL]' : '';
    const lat = r.latency ? ` (${r.latency}ms)` : '';
    console.log(`  ${icon} ${r.name.padEnd(10)} ${r.status}${crit}${lat}`);
    if (r.error) console.log(`      Error: ${r.error}`);
    if (r.data?.database) console.log(`      DB: ${r.data.database}`);
  });
  console.log('='.repeat(50));
  console.log(`Overall: ${summary.overall.toUpperCase()}\n`);

  if (criticalFailed) {
    await sendAlert(summary);
    process.exit(1);
  }

  return summary;
}

async function sendAlert(summary) {
  if (!ALERT_WEBHOOK) return;
  const failed = summary.checks.filter(c => c.status !== 'ok').map(c => c.name).join(', ');
  try {
    await fetch(ALERT_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `🚨 Portfolio Health: ${summary.overall.toUpperCase()}`,
        blocks: [
          { type: 'section', text: { type: 'mrkdwn', text: `*Portfolio Health Alert* — ${summary.overall}` } },
          { type: 'section', fields: [
            { type: 'mrkdwn', text: `*Failed:* ${failed || 'none'}` },
            { type: 'mrkdwn', text: `*Time:* ${summary.timestamp}` },
            { type: 'mrkdwn', text: `*Base URL:* ${BASE_URL}` }
          ]}
        ]
      })
    });
  } catch (e) {
    console.error('Alert send failed:', e.message);
  }
}

// Internal cron mode
async function runInternalCron() {
  console.log(`[Portfolio Monitor] Starting — checking ${BASE_URL} every 60s`);
  console.log(`[Portfolio Monitor] Webhook: ${ALERT_WEBHOOK ? 'configured' : 'none'}\n`);

  await runChecks();

  setInterval(async () => {
    await runChecks();
  }, 60_000);

  process.on('SIGTERM', () => {
    console.log('\n[Portfolio Monitor] Shutting down...');
    process.exit(0);
  });
  process.on('SIGINT', () => process.emit('SIGTERM'));
}

// CLI entry
const isInternal = process.argv.includes('--internal');
if (isInternal) {
  runInternalCron();
} else {
  runChecks().catch(() => process.exit(1));
}