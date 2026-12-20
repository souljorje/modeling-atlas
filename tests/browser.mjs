import { chromium } from 'playwright';
import { expect } from 'bun:test';
import { serve } from '../server.mjs';

async function swipe(cdp, x, y, dx, dy) {
    for (let i = 0; i <= 10; i++) {
        await cdp.send('Input.dispatchTouchEvent', {
            type: i ? 'touchMove' : 'touchStart',
            touchPoints: [{ x: x + i * dx / 10, y: y + i * dy / 10 }],
        });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function checkMobile(page, guide) {
    const find = (selector) => page.locator(selector);
    expect(await find('.terms:not(.tech-table) tbody td:last-child').first()
        .evaluate(n => getComputedStyle(n, '::before').content)).toBe('none');
    if (guide) await page.click('#philosophy .reference-details summary');
    await page.tap('[data-inspect=philosophy-abstraction]');
    const close = find('.close-term');
    const box = await close.boundingBox();
    expect(box.x + box.width).toBeGreaterThanOrEqual(370);
    expect(box.y).toBeLessThan(25);
    const start = await page.evaluate(() => scrollY);
    const cdp = await page.context().newCDPSession(page);
    await swipe(cdp, 180, 535, 0, -400);
    await page.waitForFunction(() => document.querySelector('.concept-content').scrollTop > 0 &&
        document.querySelector('.jump-term').getBoundingClientRect().bottom <= innerHeight);
    expect(await page.evaluate(() => scrollY)).toBe(start);
    expect(await close.boundingBox()).toEqual(box);
    await close.tap();
    expect(await find('.concept-panel').isVisible()).toBe(false);
    const buttons = await find('[data-diagram]').all();
    expect(buttons).toHaveLength(9);
    const fits = () => find('#diagram-stage').evaluate(n =>
        n.scrollWidth <= n.clientWidth + 1 && n.scrollHeight <= n.clientHeight + 1);
    for (const button of buttons) {
        expect(await button.innerText()).toBe('');
        expect(await button.getAttribute('aria-label')).toBe('Expand diagram');
        await button.tap();
        expect(await fits()).toBe(true);
        await page.tap('#diagram-close');
    }
    await page.tap('#systems [data-diagram]');
    await page.tap('#zoom-in');
    await page.tap('#zoom-in');
    await swipe(cdp, 330, 300, -220, 0);
    await page.waitForFunction(() => document.querySelector('#diagram-stage').scrollLeft > 0);
    await page.tap('#zoom-fit');
    expect(await fits()).toBe(true);
    await page.tap('#diagram-close');
}

async function checkPage(browser, url, guide, mobile) {
    const page = await browser.newPage({
        viewport: mobile ? { width: 390, height: 647 } : { width: 1280, height: 840 },
        hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce',
        colorScheme: mobile ? 'dark' : 'light',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', r => new URL(r.request().url()).origin === url.origin
        ? r.continue() : r.abort());
    page.setDefaultTimeout(8000);
    await page.goto(new URL(guide ? 'guide.html' : '/', url).href);
    console.log(page.url(), page.viewportSize().width);
    const find = selector => page.locator(selector);
    const click = selector => find(selector).first().click();
    const count = selector => find(selector).count();
    const text = selector => find(selector).innerText();
    const select = (selector, value) => find(selector).selectOption(value);
    const checkPanels = async () => {
        const panels = await find('.inverted').evaluateAll(nodes => nodes.map(n =>
            parseInt(getComputedStyle(n).backgroundColor.match(/\d+/)[0])));
        expect(panels.length).toBeGreaterThan(0);
        for (const value of panels) expect(value).toBeLessThan(80);
    };
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await count('tr[data-entry]')).toBe(await count('.inspect') + await count('.tech-table tbody tr'));
    await click('[data-scene=model]');
    expect(await find('.physical').evaluate(n => getComputedStyle(n).opacity)).toBe('0');
    await click('[data-scene=cafe]');
    expect(await count('.big-picture .ui-icon svg')).toBe(9);
    expect(await count('.figure svg.pele:visible')).toBe(9);
    expect(await count('#systems [data-object=espresso]')).toBe(1);
    expect(await count('[data-plate=transformation] [data-object=summary]')).toBe(1);
    if (mobile) {
        await checkPanels();
        await checkMobile(page, guide);
    }
    await select('#coord-mode', 'choreography');
    expect(await find('#coord-diagram .pele:visible').textContent()).toContain('Prepared');
    await click('#coordination-figure [data-diagram]');
    expect(await find('#diagram-stage svg.pele').isVisible()).toBe(true);
    await click('#diagram-close');
    await click('#search-open');
    await page.fill('#search-input', 'precondition');
    expect(await text('#search-results')).toContain('Precondition');
    await click('#search-close');
    await click('#shift-behavior [data-do=brew]');
    expect(await text('#shift-decisions .lab-stock')).toContain('1850');
    await click('#shift-time [data-do=back]');
    expect(await text('#shift-time .lab-stock')).toContain('2000');
    await click('#shift-time [data-do=next]');
    await click('#shift-knowledge [data-do=sensor]');
    expect(await text('#shift-knowledge .lab-note')).toContain('unknown');
    await click('#shift-constraints [data-do=low]');
    expect(await page.isDisabled('#shift-constraints [data-do=brew]')).toBe(true);
    await select('#shift-constraints select[data-do=drink]', 'Espresso');
    expect(await text('[data-plate=structure]')).toContain('Espresso');
    expect(await page.isEnabled('#shift-constraints [data-do=brew]')).toBe(true);
    await click('#shift-constraints [data-do=reset]');
    await click('[data-scenario=wh-full]');
    expect(await find('#wh-validation').textContent()).toContain('capacity');
    await click('[data-scenario=wh-ready]');
    await click('#wh-execute');
    expect(await text('#wh-b')).toBe('45');
    if (guide) {
        await click('#behavior .reference-details summary');
        await click('.quiz-option');
        await click('.check-answer');
        await click('.complete-chapter');
        await page.reload();
        expect(await find('.undo-complete').first().isVisible()).toBe(true);
        await click('.undo-complete');
        await click('#behavior .reference-details summary');
    }
    await click('[data-inspect=behavior-precondition]');
    expect(await text('.concept-panel')).toContain('Before, after');
    await page.keyboard.press('Escape');
    await click('#theme-toggle');
    await click('[data-theme-value=dark]');
    await checkPanels();
    expect(await count('.plate')).toBe(28);
    expect(await count('[data-cafe-open],canvas')).toBe(0);
    await select('#depth', 'formal');
    expect(await find('#structure .precise').isVisible()).toBe(true);
    await select('#goal', 'Build a living model');
    expect(await find('#itinerary a').last().getAttribute('href')).toBe('#twins');
    await click('#shift-behavior .inspect-state summary');
    expect(await text('#shift-behavior .snapshot')).toContain('Preconditions');
    await click('#shift-behavior .whatif summary');
    await select('#shift-behavior .whatif select', 'low');
    expect(await text('#shift-behavior .whatif p')).toContain('blocked');
    expect(await text('#shift-behavior .lab-stock')).toContain('2000');
    await click('[data-inspect=behavior-precondition]');
    await click('.neighbors [data-inspect=behavior-action]');
    expect(await text('#concept-title')).toBe('Action');
    await page.keyboard.press('Escape');
    expect(errors).toEqual([]);
    await page.close();
}

const server = serve({ port: 0 });
let browser;
try {
    for (const path of ['atlas.json', 'atlas.md', 'graph.json', 'concepts.csv', 'illustrations.html', 'illustrations/summary.svg']) {
        const response = await fetch(new URL(path, server.url));
        expect(response.status).toBe(200);
        expect((await response.text()).length).toBeGreaterThan(0);
    }
    expect((await fetch(new URL('package.json', server.url))).status).toBe(404);
    browser = await chromium.launch({ executablePath: Bun.env.CHROMIUM });
    for (const guide of [false, true])
        for (const mobile of [false, true]) await checkPage(browser, server.url, guide, mobile);
} finally {
    await browser?.close();
    server.stop(true);
}
