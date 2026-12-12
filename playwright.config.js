// Browser tests: `npm run test:browser` (first time: `npx playwright install chromium`).
// Playwright starts the site with `node index.js` and runs every test on a
// laptop-size screen and on a phone.
const { defineConfig, devices } = require('@playwright/test');

const PORT = Number(process.env.TEST_PORT) || 8181;

module.exports = defineConfig({
  testDir: './test/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:' + PORT,
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'node index.js',
    url: 'http://127.0.0.1:' + PORT + '/',
    env: { PORT: String(PORT), HOST: '127.0.0.1' },
    reuseExistingServer: !process.env.CI
  },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 650 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } }
  ]
});
