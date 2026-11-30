#!/usr/bin/env node
/**
 * Health Monitor - Runs every minute to check backend health
 * Usage: 
 *   - Internal: node scripts/health-monitor.js (with --internal flag)
 *   - External cron: * * * * * node /path/to/scripts/health-monitor.js
 *   - Platform scheduler: Run as scheduled job
 */

// Native fetch available in Node 18+

const HEALTH_URL = process.env.HEALTH_URL || 'http://localhost:3000/api/health';
const ALERT_WEBHOOK = process.env.ALERT_WEBHOOK; // Optional: Discord/Slack webhook
const TIMEOUT_MS = 5000;

async function checkHealth() {
  const start = Date.now();
  try {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  
  const response = await fetch(HEALTH_URL, { signal: controller.signal });
  clearTimeout(timeout);
  
  const latency = Date.now() - start;
  const data = await response.json();
  
  const isHealthy = response.ok && data.status === 'ok' && data.database === 'connected';
  
  const result = {
    timestamp: new Date().toISOString(),
    url: HEALTH_URL,
    status: isHealthy ? 'healthy' : 'unhealthy',
    httpStatus: response.status,
    latency,
    database: data.database,
    uptime: data.uptime,
    memory: data.memory
  };
  
  console.log(JSON.stringify(result));
  
  if (!isHealthy) {
    await sendAlert(result);
    process.exit(1);
  }
  
  return result;
} catch (error) {
  const latency = Date.now() - start;
  const result = {
    timestamp: new Date().toISOString(),
    url: HEALTH_URL,
    status: 'error',
    error: error.message,
    latency
  };
  
  console.error(JSON.stringify(result));
  await sendAlert(result);
  process.exit(1);
}
}

async function sendAlert(result) {
  if (!ALERT_WEBHOOK) return;
  
  try {
    await fetch(ALERT_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `🚨 Backend Health Alert: ${result.status.toUpperCase()}`,
        blocks: [
          { type: 'section', text: { type: 'mrkdwn', text: `*Backend Health Check Failed*` } },
          { type: 'section', fields: [
            { type: 'mrkdwn', text: `*URL:* ${result.url}` },
            { type: 'mrkdwn', text: `*Status:* ${result.status}` },
            { type: 'mrkdwn', text: `*Latency:* ${result.latency}ms` },
            { type: 'mrkdwn', text: `*Time:* ${result.timestamp}` }
          ]}
        ]
      })
    });
  } catch (e) {
    console.error('Failed to send alert:', e.message);
  }
}

// Internal cron mode (runs continuously)
async function runInternalCron() {
  console.log(`[Health Monitor] Starting internal cron - checking ${HEALTH_URL} every 60s`);
  
  // Initial check
  await checkHealth();
  
  // Schedule every minute
  setInterval(async () => {
    await checkHealth();
  }, 60_000);
  
  // Handle graceful shutdown
  process.on('SIGTERM', () => {
    console.log('[Health Monitor] Shutting down...');
    process.exit(0);
  });
}

// CLI
const isInternal = process.argv.includes('--internal');
if (isInternal) {
  runInternalCron();
} else {
  checkHealth();
}