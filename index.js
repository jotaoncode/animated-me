// Minimal static server for the site: `npm start` (or `node index.js`).
// Only the files the page needs are served (allow-list below); everything
// else in the project (.git, package.json, other node_modules...) is a 404.
// Configure with the PORT (default 8080) and HOST (default: all interfaces)
// environment variables.
// Animation speed (1 = original timing, 2 = twice as fast; the page default
// is in js/speed.js): ANIMATION_SPEED=2 npm start  or  npm start -- --speed=2
var http = require('http');
var fs = require('fs');
var path = require('path');

var ROOT = fs.realpathSync(__dirname);

// Exact files, or folders (ending in "/") whose contents may be served.
var ALLOWED = [
  'index.html',
  'favicon.ico',
  'vendors.js',
  'js/',
  'styles/',
  'assets/',
  'node_modules/timelinejs/build/',
  'node_modules/materialize-css/dist/css/',
  'node_modules/materialize-css/dist/fonts/',
  'node_modules/material-design-icons/iconfont/'
];

var MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject'
};

var SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

var MIN_SPEED = 0.1;
var MAX_SPEED = 10;

// Reads --speed=N / --speed N from the arguments, else ANIMATION_SPEED.
// Returns undefined when not set (the page then uses its own default).
function readSpeed(argv, env) {
  var raw;
  argv.forEach(function (arg, i) {
    if (arg.indexOf('--speed=') === 0) { raw = arg.slice('--speed='.length); }
    else if (arg === '--speed') { raw = argv[i + 1]; }
  });
  if (raw === undefined) { raw = env.ANIMATION_SPEED; }
  if (raw === undefined || raw === '') { return undefined; }
  var speed = Number(raw);
  if (!isFinite(speed) || speed < MIN_SPEED || speed > MAX_SPEED) {
    throw new Error('Invalid animation speed "' + raw + '": use a number from ' + MIN_SPEED + ' to ' + MAX_SPEED + '.');
  }
  return speed;
}

function isAllowed(rel) {
  return ALLOWED.some(function (entry) {
    return entry.charAt(entry.length - 1) === '/' ? rel.indexOf(entry) === 0 : rel === entry;
  });
}

function send(res, status, headers, body) {
  res.writeHead(status, Object.assign({}, SECURITY_HEADERS, headers));
  res.end(body);
}

function sendError(res, status, message, extraHeaders) {
  send(res, status, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, extraHeaders), message + '\n');
}

function handler(req, res, options) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendError(res, 405, 'Method Not Allowed', { 'Allow': 'GET, HEAD' });
  }

  var pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (e) {
    return sendError(res, 400, 'Bad Request');
  }
  if (pathname.indexOf('\0') !== -1) {
    return sendError(res, 400, 'Bad Request');
  }
  if (pathname === '/') {
    pathname = '/index.html';
  }

  // Normalise and refuse anything that would climb out of the project.
  var rel = path.posix.normalize(pathname).replace(/^\/+/, '');
  if (rel.split('/').indexOf('..') !== -1 || !isAllowed(rel)) {
    return sendError(res, 404, 'Not Found');
  }

  var filePath = path.join(ROOT, rel);
  fs.realpath(filePath, function (err, realPath) {
    // Symlinks must not lead outside the project either.
    if (err || realPath.indexOf(ROOT + path.sep) !== 0) {
      return sendError(res, 404, 'Not Found');
    }
    fs.stat(realPath, function (statErr, stat) {
      if (statErr || !stat.isFile()) {
        return sendError(res, 404, 'Not Found');
      }
      var ext = path.extname(realPath).toLowerCase();
      if (rel === 'index.html' && options.speed !== undefined) {
        return sendIndexWithSpeed(req, res, realPath, options.speed);
      }
      res.writeHead(200, Object.assign({}, SECURITY_HEADERS, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
      }));
      if (req.method === 'HEAD') {
        return res.end();
      }
      fs.createReadStream(realPath)
        .on('error', function () { res.destroy(); })
        .pipe(res);
    });
  });
}

// index.html with the configured speed injected before the page scripts.
function sendIndexWithSpeed(req, res, filePath, speed) {
  fs.readFile(filePath, 'utf8', function (err, html) {
    if (err) {
      return sendError(res, 404, 'Not Found');
    }
    var body = Buffer.from(html.replace('</head>',
      '  <script>window.ANIMATION_SPEED = ' + JSON.stringify(speed) + ';</script>\n  </head>'));
    res.writeHead(200, Object.assign({}, SECURITY_HEADERS, {
      'Content-Type': MIME['.html'],
      'Content-Length': body.length,
      'Cache-Control': 'no-cache'
    }));
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}

// options.speed: animation speed to inject into the page (optional).
function createServer(options) {
  options = options || {};
  return http.createServer(function (req, res) {
    handler(req, res, options);
  });
}

module.exports = createServer;
module.exports.readSpeed = readSpeed;

if (require.main === module) {
  var port = parseInt(process.env.PORT, 10) || 8080;
  var host = process.env.HOST; // undefined = listen on all interfaces
  var speed;
  try {
    speed = readSpeed(process.argv.slice(2), process.env);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
  createServer({ speed: speed }).listen(port, host, function () {
    console.log('Serving index.html at http://' + (host || 'localhost') + ':' + port + '/' +
      (speed !== undefined ? ' (animation speed ' + speed + ')' : ' (default animation speed)'));
  });
}
