// Report settings for `npm run test:coverage` (see test/coverage/run.js).
// Both reports come from V8's native coverage: Chromium's for the site code
// (collected by the Playwright fixture) and Node's for the server (index.js).
var path = require('node:path');

var ROOT = path.resolve(__dirname, '..', '..');
var OUT = path.join(ROOT, 'coverage');

// The browser test pages are served from http://127.0.0.1:<port>/; report
// them by their path in the repo, e.g. "js/actors/wand.js".
function repoPath(filePath) {
  return filePath.replace(/^[^/]*127\.0\.0\.1[^/]*\//, '').replace(/^localhost[^/]*\//, '');
}

var reports = [
  ['v8', { outputFile: 'index.html' }],
  ['console-summary'],
  ['console-details', { maxCols: 100 }],
  ['lcovonly', { file: 'lcov.info' }]
];

module.exports = {
  OUT: OUT,

  browser: {
    name: 'Browser coverage (site code in js/)',
    outputDir: path.join(OUT, 'browser'),
    baseDir: ROOT,
    reports: reports,
    // Only the site's own scripts: not vendors.js, TimelineJS, the inline
    // speed snippet or the page itself.
    entryFilter: function (entry) {
      return /^https?:\/\/[^/]+\/js\/.+\.js$/.test(entry.url);
    },
    sourcePath: repoPath,
    // Files that never ran still show up, at 0%.
    all: { dir: [path.join(ROOT, 'js')], filter: '**/*.js' },
    cleanCache: false
  },

  server: {
    name: 'Server coverage (index.js)',
    outputDir: path.join(OUT, 'server'),
    baseDir: ROOT,
    reports: reports,
    entryFilter: function (entry) {
      return entry.url === 'file://' + path.join(ROOT, 'index.js');
    },
    cleanCache: false
  }
};
