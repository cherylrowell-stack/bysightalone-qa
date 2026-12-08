const { test, expect } = require('@playwright/test');
const dialog = page => page.locator('[data-quest-dialog]');
const puzzle = page => dialog(page).locator('[data-puzzle]');
const relayCache = new Map();
test.setTimeout(90000);
test.skip(({ browserName }) => browserName !== 'chromium', 'Side quest release coverage currently targets Chromium desktop/mobile; other engines remain unverified.');

test.beforeEach(async ({ page }) => {
  // Verify the addon installed on the target site; do not inject replacement application code.
  if (process.env.SIDE_QUEST_RELAY === '1') {
    // CI environments with an outbound proxy can relay verified responses via the request context.
    await page.route('**/*', async route => {
      const request = route.request();
      const cacheable = ['stylesheet', 'script', 'image', 'font'].includes(request.resourceType());
      const key = request.url();
      const retrieve = async () => {
        const response = await route.fetch({ timeout: 45000 });
        const headers = response.headers();
        delete headers['content-encoding'];
        delete headers['content-length'];
        return { status: response.status(), headers, body: await response.body() };
      };
      if (cacheable && !relayCache.has(key)) relayCache.set(key, retrieve());
      try {
        await route.fulfill(await (cacheable ? relayCache.get(key) : retrieve()));
      } catch (error) {
        relayCache.delete(key);
        throw error;
      }
    });
  }
  await page.goto('/', { waitUntil: 'commit' });
  await expect.poll(() => page.evaluate(() => window.MoonlitSideQuest === true && typeof window.MoonlitMount === 'function'), { timeout: 30000 }).toBe(true);
  await page.locator('[data-quest-open]').click();
  await expect(dialog(page)).toBeVisible();
  await expect(puzzle(page)).not.toHaveAttribute('aria-busy', 'true', { timeout: 30000 });
});

test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

async function selectArtwork(page, source, title) {
  await page.evaluate(({ source, title }) => {
    window.MoonlitArtwork.splice(0, window.MoonlitArtwork.length, { src: source, title });
  }, { source, title });
  await dialog(page).getByRole('button', { name: 'New puzzle', exact: true }).click();
  await expect(puzzle(page)).toHaveAccessibleName('Sliding puzzle: ' + title);
  await expect(puzzle(page)).not.toHaveAttribute('aria-busy', 'true', { timeout: 30000 });
}

test('@sidequest larger artwork and controls, light blue frame and close button fit the viewport', async ({ page, isMobile }, testInfo) => {
  await selectArtwork(page, new URL('/wp-content/themes/bysightalone-moonlit/assets/images/art-8.webp', page.url()).href, 'Geometric Crest');
  await expect(dialog(page).locator('.signal-chip')).toHaveCount(0);
  const metrics = await dialog(page).evaluate(el => {
    const panel = el.querySelector('.signal-panel');
    const close = el.querySelector('.quest-close');
    const board = el.querySelector('[data-puzzle]');
    const rect = panel.getBoundingClientRect();
    const x = close.getBoundingClientRect();
    return {
      width: rect.width, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom,
      screenWidth: innerWidth, screenHeight: innerHeight,
      padding: parseFloat(getComputedStyle(panel).paddingLeft),
      inset: rect.right - x.right, hitArea: x.width,
      title: getComputedStyle(el.querySelector('.signal-heading')).color,
      close: getComputedStyle(close).color,
      frame: getComputedStyle(board).borderTopColor,
      gaps: getComputedStyle(board).backgroundColor,
      moves: parseFloat(getComputedStyle(el.querySelector('[data-puzzle-status]')).fontSize),
      headingSize: parseFloat(getComputedStyle(el.querySelector('.signal-heading')).fontSize),
      descriptionSize: parseFloat(getComputedStyle(el.querySelector('.signal-panel > p')).fontSize),
      shuffleSize: parseFloat(getComputedStyle(el.querySelector('.puzzle-shuffle')).fontSize),
      shuffleHeight: el.querySelector('.puzzle-shuffle').getBoundingClientRect().height,
      helpSize: parseFloat(getComputedStyle(el.querySelector('.puzzle-help summary')).fontSize),
      boardWidth: board.getBoundingClientRect().width,
    };
  });
  expect(metrics.left).toBeGreaterThanOrEqual(15);
  expect(metrics.right).toBeLessThanOrEqual(metrics.screenWidth - 15);
  expect(metrics.top).toBeGreaterThanOrEqual(15);
  expect(metrics.bottom).toBeLessThanOrEqual(metrics.screenHeight - 15);
  expect(metrics.inset).toBeGreaterThanOrEqual(12);
  expect(metrics.hitArea).toBe(44);
  expect(metrics.close).toBe(metrics.title);
  expect(metrics.frame).toBe('rgb(165, 186, 213)');
  expect(metrics.gaps).toBe('rgb(112, 134, 162)');
  expect(metrics.moves).toBe(14);
  expect(metrics.descriptionSize).toBe(14);
  expect(metrics.shuffleSize).toBe(12);
  expect(metrics.shuffleHeight).toBeGreaterThanOrEqual(40);
  expect(metrics.helpSize).toBe(13);
  if (!isMobile) {
    expect(metrics.width).toBeCloseTo(410 + 2 * 96 / 2.54, 0);
    expect(metrics.padding).toBe(28);
    expect(metrics.headingSize).toBe(30);
    expect(metrics.boardWidth).toBeGreaterThanOrEqual(400);
  }
  await testInfo.attach('live appearance', { body: await page.screenshot(), contentType: 'image/png' });
});

