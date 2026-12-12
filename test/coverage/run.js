// `npm run test:coverage`: runs the server and browser tests with coverage on
// and writes two HTML reports:
//   coverage/server/index.html   index.js under test/server (node --test)
//   coverage/browser/index.html  js/**/*.js under test/browser (Playwright)
// Extra arguments go to Playwright, e.g. `npm run test:coverage -- --project=laptop`.
var fs = require('node:fs');
var path = require('node:path');
var spawnSync = require('node:child_process').spawnSync;
var CoverageReport = require('monocart-coverage-reports').CoverageReport;
var options = require('./options');

var ROOT = path.resolve(__dirname, '..', '..');
var SERVER_RAW = path.join(options.OUT, '.v8-server');

function run(command, args, env) {
  var result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: 'inherit',
    env: Object.assign({}, process.env, env),
    shell: process.platform === 'win32'
  });
  return result.status === null ? 1 : result.status;
}

async function main() {
  fs.rmSync(options.OUT, { recursive: true, force: true });

  console.log('\n== Server tests (coverage on) ==');
  var serverStatus = run(process.execPath, ['--test', 'test/server/*.test.js'], { NODE_V8_COVERAGE: SERVER_RAW });
  var server = new CoverageReport(options.server);
  await server.addFromDir(SERVER_RAW);
  await server.generate();
  fs.rmSync(SERVER_RAW, { recursive: true, force: true });

  console.log('\n== Browser tests (coverage on) ==');
  var playwright = require.resolve('@playwright/test/cli');
  var browserStatus = run(process.execPath, [playwright, 'test'].concat(process.argv.slice(2)), { COVERAGE: '1' });
  var browser = new CoverageReport(options.browser);
  if (browser.hasCache()) {
    await browser.generate();
  } else {
    console.error('No browser coverage was collected.');
    browserStatus = browserStatus || 1;
  }

  console.log('\nCoverage reports:');
  console.log('  server:  ' + path.relative(ROOT, path.join(options.server.outputDir, 'index.html')));
  console.log('  browser: ' + path.relative(ROOT, path.join(options.browser.outputDir, 'index.html')));
  if (serverStatus || browserStatus) {
    console.error('\nSome tests failed (server: ' + serverStatus + ', browser: ' + browserStatus + '); the reports cover what ran.');
  }
  process.exitCode = serverStatus || browserStatus;
}

main().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});
