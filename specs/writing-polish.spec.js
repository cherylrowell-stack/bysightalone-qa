const { test, expect } = require('@playwright/test');
const relayCache = new Map();
test.setTimeout(90000);
test.skip(({ browserName }) => browserName !== 'chromium', 'Writing polish release coverage is validated on Chromium desktop/mobile; Firefox/WebKit remain unverified for this component.');

test.beforeEach(async ({ page }) => {
    // This suite reads the installed addon. No replacement application code is injected.
    if (process.env.WRITING_POLISH_RELAY !== '1') return;
    await page.route('**/*', async route => {
        const request = route.request();
        const cacheable = ['stylesheet', 'script', 'image', 'font'].includes(request.resourceType());
        const key = request.url();
        const retrieve = async () => {
            const response = await route.fetch({ timeout: 60000, maxRetries: 2 });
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
});

test.afterEach(async ({ page }) => {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
});

async function openWriting(page) {
    await page.goto('/writing/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.ck-home-line')).toHaveText('This is where that writing lives.');
    await expect(page.locator('.ck-tools')).toBeVisible();
}

async function screenshotSection(page, selector, testInfo, name) {
    const section = page.locator(selector);
    await section.scrollIntoViewIfNeeded();
    // Scroll below the actual sticky header; do not alter application CSS for evidence.
    await page.evaluate(() => scrollBy({ top: -(document.querySelector('.site-header')?.getBoundingClientRect().height || 0) - 16, behavior: 'instant' }));
    await page.evaluate(async selector => {
        const images = [...document.querySelector(selector).querySelectorAll('img')];
        await Promise.all(images.map(image => image.decode().catch(() => {})));
    }, selector);
    await testInfo.attach(name, { body: await section.screenshot(), contentType: 'image/png' });
}

test('@writingpolish More Poetry heading and arrows align with rounded cards; next/previous still work', async ({ page }, testInfo) => {
    await openWriting(page);
    const carousel = page.locator('[data-poetry-carousel]');
    await carousel.scrollIntoViewIfNeeded();
    const metrics = await page.evaluate(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        const heading = box('.poetry-more-heading');
        const viewport = box('.poetry-viewport');
        const card = box('.poetry-card');
        const previous = box('.poetry-prev');
        const next = box('.poetry-next');
        return {
            headingCentre: heading.x + heading.width / 2, screenCentre: innerWidth / 2,
            headingSize: parseFloat(getComputedStyle(document.querySelector('.poetry-more-heading')).fontSize),
            cardCentre: card.y + card.height / 2,
            previousCentre: previous.y + previous.height / 2, nextCentre: next.y + next.height / 2,
            radius: parseFloat(getComputedStyle(document.querySelector('.poetry-card')).borderTopLeftRadius),
            left: previous.left, right: next.right, screenWidth: innerWidth,
            overlap: previous.right > viewport.left || next.left < viewport.right,
            documentWidth: document.documentElement.scrollWidth,
        };
    });
    expect(Math.abs(metrics.headingCentre - metrics.screenCentre)).toBeLessThanOrEqual(2);
    expect(metrics.headingSize).toBeGreaterThanOrEqual(14);
    expect(Math.abs(metrics.previousCentre - metrics.cardCentre)).toBeLessThanOrEqual(2);
    expect(Math.abs(metrics.nextCentre - metrics.cardCentre)).toBeLessThanOrEqual(2);
    expect(metrics.radius).toBeGreaterThanOrEqual(18);
    expect(metrics.left).toBeGreaterThanOrEqual(0);
    expect(metrics.right).toBeLessThanOrEqual(metrics.screenWidth);
    expect(metrics.overlap).toBe(false);
    expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.screenWidth);
    await expect(carousel.getByRole('button', { name: 'Previous poems' })).toBeDisabled();
    await carousel.getByRole('button', { name: 'Next poems' }).click();
    await expect.poll(() => carousel.locator('.poetry-viewport').evaluate(el => el.scrollLeft)).toBeGreaterThan(30);
    await expect(carousel.getByRole('button', { name: 'Previous poems' })).toBeEnabled();
    await carousel.getByRole('button', { name: 'Previous poems' }).click();
    await expect.poll(() => carousel.locator('.poetry-viewport').evaluate(el => el.scrollLeft)).toBeLessThan(4);
    const styles = await page.locator('#poetry .text-link').evaluateAll(links => links.map(link => {
        const style = getComputedStyle(link);
        return { background: style.background, border: style.border, radius: style.borderRadius, shadow: style.boxShadow, height: link.getBoundingClientRect().height };
    }));
    for (const style of styles) {
        expect(style.background).toBe(styles[0].background);
        expect(style.border).toBe(styles[0].border);
        expect(style.radius).toBe(styles[0].radius);
        expect(style.shadow).toBe(styles[0].shadow);
        expect(style.shadow).not.toMatch(/, rgb/); // no extra outer base layer
        expect(style.height).toBeGreaterThanOrEqual(44);
    }
    await screenshotSection(page, '[data-poetry-carousel]', testInfo, 'poetry-carousel-live');
});

