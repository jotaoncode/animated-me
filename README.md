[![Build Status](https://api.travis-ci.org/jotaoncode/home.svg)](https://api.travis-ci.org/jotaoncode/home.svg)

[![Coverage Status](https://coveralls.io/repos/jotaoncode/home/badge.svg?branch=master&service=github)](https://coveralls.io/repos/jotaoncode/home?branch=master)

# Home

## Synopsis

This is my personal site. I would like to make it a bit different, I will be adding some animations with Velocity.js, and transformations of CSS.

## Motivation

I would like to learn a bit more about animations, take them to mobile, make them responsive, and implement somethings I learnt from Udacity course.

## Installation

Requires Node.js 20.19+ or 22.12+.

To run the project you will need to execute: $ npm install

Then start the site:

    $ npm start

It serves `index.html` at http://localhost:8080/ (set `PORT` / `HOST` to change it).

### Animation speed

All animations follow one speed setting: `1` is the original timing, `2` twice as fast, `0.5` half speed (allowed range 0.1 to 10). Without it the default is `2` (set in `js/speed.js`).

    $ ANIMATION_SPEED=2 npm start
    $ npm start -- --speed=2

To try a value without restarting, add it to the URL: http://localhost:8080/?speed=1.5 `index.js` only serves the files the page needs; the rest of the project (`.git`, `package.json`, other `node_modules`, ...) is not exposed.

The browser libraries (jQuery, Q, Velocity, jQuery Easing, Typed.js, lodash) are bundled and minified into `vendors.js` by `compresser.js`. After updating any of them run:

    $ npm run build:vendors

## API

None.

## Tests

    $ npm test

runs both suites:

- `npm run test:server`: the static server (`index.js`), with Node's built-in test runner.
- `npm run test:browser`: the site in a real browser with [Playwright](https://playwright.dev), on a laptop-size screen and on a phone. It covers the `Actor` base class and its Q promises, the hat and the wand, every scene playing in order, the animation speed setting, the Labs layout and the contact icons. Playwright starts the server by itself.

The first time, install Playwright's browser: `npx playwright install chromium`. To watch the tests run: `npx playwright test --ui`.

### Coverage

    $ npm run test:coverage

runs both suites with V8 coverage on and writes two reports (open them in a browser):

- `coverage/server/index.html`: `index.js`, under the server tests.
- `coverage/browser/index.html`: the site's scripts in `js/`, under the browser tests. Files no test runs are listed at 0%; `vendors.js` and TimelineJS are left out.

Click a file to see its source, with the lines that never ran marked in red. A summary is also printed in the terminal, and each folder has an `lcov.info` for editors and CI tools. Extra arguments go to Playwright, e.g. `npm run test:coverage -- --project=laptop`.

## Contributors

Juan José García
