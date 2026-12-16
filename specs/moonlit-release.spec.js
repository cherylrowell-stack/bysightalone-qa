const { test, expect } = require('@playwright/test');
const relayCache = new Map();
let posts;
let newest;
test.setTimeout(120000);
test.skip(({ browserName }) => browserName === 'webkit', 'This release component has been validated in Chromium and Firefox; WebKit remains separate coverage.');

test.beforeAll(async ({ request }) => {
    const response = await request.get('/wp-json/wp/v2/posts', { params: {
        per_page: 100, orderby: 'date', order: 'desc', _fields: 'id,title,date,link,content.protected', _snapshot: Date.now(),
    } });
    expect(response.ok(), 'Published-post inventory must be available').toBe(true);
    posts = (await response.json()).filter(post => !post.content?.protected);
    expect(posts.length).toBeGreaterThan(0);
    newest = posts[0];
});

test.beforeEach(async ({ page }) => {
    // Optional trusted transport relay only: response bytes are not replaced with candidate code.
    if (process.env.MOONLIT_RELAY !== '1') return;
    await page.route('**/*', async route => {
        const request = route.request();
        const key = request.url();
        const cacheable = ['stylesheet', 'script', 'image', 'font'].includes(request.resourceType());
        const retrieve = async () => {
            const response = await route.fetch({ timeout: 60000, maxRetries: 2 });
            const headers = response.headers();
            delete headers['content-encoding']; delete headers['content-length'];
            return { status: response.status(), headers, body: await response.body() };
        };
        if (cacheable && !relayCache.has(key)) relayCache.set(key, retrieve());
        try { await route.fulfill(await (cacheable ? relayCache.get(key) : retrieve())); }
        catch (error) { relayCache.delete(key); throw error; }
    });
});
test.afterEach(async ({ page }) => page.unrouteAll({ behavior: 'ignoreErrors' }));

async function home(page) {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.moonlit-latest-article')).toHaveCount(1);
}

test('@moonlit Latest article title, publication date and link survive article navigation and return', async ({ page }) => {
    await home(page);
    const panel = page.locator('.moonlit-latest-article');
    await expect(panel).toHaveAttribute('href', newest.link);
    const title = await page.evaluate(html => { const el = document.createElement('div'); el.innerHTML = html; return el.textContent; }, newest.title.rendered);
    await expect(panel.locator('.moonlit-latest-title')).toHaveText(title);
    const published = panel.locator('time');
    expect((await published.getAttribute('datetime')).slice(0, 10)).toBe(newest.date.slice(0, 10));
    await expect(published).toContainText(new Date(newest.date + 'Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
    await panel.click();
    await expect(page).toHaveURL(newest.link);
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.locator('.moonlit-latest-article')).toHaveCount(0);
    await page.locator('.site-header .brand').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.moonlit-latest-article')).toHaveCount(1);
});

test('@moonlit Hero footer centres scroll text and keeps article, copy and side quest separate', async ({ page, isMobile }, testInfo) => {
    await home(page);
    const sizes = isMobile ? [{ width: 393, height: 851 }, { width: 320, height: 740 }] : [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }];
    for (const size of sizes) {
        await page.setViewportSize(size);
        const m = await page.evaluate(() => {
            const box = selector => document.querySelector(selector).getBoundingClientRect().toJSON();
            return { panel: box('.moonlit-latest-article'), scroll: box('[data-latest-article-row] > span'), quest: box('[data-quest-open]'), hero: box('.kingdom-hero'), copy: box('.hero-copy'), width: innerWidth, docWidth: document.documentElement.scrollWidth };
        });
        expect(Math.abs(m.scroll.x + m.scroll.width / 2 - m.width / 2), JSON.stringify(size)).toBeLessThanOrEqual(2);
        expect(m.panel.left).toBeGreaterThanOrEqual(16);
        expect(m.panel.right).toBeLessThanOrEqual(m.width - 16);
        expect(m.panel.top, JSON.stringify(size)).toBeGreaterThanOrEqual(m.copy.bottom + (size.width <= 680 ? 64 : 8));
        expect(m.panel.bottom).toBeLessThanOrEqual(m.hero.bottom);
        expect(m.quest.bottom).toBeLessThanOrEqual(m.hero.bottom);
        expect(m.docWidth).toBeLessThanOrEqual(m.width);
        for (const b of [m.scroll, m.quest]) {
            const overlap = m.panel.left < b.right && m.panel.right > b.left && m.panel.top < b.bottom && m.panel.bottom > b.top;
            expect(overlap).toBe(false);
        }
    }
    await page.setViewportSize(isMobile ? { width: 393, height: 851 } : { width: 1440, height: 900 });
    await testInfo.attach('hero draft', { body: await page.locator('.kingdom-hero').screenshot(), contentType: 'image/png' });
});

