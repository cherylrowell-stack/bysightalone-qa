const { defineConfig } = require('@playwright/test');
const base = require('./playwright.config');
const proxyUrl = process.env.WRITING_POLISH_RELAY === '1' && (process.env.HTTPS_PROXY || process.env.HTTP_PROXY);
const proxy = proxyUrl ? new URL(proxyUrl) : null;

module.exports = defineConfig({
  ...base,
  testMatch: 'writing-polish.spec.js',
  timeout: 90000,
  retries: 0,
  outputDir: './test-results/writing-polish',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report/writing-polish', open: 'never' }],
    ['json', { outputFile: 'test-results/writing-polish/results.json' }],
  ],
  use: {
    ...base.use,
    ...(proxy ? { proxy: {
      server: `${proxy.protocol}//${proxy.host}`,
      ...(proxy.username ? { username: decodeURIComponent(proxy.username), password: decodeURIComponent(proxy.password) } : {}),
    } } : {}),
  },
  projects: base.projects.filter(project => ['desktop-chrome', 'mobile-chrome'].includes(project.name)).map(project => ({
    ...project,
    use: {
      ...project.use,
      ...(process.env.BROWSER_EXECUTABLE_PATH ? {
        channel: undefined,
        launchOptions: { executablePath: process.env.BROWSER_EXECUTABLE_PATH },
      } : {}),
    },
  })),
});
