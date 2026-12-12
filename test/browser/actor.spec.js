// The Actor base class: what every hat, wand, card... builds on.
const { test, expect } = require('./fixtures');

test.beforeEach(async ({ openStage }) => {
  await openStage();
});

test('start and endAnimation must be overridden by each actor', async ({ page }) => {
  const result = await page.evaluate(() => {
    const actor = new Actor();
    const message = (fn) => { try { fn(); return null; } catch (e) { return e.message; } };
    return {
      start: message(() => actor.start()),
      endAnimation: message(() => actor.endAnimation())
    };
  });
  expect(result).toEqual({ start: 'Override me', endAnimation: 'Override me' });
});

test('setElements keeps the elements the actor animates', async ({ page }) => {
  const same = await page.evaluate(() => {
    const actor = new Actor();
    const container = $('#contact');
    actor.setElements({ container: container });
    return actor.els.container === container;
  });
  expect(same).toBe(true);
});

test('runAnimation resolves once its time has passed (scaled by the speed)', async ({ page }) => {
  const result = await page.evaluate(() => new Promise((resolve) => {
    isAnimating = true;
    let ran = false;
    const started = performance.now();
    new Actor().runAnimation(() => { ran = true; }, 400)
      .then(() => resolve({ ran, state: 'resolved', ms: performance.now() - started, expected: scaleTime(400) }),
            () => resolve({ ran, state: 'rejected' }));
  }));
  expect(result.ran).toBe(true);
  expect(result.state).toBe('resolved');
  expect(result.ms).toBeGreaterThanOrEqual(result.expected - 20);
});

test('animations are rejected once the scene has been stopped', async ({ page }) => {
  const state = await page.evaluate(() => new Promise((resolve) => {
    isAnimating = false; // what a scene's endAnimation / skip does
    new Actor().runAnimation(() => {}, 100).then(() => resolve('resolved'), () => resolve('rejected'));
  }));
  expect(state).toBe('rejected');
});

test('runCSSAnimation waits for the CSS animation to end', async ({ page }) => {
  const result = await page.evaluate(() => new Promise((resolve) => {
    const style = document.createElement('style');
    style.textContent = '@keyframes test-spin { to { transform: rotate(90deg); } } .test-spin { animation: test-spin 300ms; }';
    document.head.appendChild(style);
    const $box = $('<div style="width:10px;height:10px"></div>').appendTo('body');
    isAnimating = true;
    const started = performance.now();
    new Actor().runCSSAnimation(() => $box.addClass('test-spin'), null)
      .then(() => resolve({ state: 'resolved', ms: performance.now() - started }),
            () => resolve({ state: 'rejected' }));
  }));
  expect(result.state).toBe('resolved');
  expect(result.ms).toBeGreaterThanOrEqual(280);
});
