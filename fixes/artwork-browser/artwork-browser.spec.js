const { test: base, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

// Reviewed inventory for this draft; do not derive the expected results from the UI's filter code.
const inventory = {
  creatures: ['Alien Piece', 'Horned Skull', 'Circular Creature', 'Dragon Study', 'Armoured Creature', 'Dragon Form', 'Creature Sketch', 'Tonberry with Lantern'],
  figures: ['Mystical Warrior with Ram Skull', 'Checkerboard Portrait', 'Double Vision', 'Floral Figure'],
  symbols: ['The Eye', 'Chromatic Eye', 'Geometric Crest'],
  koi: ['Koi', 'Koi in Colour'],
  ai: ['Lightning & Odin', 'Xenomorph, Queen & Egg'],
};
const allTitles = Object.values(inventory).flat();
const cards = page => page.locator('#artList .art-entry');
const pins = page => page.locator('#mapPins .map-pin');
const dialog = page => page.getByRole('dialog');
const chooseCategory = (page, category) => page.locator(`#filters [data-category="${category}"]`).click();
const map = page => page.getByRole('button', { name: 'Map', exact: true }).click();
const list = page => page.getByRole('button', { name: 'List', exact: true }).click();
const sorted = values => [...values].sort();

const test = base.extend({
  diagnostics: [async ({ page, baseURL }, use, info) => {
    const errors = [];
    const external = [];
    const origin = new URL(baseURL).origin;
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === origin || url.protocol === 'data:') return route.continue();
      external.push(url.origin + url.pathname);
      return route.abort();
    });
    await use();
    if (errors.length || external.length) {
      await info.attach('draft-diagnostics.json', { body: JSON.stringify({ errors, external }, null, 2), contentType: 'application/json' });
    }
    expect(errors, 'Unexpected application console/runtime errors').toEqual([]);
    expect(external, 'The standalone draft must not request production or third-party resources').toEqual([]);
  }, { auto: true }],
});

test.beforeEach(async ({ page }) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'The Moonlit Atlas', exact: true })).toBeVisible();
  await expect(page.locator('#resultsCount')).toHaveText('19 of 19 artworks shown');
});