test('@sidequest portrait and landscape originals keep their proportions through solve and shuffle', async ({ page }) => {
  const art = '/wp-content/themes/bysightalone-moonlit/assets/images/';
  for (const [file, title, portrait] of [['art-9.webp', 'Dragon Study', true], ['art-8.webp', 'Geometric Crest', false]]) {
    const source = new URL(art + file, page.url()).href;
    await selectArtwork(page, source, title);
    const original = await page.evaluate(src => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = reject;
      img.src = src;
    }), source);
    expect(original.height > original.width).toBe(portrait);
    const rect = await puzzle(page).boundingBox();
    expect(rect.width / rect.height).toBeCloseTo(original.width / original.height, 2);
    await expect(puzzle(page).locator('button')).toHaveCount(8);
    const tile = await puzzle(page).locator('button').first().boundingBox();
    // Subtract the board's two 1px borders, two 3px paddings and two 3px gaps.
    expect(tile.width / tile.height).toBeCloseTo((rect.width - 14) / (rect.height - 14), 2);
    await dialog(page).locator('summary').click();
    await dialog(page).getByRole('button', { name: 'Show the complete image' }).click();
    await expect(puzzle(page)).toHaveClass(/puzzle-complete/);
    const solved = await puzzle(page).boundingBox();
    expect(solved.width / solved.height).toBeCloseTo(original.width / original.height, 2);
    await dialog(page).locator('summary').click();
  }
});

test('@sidequest tile moves, help disclosure and close keyboard controls still work', async ({ page, isMobile, hasTouch }) => {
  const empty = await puzzle(page).locator('.puzzle-empty').evaluate(el => [...el.parentElement.children].indexOf(el));
  const neighbor = [empty - 3, empty + 3, empty - 1, empty + 1].find(index =>
    index >= 0 && index < 9 && Math.abs(Math.floor(index / 3) - Math.floor(empty / 3)) + Math.abs(index % 3 - empty % 3) === 1);
  const tile = puzzle(page).locator('.puzzle-tile, .puzzle-empty').nth(neighbor);
  if (hasTouch) await tile.tap(); else await tile.click();
  await expect(dialog(page).locator('[data-puzzle-status]')).toContainText('1 move');
  const help = dialog(page).locator('summary');
  if (!isMobile) {
    await help.hover();
    await expect.poll(() => help.evaluate(el => getComputedStyle(el).textShadow)).not.toBe('none');
    const close = dialog(page).locator('.quest-close');
    await close.hover();
    await expect.poll(() => close.evaluate(el => getComputedStyle(el).textShadow)).not.toBe('none');
    expect(await close.evaluate(el => getComputedStyle(el).boxShadow)).toBe('none');
  }
  await help.click();
  await expect(dialog(page).getByRole('button', { name: 'Show the complete image' })).toBeVisible();
  await dialog(page).locator('.quest-close').click();
  await expect(dialog(page)).toBeHidden();
  await expect(page.locator('[data-quest-open]')).toBeFocused();
  await page.locator('[data-quest-open]').click();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
});

test('@sidequest returning home mounts one working puzzle and a short viewport stays scrollable', async ({ page }) => {
  const homeURL = new URL('/', page.url()).href;
  await dialog(page).locator('.quest-close').click();
  await page.locator('.path-art').click();
  await expect(page).toHaveURL(/\/art\/$/, { timeout: 30000 });
  await page.getByRole('banner').getByRole('link', { name: 'bysightalone', exact: true }).click();
  await expect(page).toHaveURL(homeURL, { timeout: 30000 });
  await page.locator('[data-quest-open]').click();
  await expect(dialog(page)).toHaveCount(1);
  await expect(dialog(page).locator('.signal-chip')).toHaveCount(0);
  await expect(puzzle(page)).not.toHaveAttribute('aria-busy', 'true');
  expect(await puzzle(page).evaluate(el => parseFloat(el.style.getPropertyValue('--quest-art-ratio')))).toBeGreaterThan(0);
  await page.setViewportSize({ width: 844, height: 390 });
  const panel = dialog(page).locator('.signal-panel');
  const bounds = await panel.boundingBox();
  expect(bounds.y).toBeGreaterThanOrEqual(15);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(375);
  await dialog(page).locator('summary').click();
  await dialog(page).getByRole('button', { name: 'Show the complete image' }).click();
  await expect(puzzle(page)).toHaveClass(/puzzle-complete/);
});

test('@sidequest a late image load cannot apply the previous artwork proportions', async ({ page }) => {
  let release;
  const waiting = new Promise(resolve => { release = resolve; });
  await page.route('**/side-quest-slow.svg', async route => {
    await waiting;
    await route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="800"/>' });
  });
  await page.route('**/side-quest-fast.svg', route => route.fulfill({
    contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="200"/>',
  }));
  const setSource = source => page.evaluate(source => {
    document.querySelector('[data-puzzle]').style.setProperty('--puzzle-image', `url("${source}")`);
  }, source);
  await setSource('/side-quest-slow.svg');
  await expect(puzzle(page)).toHaveAttribute('aria-busy', 'true');
  await setSource('/side-quest-fast.svg');
  await expect(puzzle(page)).not.toHaveAttribute('aria-busy', 'true');
  const oldImageLoaded = page.evaluate(src => new Promise((resolve, reject) => {
    const probe = new Image();
    probe.onload = () => resolve(probe.naturalWidth / probe.naturalHeight);
    probe.onerror = () => reject(new Error('The delayed image fixture did not load.'));
    probe.src = src;
  }), new URL('/side-quest-slow.svg', page.url()).href);
  release();
  expect(await oldImageLoaded).toBe(0.25);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect.poll(() => puzzle(page).evaluate(el => Number(el.style.getPropertyValue('--quest-art-ratio')))).toBe(4);
});