test('@writingpolish Writing archive highlights only artwork; hero frame and review spacing survive filtering/loading', async ({ page }, testInfo) => {
    await openWriting(page);
    const card = page.locator('#writing .journal-card').first();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    expect(await card.evaluate(el => getComputedStyle(el).boxShadow)).toBe('none');
    await expect.poll(() => card.locator('.journal-image img').evaluate(el => getComputedStyle(el).filter)).toContain('brightness(1.12)');
    const review = page.locator('#corporal-kitty');
    await review.scrollIntoViewIfNeeded();
    const metrics = await page.evaluate(() => {
        const hero = document.querySelector('.ck-hero');
        const intro = hero.querySelector('.ck-intro').getBoundingClientRect();
        const home = hero.querySelector('.ck-home-line').getBoundingClientRect();
        const cta = hero.querySelector('.text-link').getBoundingClientRect();
        const card = document.querySelector('.ck-card');
        const copy = card.firstElementChild.getBoundingClientRect();
        const action = card.lastElementChild.getBoundingClientRect();
        const rect = card.getBoundingClientRect();
        return {
            gapParagraph: home.top - intro.bottom, gapCTA: cta.top - home.bottom,
            frameZ: Number(getComputedStyle(hero, '::before').zIndex), fadeZ: Number(getComputedStyle(hero, '::after').zIndex),
            frameColour: getComputedStyle(hero, '::before').borderBottomColor,
            frameWidth: getComputedStyle(hero, '::before').borderBottomWidth,
            leftAlign: getComputedStyle(card).textAlign,
            centred: Math.abs((copy.top + action.bottom) / 2 - (rect.top + rect.bottom) / 2),
            backgrounds: [...document.querySelectorAll('main#content > .writing-category, .writing-jump')].map(el => getComputedStyle(el).backgroundColor),
            gradients: [...document.querySelectorAll('main#content > .writing-category, .writing-jump')].map(el => getComputedStyle(el).backgroundImage),
            cardBackground: getComputedStyle(card).backgroundColor,
        };
    });
    expect(metrics.gapParagraph).toBeGreaterThanOrEqual(20);
    expect(metrics.gapCTA).toBeGreaterThanOrEqual(24);
    expect(metrics.frameZ).toBeGreaterThan(metrics.fadeZ);
    expect(metrics.frameWidth).toBe('1px');
    expect(metrics.frameColour).not.toBe('rgba(0, 0, 0, 0)');
    expect(metrics.leftAlign).toBe('left');
    expect(metrics.centred).toBeLessThanOrEqual(2);
    expect(new Set(metrics.backgrounds).size).toBe(1);
    expect(metrics.backgrounds[0]).toBe('rgb(11, 16, 34)');
    expect(metrics.gradients.every(value => value === 'none')).toBe(true);
    expect(metrics.cardBackground).toBe('rgb(14, 27, 50)');
    await screenshotSection(page, '.ck-hero', testInfo, 'review-hero-live');
    const load = page.locator('#ck-load');
    await expect(load).toBeVisible();
    const gap = await page.evaluate(() => document.querySelector('#ck-load').getBoundingClientRect().top - document.querySelector('#ck-reviews').getBoundingClientRect().bottom);
    expect(gap).toBeGreaterThanOrEqual(32);
    await load.click();
    await expect(page.locator('#ck-status')).toHaveText(/Showing (?:18|6) of 70 reviews/);
    await page.getByRole('searchbox', { name: 'Search reviews' }).fill('Halo');
    await expect(page.locator('#ck-status')).toHaveText('Showing 2 of 2 reviews');
    await expect(load).toBeHidden();
    await expect(page.locator('#ck-reviews > li:visible')).toHaveCount(2);
    await page.getByRole('searchbox', { name: 'Search reviews' }).fill('');
    await expect(load).toBeVisible();
    await page.getByLabel('Platform', { exact: true }).selectOption('Android');
    await expect(page.locator('#ck-reviews > li:visible:not([data-platform="Android"])')).toHaveCount(0);
    await screenshotSection(page, '.ck-tools', testInfo, 'review-controls-live');
});