test('@moonlit Sparkle is decorative, focus remains clear and all palettes respect reduced motion', async ({ page, isMobile }) => {
    await home(page);
    const panel = page.locator('.moonlit-latest-article');
    await expect(panel.locator('.moonlit-latest-sparkle')).toHaveCount(1);
    const sparkle = panel.locator('.moonlit-latest-sparkle');
    expect(await sparkle.evaluate(el => { const a = el.getBoundingClientRect(), b = el.parentElement.getBoundingClientRect(); return a.top - b.top < 20 && b.right - a.right < 20; })).toBe(true);
    for (const star of await panel.locator('.moonlit-latest-sparkle').all()) await expect(star).toHaveAttribute('aria-hidden', 'true');
    await expect(panel.locator('.moonlit-latest-sparkle').first()).toHaveCSS('animation-name', 'moonlit-article-twinkle');
    if (!isMobile) {
        const before = await panel.evaluate(el => getComputedStyle(el).boxShadow);
        await panel.hover();
        await expect.poll(() => panel.evaluate(el => getComputedStyle(el).boxShadow)).not.toBe(before);
    }
    await page.keyboard.press('Tab');
    await panel.focus();
    await expect(panel).toBeFocused();
    expect(await panel.evaluate(el => parseFloat(getComputedStyle(el).outlineWidth))).toBeGreaterThanOrEqual(2);
    const colours = [];
    for (const colour of ['red', 'green', 'blue']) {
        await page.getByRole('button', { name: colour + ' colour theme', exact: true }).click();
        await expect(page.locator('html')).toHaveAttribute('data-palette', colour);
        colours.push(await panel.evaluate(el => getComputedStyle(el).backgroundImage));
    }
    expect(new Set(colours).size).toBe(3);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const star of await panel.locator('.moonlit-latest-sparkle').all()) await expect(star).toHaveCSS('animation-name', 'none');
});

test('@moonlit Explore more writing or poetry is centred on every published article', async ({ page }, testInfo) => {
    test.setTimeout(240000);
    expect(posts.length).toBeGreaterThan(0);
    await testInfo.attach('published article inventory', { body: JSON.stringify(posts.map(post => ({ id: post.id, url: post.link }))), contentType: 'application/json' });
    for (const post of posts) {
        await page.goto(post.link, { waitUntil: 'domcontentloaded' });
        const cta = page.locator('.single-reading > .wrap > a.text-link');
        await expect(cta).toHaveCount(1);
        await expect(cta).toHaveText(/Explore more (writing|poetry)/);
        const m = await cta.evaluate(el => { const r = el.getBoundingClientRect(); return { centre: r.x + r.width / 2, width: innerWidth, docWidth: document.documentElement.scrollWidth, left: r.left, right: r.right }; });
        expect(Math.abs(m.centre - m.width / 2), post.link).toBeLessThanOrEqual(2);
        expect(m.left).toBeGreaterThanOrEqual(0);
        expect(m.right).toBeLessThanOrEqual(m.width);
        expect(m.docWidth).toBeLessThanOrEqual(m.width);
    }
    await testInfo.attach('article return CTA', { body: await page.locator('.single-reading > .wrap > a.text-link').screenshot(), contentType: 'image/png' });
});

