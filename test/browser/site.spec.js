// The whole site, as a visitor sees it (run at ?speed=10 to keep it quick).
const { test, expect, waitForScene } = require('./fixtures');

test('plays every scene in order: card, experience, skills, labs, education', async ({ page }) => {
  await page.goto('/?speed=10');
  await waitForScene(page, 'card');
  await expect(page.locator('#profile-list > .activity > p')).toHaveText('Web Application Developer');

  const pages = [[1, 'experience'], [2, 'skills'], [3, 'labs'], [4, 'education']];
  for (const [number, scene] of pages) {
    await page.locator('.next-article[data-article="' + number + '"]').click();
    await waitForScene(page, scene);
    const height = await page.evaluate(() => window.innerHeight);
    await expect.poll(() => page.evaluate(() => Math.round($(window).scrollTop())), { message: scene + ' scrolled into view' })
      .toBe(number * height);
  }

  // What each scene leaves on screen.
  await expect(page.locator('#my-timeline .vco-storyjs')).toHaveCount(1);
  await expect(page.locator('.skills-content')).toHaveCSS('opacity', '1');
  for (const card of ['.labs-space-traveller', '.labs-trends', '.labs-medilo', '.labs-youtube', '.section-utn', '.section-cambridge']) {
    await expect(page.locator(card), card).toHaveCSS('opacity', '1');
  }
  // Education is the last page: no arrow further down.
  await expect(page.locator('.next-article[data-article="5"]')).toHaveCount(0);
});

test('animation speed: default 2, ?speed= overrides it, invalid values fall back', async ({ openStage, page }) => {
  await openStage();
  expect(await page.evaluate(() => animationSpeed)).toBe(2);
  await openStage('?speed=4');
  expect(await page.evaluate(() => animationSpeed)).toBe(4);
  await openStage('?speed=fast');
  expect(await page.evaluate(() => animationSpeed)).toBe(2);
});

test('labs: the four cards fit in the section without a scrollbar', async ({ page }) => {
  await page.goto('/?speed=10');
  await waitForScene(page, 'card');
  // Jump straight to labs: mark the pages before it as seen and use the
  // skills page's arrow (not on screen from here, hence dispatchEvent).
  await page.evaluate(() => { alreadyAnimated.push('experience', 'skills'); });
  await page.locator('.next-article[data-article="3"]').dispatchEvent('click');
  await waitForScene(page, 'labs');
  const fit = await page.evaluate(() => {
    const list = document.querySelector('#labs .labs-list');
    return {
      listScrolls: list.scrollHeight > list.clientHeight + 1,
      sectionScrolls: (() => { const s = document.querySelector('#labs'); return s.scrollHeight > s.clientHeight + 1; })(),
      clipped: [...list.querySelectorAll('.lab-content')]
        .filter((card) => card.scrollHeight > card.clientHeight + 1 || card.scrollWidth > card.clientWidth + 1)
        .map((card) => card.className)
    };
  });
  expect(fit).toEqual({ listScrolls: false, sectionScrolls: false, clipped: [] });
  await expect(page.locator('.labs-medilo iframe')).toHaveAttribute('src', 'https://www.youtube.com/embed/vluBliVu29U');
});

test('contact card shows LinkedIn, GitHub and X (no Facebook, no Twitter)', async ({ page }) => {
  await page.goto('/?speed=10');
  await waitForScene(page, 'card');
  const icons = page.locator('.profile-icon-contact a > span');
  await expect(icons).toHaveCount(3);
  await expect(page.locator('.profile-icon-contact .linkedin')).toHaveCSS('opacity', '1');
  await expect(page.locator('.profile-icon-contact .git-small')).toHaveCSS('opacity', '1');
  await expect(page.locator('.profile-icon-contact .x-social')).toHaveCSS('opacity', '1');
  await expect(page.locator('.profile-icon-contact .facebook, .profile-icon-contact .twitter')).toHaveCount(0);
});