test.describe('Artwork browser draft @artwork-draft', () => {
  test('ADB-01 list contains all 19 unique artworks and every thumbnail loads', async ({ page }) => {
    await expect(cards(page)).toHaveCount(19);
    expect(sorted(await cards(page).locator('h2').allTextContents())).toEqual(sorted(allTitles));
    const hrefs = await cards(page).evaluateAll(links => links.map(link => link.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(19);
    for (const image of await cards(page).locator('img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
      await expect(image).toHaveCSS('object-fit', 'contain');
    }
    await expect(cards(page).filter({ hasText: 'Generated art' })).toHaveCount(2);
    await expect(cards(page).filter({ hasText: 'Original artwork' })).toHaveCount(17);
  });

  test('ADB-02 each category has the reviewed membership and correct count', async ({ page }) => {
    for (const [category, titles] of Object.entries(inventory)) {
      await chooseCategory(page, category);
      await expect(cards(page)).toHaveCount(titles.length);
      expect(sorted(await cards(page).locator('h2').allTextContents())).toEqual(sorted(titles));
      await expect(page.locator('#resultsCount')).toHaveText(`${titles.length} of 19 artworks shown`);
      await expect(page.locator(`[data-category="${category}"]`)).toHaveAttribute('aria-pressed', 'true');
    }
    await chooseCategory(page, 'all');
    await expect(cards(page)).toHaveCount(19);
  });

  test('ADB-03 title searches ignore case and surrounding whitespace', async ({ page }) => {
    for (const query of ['Koi', 'kOi', '  KOI  ']) {
      await page.getByRole('searchbox').fill(query);
      expect(sorted(await cards(page).locator('h2').allTextContents())).toEqual(sorted(inventory.koi));
      await expect(page.locator('#resultsCount')).toHaveText('2 of 19 artworks shown');
    }
  });

  test('ADB-04 category and search intersect without showing unrelated artwork', async ({ page }) => {
    await chooseCategory(page, 'creatures');
    await page.getByRole('searchbox').fill('dragon');
    expect(sorted(await cards(page).locator('h2').allTextContents())).toEqual(['Dragon Form', 'Dragon Study']);
    await chooseCategory(page, 'koi');
    await expect(page.locator('#emptyState')).toBeVisible();
    await expect(page.locator('#resultsCount')).toHaveText('0 of 19 artworks shown');
  });

  test('ADB-05 no-match and reset recover in both views with no duplicated notes', async ({ page }) => {
    for (const view of ['list', 'map']) {
      if (view === 'map') await map(page);
      await page.getByRole('searchbox').fill('qa-no-matching-artwork');
      await expect(page.locator('#emptyState')).toBeVisible();
      await expect(page.locator('#collectionFootnote')).toBeVisible();
      await page.getByRole('button', { name: 'Show all artwork', exact: true }).click();
      await expect(page.getByRole('searchbox')).toHaveValue('');
      await expect(page.locator('#emptyState')).toBeHidden();
      await expect(page.locator('#resultsCount')).toHaveText('19 of 19 artworks shown');
      await expect(page.locator('#collectionFootnote')).toHaveCount(1);
      await expect(page.locator('#collectionFootnote')).toBeVisible();
    }
  });

  test('ADB-06 changing views preserves category, query and results', async ({ page }) => {
    await chooseCategory(page, 'creatures');
    await page.getByRole('searchbox').fill('dragon');
    for (let repeat = 0; repeat < 3; repeat++) {
      await map(page);
      await expect(pins(page)).toHaveCount(2);
      expect(sorted(await pins(page).evaluateAll(links => links.map(link => link.getAttribute('aria-label'))))).toEqual(['View Dragon Form', 'View Dragon Study']);
      await expect(page.locator('#mapView')).toBeVisible();
      await list(page);
      await expect(cards(page)).toHaveCount(2);
      await expect(page.getByRole('searchbox')).toHaveValue('dragon');
      await expect(page.locator('[data-category="creatures"]')).toHaveAttribute('aria-pressed', 'true');
    }
  });

  test('ADB-07 map locations expose matching previews for hover or keyboard focus', async ({ page, isMobile }) => {
    await map(page);
    const marker = page.locator('#mapPins [data-artwork="koi-in-colour"]');
    if (isMobile) await marker.focus(); else await marker.hover();
    await expect(page.locator('#mapPreview h2')).toHaveText('Koi in Colour');
    await expect(page.locator('#mapPreview a')).toHaveAttribute('href', '#artwork-koi-in-colour');
    await expect.poll(() => page.locator('#mapPreview img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  });

  test('ADB-08 mouse or touch on a location opens the matching artwork', async ({ page, hasTouch }) => {
    await map(page);
    const marker = page.locator('#mapPins [data-artwork="koi"]');
    if (hasTouch) await marker.tap(); else await marker.click();
    await expect(dialog(page)).toBeVisible();
    await expect(page.locator('#detailTitle')).toHaveText('Koi');
    await expect(page).toHaveURL(/#artwork-koi$/);
  });

  for (const example of [
    { slug: 'koi', title: 'Koi', type: 'Original artwork', note: 'Draft fields' },
    { slug: 'tonberry-with-lantern', title: 'Tonberry with Lantern', type: 'Original artwork', note: 'Suggested draft notes' },
    { slug: 'lightning-and-odin', title: 'Lightning & Odin', type: 'Generated art', note: 'Draft fields' },
  ]) {
    test(`ADB-09 detail presents ${example.title} with image, metadata fields and draft status`, async ({ page }) => {
      await page.locator(`#artList [data-artwork="${example.slug}"]`).click();
      await expect(page.locator('#detailTitle')).toHaveText(example.title);
      await expect(page.locator('#detailCategory')).toContainText(example.type);
      await expect(page.locator('#draftNote')).toContainText(example.note);
      await expect(page.locator('.art-facts dt')).toHaveText(['Medium', 'Technique', 'Artistic inspiration']);
      for (const field of ['#detailMedium', '#detailTechnique', '#detailInspiration']) await expect(page.locator(field)).not.toHaveText('');
      await expect.poll(() => page.locator('#detailImage').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
      await expect(page.locator('#detailImage')).toHaveCSS('object-fit', 'contain');
    });
  }

  test('ADB-10 X, back-to-collection and Escape close and restore list focus', async ({ page }) => {
    const link = page.locator('#artList [data-artwork="koi"]');
    for (const method of ['x', 'back', 'escape']) {
      await link.click();
      await expect(dialog(page)).toBeVisible();
      if (method === 'x') await page.getByRole('button', { name: 'Close artwork', exact: true }).click();
      if (method === 'back') await page.getByRole('button', { name: 'Back to the collection', exact: true }).click();
      if (method === 'escape') await page.keyboard.press('Escape');
      await expect(dialog(page)).toBeHidden();
      await expect(link).toBeFocused();
      expect(new URL(page.url()).hash).toBe('');
    }
  });

  test('ADB-11 keyboard focus stays in the modal and Escape returns to the selected artwork', async ({ page }, info) => {
    const link = page.locator('#artList [data-artwork="koi"]');
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#closeDialog')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await info.attach('reverse-tab-focus.json', {
      body: JSON.stringify(await page.evaluate(() => ({
        activeTag: document.activeElement?.tagName,
        activeId: document.activeElement?.id,
        modalContainsFocus: document.getElementById('artworkDialog').contains(document.activeElement),
      })), null, 2),
      contentType: 'application/json',
    });
    // A native scrollable dialog can itself receive focus in Firefox.
    // Assert containment, rather than assuming a particular last tab stop.
    expect(await dialog(page).evaluate(el => el.contains(document.activeElement))).toBe(true);
    for (let tab = 0; tab < 8; tab++) {
      await page.keyboard.press('Tab');
      expect(await dialog(page).evaluate(el => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(link).toBeFocused();
  });

  test('ADB-12 direct artwork anchors survive reload and close without leaving the draft', async ({ page }) => {
    for (const [slug, title] of [['koi', 'Koi'], ['lightning-and-odin', 'Lightning & Odin'], ['ko%69', 'Koi']]) {
      await page.goto('/#artwork-' + slug);
      await expect(page.locator('#detailTitle')).toHaveText(title);
      await expect(dialog(page)).toBeVisible();
      await page.reload();
      await expect(page.locator('#detailTitle')).toHaveText(title);
      await expect(dialog(page)).toBeVisible();
      await page.locator('#closeDialog').click();
      expect(new URL(page.url()).hash).toBe('');
      await expect(page.getByRole('searchbox')).toBeVisible();
    }
  });

  test('ADB-13 browser back and forward restore the artwork route correctly', async ({ page }) => {
    await page.locator('#artList [data-artwork="koi"]').click();
    await expect(dialog(page)).toBeVisible();
    await page.goBack();
    await expect(dialog(page)).toBeHidden();
    await page.goForward();
    await expect(dialog(page)).toBeVisible();
    await expect(page.locator('#detailTitle')).toHaveText('Koi');
  });

  test('ADB-14 proposed share link is exact and copy gives a usable result or selected fallback', async ({ page, context, browserName }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.locator('#artList [data-artwork="koi"]').click();
    const expected = 'https://bysightalone.blog/art/#artwork-koi';
    await expect(page.getByRole('textbox', { name: 'Proposed artwork link' })).toHaveValue(expected);
    await expect(page.locator('.share-block')).toContainText('It is not live yet.');
    await page.getByRole('button', { name: 'Copy proposed link', exact: true }).click();
    await expect(page.locator('#copyStatus')).toHaveText(/^(Proposed link copied\. It is not live yet\.|Select and copy the proposed link above\.)$/);
    if (browserName === 'chromium') {
      await expect(page.locator('#copyStatus')).toHaveText('Proposed link copied. It is not live yet.');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
    }
    if ((await page.locator('#copyStatus').textContent()).startsWith('Select')) {
      const selected = await page.locator('#shareLink').evaluate(input => input.value.slice(input.selectionStart, input.selectionEnd));
      expect(selected).toBe(expected);
      await expect(page.locator('#shareLink')).toBeFocused();
    }
  });

  test('ADB-15 each palette changes the map and UI without breaking image proportions', async ({ page }) => {
    await map(page);
    const maps = new Set();
    const colours = new Set();
    for (const palette of ['blue', 'red', 'green']) {
      await page.getByRole('button', { name: `${palette[0].toUpperCase() + palette.slice(1)} theme`, exact: true }).click();
      await expect(page.locator('body')).toHaveAttribute('data-palette', palette);
      await expect.poll(() => page.locator('#mapImage').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
      maps.add(await page.locator('#mapImage').getAttribute('src'));
      colours.add(await page.locator('.prototype').evaluate(el => getComputedStyle(el).backgroundColor));
      await expect(page.locator('#mapImage')).toHaveCSS('object-fit', 'contain');
      const ratio = await page.locator('#mapImage').evaluate(img => img.naturalWidth / img.naturalHeight);
      expect(ratio).toBeCloseTo(1.5, 2);
    }
    expect(maps.size).toBe(3);
    expect(colours.size).toBe(3);
  });

  test('ADB-16 hover instruction and collection note centre beneath the map at responsive widths', async ({ page }) => {
    await map(page);
    for (const width of [320, 393, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const geometry = await page.evaluate(() => {
        const map = document.querySelector('.map-scene').getBoundingClientRect();
        const instruction = document.getElementById('mapInstructions').getBoundingClientRect();
        const note = document.getElementById('collectionFootnote').getBoundingClientRect();
        return { mapX: map.x + map.width / 2, instructionX: instruction.x + instruction.width / 2, noteX: note.x + note.width / 2, instructionBelow: instruction.top >= map.bottom, noteBelow: note.top >= instruction.bottom };
      });
      expect(Math.abs(geometry.mapX - geometry.instructionX)).toBeLessThanOrEqual(1);
      expect(Math.abs(geometry.mapX - geometry.noteX)).toBeLessThanOrEqual(1);
      expect(geometry.instructionBelow).toBe(true);
      expect(geometry.noteBelow).toBe(true);
      await expect(page.locator('#collectionFootnote')).toBeVisible();
    }
  });

  test('ADB-17 A world of your own is smaller on mobile while the intro remains readable', async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 851 });
    await expect(page.locator('.collection-head .eyebrow')).toHaveCSS('font-size', '12px');
    await expect(page.locator('.collection-head p:not(.eyebrow)')).toHaveCSS('font-size', '16px');
    await page.setViewportSize({ width: 600, height: 900 });
    await expect(page.locator('.collection-head .eyebrow')).toHaveCSS('font-size', '13px');
  });

  test('ADB-18 list, map and long-title detail fit a 320px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    for (const view of ['list', 'map']) {
      if (view === 'map') await map(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      expect(await page.locator('#prototypeViewport').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
    await list(page);
    await page.locator('#artList [data-artwork="mystical-warrior-with-ram-skull"]').click();
    expect(await dialog(page).evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const close = await page.locator('#closeDialog').boundingBox();
    const bounds = await dialog(page).boundingBox();
    expect(close.x).toBeGreaterThanOrEqual(bounds.x);
    expect(close.x + close.width).toBeLessThanOrEqual(bounds.x + bounds.width);
    await page.locator('#closeDialog').click();
    await expect(dialog(page)).toBeHidden();
  });

  test('ADB-19 Phone preview switches the collection into one column without clipping', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Phone', exact: true }).click();
    await expect(page.locator('#prototypeViewport')).toHaveClass(/is-phone/);
    await expect.poll(() => page.locator('#prototypeViewport').evaluate(el => el.clientWidth)).toBeLessThanOrEqual(390);
    const layout = await page.locator('#prototypeViewport').evaluate(el => ({ width: el.clientWidth, overflow: el.scrollWidth > el.clientWidth, columns: getComputedStyle(el.querySelector('#artList')).gridTemplateColumns.split(' ').length }));
    expect(layout.width).toBeLessThanOrEqual(390);
    expect(layout.overflow).toBe(false);
    expect(layout.columns).toBe(1);
  });

  test('ADB-20 unknown artwork anchors leave the collection usable', async ({ page }) => {
    await page.goto('/#artwork-no-such-piece');
    await expect(dialog(page)).toBeHidden();
    await page.getByRole('searchbox').fill('Koi');
    await expect(cards(page)).toHaveCount(2);
  });

  test('ADB-21 malformed artwork anchors recover without runtime errors', async ({ page }) => {
    for (const fragment of ['%', '%2', '%E0%A4%A']) {
      await page.goto('/#artwork-' + fragment);
      await expect(dialog(page)).toBeHidden();
      await page.getByRole('searchbox').fill('Koi');
      await expect(cards(page)).toHaveCount(2);
      await page.locator('#artList [data-artwork="koi"]').click();
      await expect(page.locator('#detailTitle')).toHaveText('Koi');
      await expect(dialog(page)).toBeVisible();
      await page.goto('/#artwork-' + fragment);
      await expect(dialog(page)).toBeHidden();
      await expect(page.getByRole('searchbox')).toBeVisible();
    }
  });

  for (const surface of ['list', 'map', 'detail']) {
    test(`ADB-22 ${surface} passes supported automated WCAG A/AA checks`, async ({ page }, info) => {
      if (surface === 'map') await map(page);
      if (surface === 'detail') await page.locator('#artList [data-artwork="koi"]').click();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      await info.attach('accessibility-results.json', { body: JSON.stringify({ violations: results.violations, incomplete: results.incomplete }, null, 2), contentType: 'application/json' });
      expect(results.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(node => node.target) }))).toEqual([]);
    });
  }
});