test('@moonlit Apps and Tools banner matches sibling hero height at desktop and phone widths', async ({ page, isMobile }, testInfo) => {
    await page.goto('/apps-tools/', { waitUntil: 'domcontentloaded' });
    const sizes = isMobile ? [393, 320] : [1440, 1024, 768];
    for (const width of sizes) {
        await page.setViewportSize({ width, height: 900 });
        const metrics = await page.locator('#content > .page-hero').evaluate(hero => {
            const box = hero.getBoundingClientRect();
            const title = hero.querySelector('h1').getBoundingClientRect();
            return { height: box.height, left: box.left, right: box.right, top: box.top, bottom: box.bottom, title: title.toJSON(), width: innerWidth, docWidth: document.documentElement.scrollWidth };
        });
        expect(Math.abs(metrics.height - Math.max(340, Math.min(width * .38, 480)))).toBeLessThanOrEqual(1);
        expect(metrics.left).toBe(0);
        expect(metrics.right).toBe(width);
        expect(metrics.title.top).toBeGreaterThan(metrics.top);
        expect(metrics.title.bottom).toBeLessThan(metrics.bottom);
        expect(metrics.title.left).toBeGreaterThanOrEqual(20);
        expect(metrics.title.right).toBeLessThanOrEqual(width - 20);
        expect(metrics.docWidth).toBeLessThanOrEqual(width);
    }
    await page.setViewportSize({ width: isMobile ? 393 : 1440, height: 900 });
    const toolsHeight = await page.locator('#content > .page-hero').evaluate(el => el.getBoundingClientRect().height);
    await testInfo.attach('Apps and Tools draft banner', { body: await page.locator('#content > .page-hero').screenshot(), contentType: 'image/png' });
    await testInfo.attach('Apps and Tools CTA', { body: await page.locator('.generator-link').first().screenshot(), contentType: 'image/png' });
    await page.goto('/writing/', { waitUntil: 'domcontentloaded' });
    expect(await page.locator('.writing-hero').evaluate(el => el.getBoundingClientRect().height)).toBe(toolsHeight);
    const ctas = [];
    for (const route of ['/apps-tools/', '/apps-tools/snip-lab/']) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        for (const width of [1440, 393, 320]) {
            await page.setViewportSize({ width, height: 900 });
            const rows = await page.locator('.generator-link:has(> .moonlit-cta-arrow)').evaluateAll(links => links.map(link => {
                const box = link.getBoundingClientRect();
                const label = link.querySelector('.moonlit-cta-label').getBoundingClientRect();
                const arrow = link.querySelector('.moonlit-cta-arrow').getBoundingClientRect();
                return { text: link.textContent.trim(), width: innerWidth, box: box.toJSON(), label: label.toJSON(), arrow: arrow.toJSON() };
            }));
            expect(rows.length, route).toBeGreaterThan(0);
            for (const row of rows) {
                expect(Math.abs(row.arrow.left - row.label.right - 10), row.text).toBeLessThanOrEqual(1);
                expect(Math.abs((row.label.top + row.label.bottom) / 2 - (row.box.top + row.box.bottom) / 2), row.text).toBeLessThanOrEqual(2);
                expect(row.box.left).toBeGreaterThanOrEqual(0);
                expect(row.box.right).toBeLessThanOrEqual(row.width);
            }
            ctas.push({ route, width, labels: rows.map(row => row.text) });
        }
    }
    await testInfo.attach('project CTA widths and labels', { body: JSON.stringify(ctas), contentType: 'application/json' });
});