test('@writingpolish Shared A/B/X/Y icons, tags and palettes work across the site and an article', async ({ page }, testInfo) => {
    test.setTimeout(180000);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-quest-open]')).toBeVisible();
    const metrics = await page.evaluate(() => {
        const links = [...document.querySelectorAll('.hero-actions .text-link')].map(el => {
            const key = el.querySelector(':scope > .controller-key');
            const style = getComputedStyle(key || el, key ? null : '::before');
            return { letter: key ? key.textContent.trim() : style.content.replaceAll('"', ''), style };
        });
        const keys = [...document.querySelectorAll('.path-action .controller-key, .quest-open .controller-key')].map(el => ({ letter: el.textContent.trim(), style: getComputedStyle(el) }));
        return [...links, ...keys].map(({letter,style}) => ({letter, width: style.width, height: style.height, letterSpacing: style.letterSpacing, font: style.fontFamily, align: style.alignItems, justify: style.justifyContent, padding: style.padding}));
    });
    for (const letter of ['A', 'B', 'X', 'Y']) expect(metrics.some(metric => metric.letter === letter)).toBe(true);
    for (const metric of metrics) {
        expect(metric.width).toBe('24px'); expect(metric.height).toBe('24px');
        expect(metric.align).toBe('center'); expect(metric.justify).toBe('center');
        expect(['normal', '0px']).toContain(metric.letterSpacing); expect(metric.font).toContain('Courier New');
    }
    await screenshotSection(page, '.hero-actions', testInfo, 'shared-controller-keys');
    for (const route of ['/','/writing/','/art/','/apps-tools/','/about/','/retro/','/2026/09/27/pain-of-the-sun/']) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('main#content')).toBeVisible();
        const layout = await page.evaluate(() => {
            const tags = [...document.querySelectorAll('.journal-tag,.tag-chip,.single-tags > :is(a, span)')];
            return { width: innerWidth, documentWidth: document.documentElement.scrollWidth, tagCount: tags.length, tags: tags.map(el => ({ align: getComputedStyle(el).alignItems, justify: getComputedStyle(el).justifyContent, height: el.clientHeight, scrollHeight: el.scrollHeight, width: el.clientWidth, scrollWidth: el.scrollWidth })) };
        });
        expect(layout.documentWidth, route).toBeLessThanOrEqual(layout.width);
        if (['/', '/writing/', '/2026/09/27/pain-of-the-sun/'].includes(route)) {
            expect(layout.tagCount, route + ' must expose tags to validate').toBeGreaterThan(0);
        }
        for (const tag of layout.tags) {
            expect(tag.align, route).toBe('center'); expect(tag.justify, route).toBe('center');
            expect(tag.scrollHeight, route).toBeLessThanOrEqual(tag.height);
            expect(tag.scrollWidth, route).toBeLessThanOrEqual(tag.width);
        }
    }
    await openWriting(page);
    for (const colour of ['red', 'green', 'blue']) {
        await page.getByRole('button', { name: colour + ' colour theme', exact: true }).click();
        await expect(page.locator('html')).toHaveAttribute('data-palette', colour);
        const colours = await page.evaluate(() => [...document.querySelectorAll('main#content > .writing-category,.writing-jump')].map(el => getComputedStyle(el).backgroundColor));
        expect(new Set(colours).size).toBe(1);
        if (colour === 'blue') expect(colours[0]).toBe('rgb(11, 16, 34)');
        else expect(colours[0]).not.toBe('rgb(11, 16, 34)');
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await page.locator('#writing .journal-image img').first().evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s');
});
