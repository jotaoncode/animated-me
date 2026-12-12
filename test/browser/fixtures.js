// Shared setup for the browser tests:
// - requests to other hosts (e.g. the YouTube embed) are blocked, so the
//   tests never depend on, or talk to, outside services;
// - any JavaScript error or console.error on the page fails the test;
// - openStage() loads the page without starting the first scene, so actors
//   can be driven one by one (the old Karma fixtures did the same by never
//   loading js/start.js).
const base = require('@playwright/test');

const STAGE_STUB = '// scenes started by the test\n';

// With COVERAGE=1 (npm run test:coverage) every test adds the V8 coverage of
// the page's scripts to coverage/browser; test/coverage/run.js builds the report.
async function addCoverage(list) {
  const { CoverageReport } = require('monocart-coverage-reports');
  const options = require('../coverage/options').browser;
  // The stand-in for js/start.js used by openStage() is not the real file.
  const entries = list.filter((entry) => entry.source !== STAGE_STUB);
  await new CoverageReport(options).add(entries);
}

const test = base.test.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(message.text());
      }
    });
    await page.route((url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
      (route) => route.abort('blockedbyclient'));
    const collectCoverage = !!process.env.COVERAGE && page.coverage;
    if (collectCoverage) {
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
    }
    await use(page);
    if (collectCoverage) {
      await addCoverage(await page.coverage.stopJSCoverage());
    }
    base.expect(errors, 'errors logged by the page').toEqual([]);
  },

  openStage: async ({ page }, use) => {
    await use(async (query) => {
      await page.route('**/js/start.js', (route) =>
        route.fulfill({ contentType: 'text/javascript', body: STAGE_STUB }));
      await page.goto('/' + (query || ''));
      await page.waitForFunction(() => typeof wizardHatActor !== 'undefined' && document.readyState === 'complete');
    });
  }
});

// Waits until a scene has played to the end.
async function waitForScene(page, name) {
  await page.waitForFunction((scene) => alreadyAnimated.indexOf(scene) >= 0 && !isAnimating, name, { timeout: 30000 });
}

module.exports = { test, expect: base.expect, waitForScene };