test('@moonlit Shared CTA labels and icons stay centred with no clipped text', async ({ page }, testInfo) => {
    test.setTimeout(240000);
    const inventory = [];
    for (const path of ['/', '/apps-tools/', '/writing/', '/art/']) {
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        const buttons = await page.locator('.text-link, .generator-link, .quest-open, .path-action, .social-link, .header-controls :is(.site-sound,.pause-trigger,.header-save)').evaluateAll(elements => elements.filter(el => el.getBoundingClientRect().height > 20).map(el => {
            const box = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            const node = [...el.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
            let text = null;
            if (node) { const range = document.createRange(); range.selectNodeContents(node); text = range.getBoundingClientRect().toJSON(); }
            const label = el.querySelector(':scope > span:not(.controller-key)');
            if (!text && label && label.getBoundingClientRect().height > 2) text = label.getBoundingClientRect().toJSON();
            return { label: el.textContent.trim().slice(0, 70), box: box.toJSON(), text, align: style.alignItems, justify: style.justifyContent, viewport: innerWidth };
        }));
        expect(buttons.length, path).toBeGreaterThan(0);
        for (const button of buttons) {
            expect(button.align, path + ' ' + button.label).toBe('center');
            expect(button.justify, path + ' ' + button.label).toBe('center');
            if (button.text) {
                expect(Math.abs(button.text.y + button.text.height / 2 - button.box.y - button.box.height / 2), path + ' ' + button.label).toBeLessThanOrEqual(2);
                expect(button.text.left).toBeGreaterThanOrEqual(button.box.left - 1);
                expect(button.text.right).toBeLessThanOrEqual(button.box.right + 1);
            }
        }
        inventory.push({ path, buttons: buttons.map(({ label }) => label) });
    }
    await testInfo.attach('CTA alignment inventory', { body: JSON.stringify(inventory), contentType: 'application/json' });
});

test('@moonlit A and B letter outlines are centred in real and CSS-created controller circles', async ({ page }, testInfo) => {
    await home(page);
    const keys = page.locator('.controller-key.moonlit-vector-key');
    await expect(keys.filter({ has: page.locator('svg') }).first()).toBeVisible();
    const positions = await keys.evaluateAll(elements => elements.map(key => {
        const rect = key.getBoundingClientRect();
        const path = key.querySelector('svg path');
        const bounds = path.getBBox();
        const centre = new DOMPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2).matrixTransform(path.getScreenCTM());
        return { letter: key.dataset.moonlitKey, x: Math.abs(centre.x - rect.x - rect.width / 2), y: Math.abs(centre.y - rect.y - rect.height / 2), glyphs: key.querySelectorAll('svg').length };
    }));
    expect(positions.some(p => p.letter === 'A')).toBe(true);
    expect(positions.some(p => p.letter === 'B')).toBe(true);
    for (const position of positions) {
        expect(position.x).toBeLessThanOrEqual(.25);
        expect(position.y).toBeLessThanOrEqual(.25);
        expect(position.glyphs).toBe(1);
    }
    expect(await keys.count()).toBe(positions.length);
    expect(await page.locator('.moonlit-vector-key > svg').count()).toBe(positions.length);
    await testInfo.attach('controller circles', { body: await page.locator('.hero-actions').screenshot(), contentType: 'image/png' });
});

