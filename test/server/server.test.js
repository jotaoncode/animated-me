// Tests for the static server in index.js: `npm run test:server`
var test = require('node:test');
var assert = require('node:assert');
var http = require('node:http');
var createServer = require('../../index.js');

var server;
var base;

test.before(function (t, done) {
  server = createServer().listen(0, '127.0.0.1', function () {
    base = 'http://127.0.0.1:' + server.address().port;
    done();
  });
});

test.after(function (t, done) {
  server.close(done);
});

function request(method, urlPath) {
  return new Promise(function (resolve, reject) {
    // Raw path on purpose, so encoded "../" reaches the server untouched.
    var req = http.request(base + '/', { method: method, path: urlPath }, function (res) {
      var body = '';
      res.on('data', function (chunk) { body += chunk; });
      res.on('end', function () { resolve({ status: res.statusCode, headers: res.headers, body: body }); });
    });
    req.on('error', reject);
    req.end();
  });
}

test('serves index.html at /', async function () {
  var res = await request('GET', '/');
  assert.strictEqual(res.status, 200);
  assert.match(res.headers['content-type'], /text\/html/);
  assert.match(res.body, /<html/i);
  assert.strictEqual(res.headers['x-content-type-options'], 'nosniff');
});

test('serves the assets the page needs', async function () {
  var paths = [
    '/vendors.js',
    '/js/start.js',
    '/styles/commons.css',
    '/assets/skills/kubernetes.svg',
    '/node_modules/timelinejs/build/js/storyjs-embed.js',
    '/node_modules/timelinejs/build/css/timeline.css?2.24',
    '/node_modules/materialize-css/dist/css/materialize.css',
    '/node_modules/material-design-icons/iconfont/MaterialIcons-Regular.woff2'
  ];
  for (var i = 0; i < paths.length; i++) {
    var res = await request('GET', paths[i]);
    assert.strictEqual(res.status, 200, paths[i]);
  }
});

test('HEAD returns headers without a body', async function () {
  var res = await request('HEAD', '/');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body, '');
  assert.ok(Number(res.headers['content-length']) > 0);
});

test('does not expose anything outside the allow-list', async function () {
  var paths = [
    '/package.json',
    '/index.js',
    '/.git/config',
    '/node_modules/karma/package.json',
    '/js/../package.json',
    '/js/%2e%2e/package.json',
    '/assets/..%2f..%2fpackage.json',
    '/%2e%2e/%2e%2e/etc/passwd',
    '/js/',
    '/does-not-exist.html'
  ];
  for (var i = 0; i < paths.length; i++) {
    var res = await request('GET', paths[i]);
    assert.strictEqual(res.status, 404, paths[i]);
  }
});

test('rejects malformed paths and other methods', async function () {
  assert.strictEqual((await request('GET', '/%E0%A4%A')).status, 400);
  assert.strictEqual((await request('GET', '/index.html%00.js')).status, 400);
  var post = await request('POST', '/');
  assert.strictEqual(post.status, 405);
  assert.strictEqual(post.headers.allow, 'GET, HEAD');
});

test('readSpeed: argument wins over environment, invalid values are refused', function () {
  var readSpeed = createServer.readSpeed;
  assert.strictEqual(readSpeed([], {}), undefined);
  assert.strictEqual(readSpeed([], { ANIMATION_SPEED: '2' }), 2);
  assert.strictEqual(readSpeed(['--speed=1.5'], { ANIMATION_SPEED: '2' }), 1.5);
  assert.strictEqual(readSpeed(['--speed', '3'], {}), 3);
  ['0', '-1', '11', 'fast', '1;alert(1)'].forEach(function (bad) {
    assert.throws(function () { readSpeed(['--speed=' + bad], {}); }, /Invalid animation speed/, bad);
  });
});

test('injects the configured speed into index.html only', async function () {
  var fast = createServer({ speed: 2 });
  await new Promise(function (resolve) { fast.listen(0, '127.0.0.1', resolve); });
  var savedBase = base;
  base = 'http://127.0.0.1:' + fast.address().port;
  try {
    var page = await request('GET', '/');
    assert.match(page.body, /<script>window\.ANIMATION_SPEED = 2;<\/script>\s*<\/head>/);
    assert.strictEqual(Number(page.headers['content-length']), Buffer.byteLength(page.body));
    var head = await request('HEAD', '/index.html');
    assert.strictEqual(head.body, '');
    assert.strictEqual(head.headers['content-length'], page.headers['content-length']);
    var css = await request('GET', '/styles/commons.css');
    assert.doesNotMatch(css.body, /ANIMATION_SPEED/);
  } finally {
    base = savedBase;
    await new Promise(function (resolve) { fast.close(resolve); });
  }
  // Without a configured speed the page is served untouched.
  assert.doesNotMatch((await request('GET', '/')).body, /window\.ANIMATION_SPEED/);
});
