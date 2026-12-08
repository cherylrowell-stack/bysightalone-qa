const { defineConfig } = require('@playwright/test');
const base = require('./playwright.config');
const proxyUrl = process.env.SIDE_QUEST_RELAY === '1' && (process.env.HTTPS_PROXY || process.env.HTTP_PROXY);
const proxy = proxyUrl ? new URL(proxyUrl) : null;

module.exports = defineConfig({
  ...base,
  testMatch: 'side-quest.spec.js',
  timeout: 90000,
  outputDir: './test-results/side-quest',
  reporter: [['list'], ['html', { outputFolder: 'playwright-report/side-quest', open: 'never' }]],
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
