// Builds vendors.js: concatenates and minifies the browser libraries the
// site uses (loaded as globals, in this order). Run with: npm run build:vendors
var fs = require('fs');
var path = require('path');
var terser = require('terser');

var files = [
  'jquery/dist/jquery.js',
  'q/q.js',
  'velocity-animate/velocity.js',
  'jquery.easing/jquery.easing.js',
  'typed.js/js/typed.js',
  'lodash/lodash.js'
];

var sources = {};
files.forEach(function (file) {
  sources[file] = fs.readFileSync(path.join(__dirname, 'node_modules', file), 'utf8');
});

terser.minify(sources, {
  // Keep library licence banners (/*! ... */, @license, @preserve).
  format: { comments: /^!|@license|@preserve/i }
}).then(function (result) {
  fs.writeFileSync(path.join(__dirname, 'vendors.js'), result.code);
  console.log('Compressed all in vendors.js (' + files.length + ' libraries).');
}).catch(function (err) {
  console.error('Terser: something went wrong: ' + err);
  process.exit(1);
});