test('@moonlit Studio copy, filter labels and navigation align, and Lightning returns to Generated Art', async ({ page }, testInfo) => {
    await page.goto('/art/', { waitUntil: 'domcontentloaded' });
    const deck = page.locator('#collectors-deck');
    await expect(deck.locator('.deck-info-heading')).toBeVisible();
    const m = await deck.evaluate(section => {
        const rect = selector => section.querySelector(selector).getBoundingClientRect().toJSON();
        return { heading: rect('.deck-info-heading'), info: rect('.deck-details'), hint: rect('.deck-stage-hint'), stage: rect('.deck-stage'), browser: rect('.deck-browser') };
    });
    expect(Math.abs(m.heading.x + m.heading.width / 2 - m.info.x - m.info.width / 2)).toBeLessThanOrEqual(2);
    expect(m.heading.bottom).toBeLessThan(m.info.top);
    expect(m.hint.top).toBeGreaterThanOrEqual(m.stage.bottom + 10);
    expect(m.hint.bottom).toBeLessThan(m.browser.top);
    for (const button of await deck.locator('.deck-step, .deck-filters button').all()) {
        const buttonMetrics = await button.evaluate(el => {
            const box = el.getBoundingClientRect();
            const labels = [...el.children].filter(child => child.getBoundingClientRect().width > 0).map(child => child.getBoundingClientRect().toJSON());
            return { box: box.toJSON(), labels };
        });
        for (const label of buttonMetrics.labels) expect(Math.abs(label.y + label.height / 2 - buttonMetrics.box.y - buttonMetrics.box.height / 2)).toBeLessThanOrEqual(2);
        const left = Math.min(...buttonMetrics.labels.map(label => label.left));
        const right = Math.max(...buttonMetrics.labels.map(label => label.right));
        expect(Math.abs((left + right) / 2 - buttonMetrics.box.x - buttonMetrics.box.width / 2)).toBeLessThanOrEqual(2);
    }
    const initial = await deck.locator('[data-deck-title]').textContent();
    await deck.getByRole('button', { name: 'Next print', exact: true }).click();
    await expect(deck.locator('[data-deck-title]')).not.toHaveText(initial);
    await deck.getByRole('button', { name: 'Previous print', exact: true }).click();
    await expect(deck.locator('[data-deck-title]')).toHaveText(initial);
    await deck.locator('[data-deck-filter="creatures"]').click();
    await expect(deck.locator('[data-deck-filter="creatures"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(deck.locator('[data-deck-category]')).toHaveText('Creatures');
    expect(await deck.locator('[data-deck-main]').evaluate(async img => { await img.decode(); return img.naturalWidth; })).toBeGreaterThan(0);
    await deck.locator('.deck-thumb img').evaluateAll(async images => {
        images.forEach(img => { img.loading = 'eager'; });
        await Promise.all(images.map(img => img.decode()));
    });
    await testInfo.attach('Studio draft', { body: await deck.screenshot(), contentType: 'image/png' });
    const lightning = page.locator('#ai-artwork [data-moonlit-lightning]');
    await expect(lightning).toHaveCount(1);
    await expect(lightning.locator('a')).toHaveAttribute('href', /\/wp-content\/uploads\/2026\/11\/lightning-and-odin\.webp$/);
    await lightning.scrollIntoViewIfNeeded();
    expect(await lightning.locator('img').evaluate(async img => { await img.decode(); return img.naturalWidth; })).toBe(1536);
    await expect(page.locator('#ai-artwork .art-gallery-card')).toHaveCount(2);
    await testInfo.attach('Lightning restored', { body: await lightning.screenshot(), contentType: 'image/png' });
});

test('@moonlit Narrow atlas keeps its proportions and previews remain usable in every palette', async ({ page, browser }, testInfo) => {
    test.setTimeout(240000);
    const measurements = [];
    for (const width of [393, 320]) {
        await page.setViewportSize({ width, height: 851 });
        await home(page);
        const gap = await page.locator('.kingdom-hero').evaluate(el => el.querySelector('.moonlit-latest-article').getBoundingClientRect().top - el.querySelector('.hero-copy').getBoundingClientRect().bottom);
        expect(gap).toBeGreaterThanOrEqual(64);
        await page.goto('/art/', { waitUntil: 'domcontentloaded' });
        const atlas = page.locator('[data-art-atlas]');
        await expect(atlas.locator('.atlas-pin')).toHaveCount(19);
        const sources = [];
        for (const colour of ['red', 'green', 'blue']) {
            await page.getByRole('button', { name: colour + ' colour theme', exact: true }).click();
            const m = await atlas.locator('[data-atlas-image]').evaluate(async image => {
                await image.decode();
                const rect = image.getBoundingClientRect();
                const world = image.closest('[data-atlas-world]').getBoundingClientRect();
                return { naturalRatio: image.naturalWidth / image.naturalHeight, ratio: rect.width / rect.height, width: rect.width, height: rect.height, worldWidth: world.width, worldHeight: world.height, src: image.src };
            });
            expect(Math.abs(m.naturalRatio - m.ratio)).toBeLessThan(.01);
            expect(Math.abs(m.width - m.worldWidth)).toBeLessThanOrEqual(1);
            expect(Math.abs(m.height - m.worldHeight)).toBeLessThanOrEqual(1);
            sources.push(m.src);
            measurements.push({ width, colour, ratio: m.ratio, naturalRatio: m.naturalRatio, heroGap: gap });
        }
        expect(new Set(sources).size).toBe(3);
        await atlas.locator('.atlas-pin').first().click();
        const preview = atlas.locator('[data-atlas-preview]');
        await expect(preview).toBeVisible();
        const boxes = await atlas.evaluate(el => ({
            map: el.querySelector('[data-atlas-world]').getBoundingClientRect().toJSON(),
            preview: el.querySelector('[data-atlas-preview]').getBoundingClientRect().toJSON(),
            width: innerWidth, documentWidth: document.documentElement.scrollWidth,
        }));
        expect(boxes.preview.top).toBeGreaterThanOrEqual(boxes.map.bottom + 10);
        expect(boxes.preview.left).toBeGreaterThanOrEqual(0);
        expect(boxes.preview.right).toBeLessThanOrEqual(width);
        expect(boxes.documentWidth).toBeLessThanOrEqual(width);
        expect(await preview.locator('img').evaluate(async img => { await img.decode(); return img.naturalWidth; })).toBeGreaterThan(0);
        await atlas.getByRole('button', { name: 'Close artwork preview', exact: true }).click();
        await expect(preview).toBeHidden();
        for (const term of ['Lightning', 'Tonberry']) {
            await atlas.locator('[data-atlas-search]').fill(term);
            await expect(atlas.locator('.atlas-pin:not([hidden])')).toHaveCount(1);
        }
        await atlas.locator('[data-atlas-reset]').click();
        await expect(atlas.locator('.atlas-pin:not([hidden])')).toHaveCount(19);
        await atlas.getByRole('button', { name: 'Discover a little visitor', exact: true }).click();
        await expect(atlas.locator('[data-npc-window]')).toBeVisible();
        await atlas.getByRole('button', { name: 'Close the little visitor', exact: true }).click();
        await expect(atlas.locator('[data-npc-window]')).toBeHidden();
    }
    await testInfo.attach('atlas measurements', { body: JSON.stringify({ browser: browser.version(), measurements }), contentType: 'application/json' });
    await testInfo.attach('mobile atlas installed', { body: await page.locator('[data-art-atlas]').screenshot({ scale: 'css' }), contentType: 'image/png' });
});

test('@moonlit Review filtering hides Load more for complete results and restores it after clearing search', async ({ page }) => {
    await page.goto('/writing/', { waitUntil: 'domcontentloaded' });
    const search = page.getByRole('searchbox', { name: 'Search reviews' });
    const load = page.locator('#ck-load');
    await expect(load).toBeVisible();
    await search.fill('Halo');
    await expect(page.locator('#ck-status')).toHaveText('Showing 2 of 2 reviews');
    await expect(page.locator('#ck-reviews > li:visible')).toHaveCount(2);
    await expect(load).toBeHidden();
    await search.fill('');
    await expect(load).toBeVisible();
    await load.click();
    await expect(page.locator('#ck-status')).toHaveText(/Showing (?:18|6) of 70 reviews/);
});
