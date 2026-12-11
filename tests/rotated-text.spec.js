import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('rotated text quads follow fractional inline positions in a shadow root', async ({ page }) => {
    await page.setContent('<div id="panel" style="position:absolute;left:120px;top:80px"></div>');
    await page.addScriptTag({
        content: readFileSync(new URL('../getBoxQuads.js', import.meta.url), 'utf8').replace(/^export\s+/gm, '')
            + '\naddPolyfill(window, true);',
    });

    const labels = await page.evaluate(() => {
        const panel = document.getElementById('panel');
        const shadow = panel.attachShadow({ mode: 'open' });
        shadow.innerHTML = '<div style="width:100px;height:30px;display:grid;place-items:center;'
            + 'font:700 10.3px/1 Arial;transform:rotate(90deg) scale(1.2,.8)"><div>Panel Number: </div></div>';
        const label = shadow.querySelector('div > div');
        label.append(document.createTextNode('0'));

        return [...label.childNodes].map(text => {
            const range = document.createRange();
            range.selectNodeContents(text);
            const rect = range.getBoundingClientRect();
            const quad = text.getBoxQuads()[0];
            const bounds = quad.getBounds();
            return {
                rect: [rect.left, rect.top, rect.right, rect.bottom],
                bounds: [bounds.left, bounds.top, bounds.right, bounds.bottom],
                inline: [quad.p2.x - quad.p1.x, quad.p2.y - quad.p1.y],
                block: [quad.p4.x - quad.p1.x, quad.p4.y - quad.p1.y],
            };
        });
    });
    for (const { rect, bounds, inline, block } of labels) {
        for (let i = 0; i < rect.length; i++) expect(bounds[i]).toBeCloseTo(rect[i], 2);
        expect(inline[0]).toBeCloseTo(0, 2);
        expect(inline[1]).toBeGreaterThan(0);
        expect(block[0]).toBeLessThan(0);
        expect(block[1]).toBeCloseTo(0, 2);
    }
});

test('viewport quads retain corner order for mirrored and half-turned elements and text', async ({ page }) => {
    await page.setContent('<div style="scale:-1 1"><span>Mirror</span></div><div style="rotate:180deg"><span>Turn</span></div>');
    await page.addScriptTag({
        content: readFileSync(new URL('../getBoxQuads.js', import.meta.url), 'utf8').replace(/^export\s+/gm, '')
            + '\naddPolyfill(window, true);',
    });

    const directions = await page.evaluate(() => Array.from(document.querySelectorAll('span'), span =>
        [span, span.firstChild].map(node => {
            const { p1, p2, p4 } = node.getBoxQuads()[0];
            return [Math.sign(p2.x - p1.x), Math.sign(p4.y - p1.y)];
        })));
    expect(directions).toEqual([[[-1, 1], [-1, 1]], [[-1, -1], [-1, -1]]]);
});
