const { defineConfig, devices } = require('@playwright/test');
const raw = process.env.QA_AGENT_BASE_URL;
if (!raw) throw new Error('Set QA_AGENT_BASE_URL to the verified local QA target before using agent tests.');
let target;
try { target = new URL(raw); } catch { throw new Error('QA_AGENT_BASE_URL must be an absolute local HTTP URL.'); }
if (target.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(target.hostname) ||
    !['4173', '8080'].includes(target.port) || target.username || target.password ||
    target.search || target.hash) {
  throw new Error('Agent target must be a local HTTP URL on port 4173 or 8080; production/staging are not enabled.');
}
const executablePath = process.env.BROWSER_EXECUTABLE_PATH;
module.exports = defineConfig({
  testDir: './agent-tests',
  timeout: 30000, retries: 0, workers: 1, forbidOnly: true,
  outputDir: 'test-results/agent',
  reporter: [['list'], ['html', { outputFolder: 'playwright-report/agent', open: 'never' }]],
  use: {
    baseURL: target.href, trace: 'retain-on-failure', screenshot: 'only-on-failure',
    serviceWorkers: 'block',
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
  },
  projects: [
    { name: 'agent-desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'agent-mobile', use: { ...devices['Pixel 7'] } },
  ],
});
