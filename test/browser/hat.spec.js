// The wizard hat, and the wand that comes out of it.
const { test, expect } = require('./fixtures');

test.beforeEach(async ({ openStage }) => {
  await openStage();
});

// Runs an actor method that returns a Q promise and waits for it.
function play(page, actor, method) {
  return page.evaluate(([a, m]) => new Promise((resolve, reject) => {
    window[a][m]().then(() => resolve(), () => reject(new Error(a + '.' + m + ' was rejected')));
  }), [actor, method]);
}

// Whether the wand is entirely within the hat's box (hidden behind the hat,
// which is drawn on top), not poking out of it.
function wandInHat(page) {
  return page.evaluate(isWandInHat);
}

// Runs in the page.
function isWandInHat() {
  const hat = document.querySelector('#hat').getBoundingClientRect();
  const wand = document.querySelector('#wand').getBoundingClientRect();
  const slack = 1; // sub-pixel rounding
  return wand.left >= hat.left - slack && wand.right <= hat.right + slack &&
    wand.top >= hat.top - slack && wand.bottom <= hat.bottom + slack;
}

test('the hat is an Actor', async ({ page }) => {
  expect(await page.evaluate(() => wizardHatActor instanceof Actor)).toBe(true);
});

test('the hat is at rest until a scene presents it', async ({ page }) => {
  await expect(page.locator('#hat')).toHaveClass('hat');
});

test('the hat presents itself for the card scene', async ({ page }) => {
  await page.evaluate(() => { isAnimating = true; actualScene = scenes.card; });
  await play(page, 'wizardHatActor', 'start');
  await expect(page.locator('#hat')).toHaveClass('hat presentate-hat card-scene');
  await expect(page.locator('#hat')).toHaveCSS('opacity', '1');
});

test('the wand comes out of the hat and goes back into it', async ({ page }) => {
  await page.evaluate(() => { isAnimating = true; actualScene = scenes.card; });
  await play(page, 'wizardHatActor', 'start');
  await play(page, 'wizardHatActor', 'dropWand');

  // Coming out: the first frame of the wand is inside the hat. It is measured
  // right when the animation starts, in the page, so a slow machine cannot
  // let the wand move on before the check.
  const firstFrameInHat = page.evaluate((check) => new Promise((resolve) => {
    const inHat = new Function('return (' + check + ')()');
    document.querySelector('#wand').addEventListener('animationstart', () => resolve(inHat()), { once: true });
  }), isWandInHat.toString());
  const appear = play(page, 'wandActor', 'start');
  expect(await firstFrameInHat, 'wand starts inside the hat').toBe(true);
  await appear;
  // ...and then it is out, below the hat.
  expect(await wandInHat(page), 'wand is out of the hat').toBe(false);

  // Going back: it ends inside the hat, and only then does the hat leave.
  await play(page, 'wandActor', 'finish');
  expect(await wandInHat(page), 'wand ends inside the hat').toBe(true);
  await expect(page.locator('#wand')).toHaveCSS('opacity', '0');
  await play(page, 'wizardHatActor', 'finish');
  await expect(page.locator('#hat')).toHaveCSS('opacity', '0');
});
