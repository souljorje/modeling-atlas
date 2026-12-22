import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { objects } from '../illustrations/plates.mjs';
const icons = JSON.parse(readFileSync('src/illustrations/icons.json', 'utf8'));

// Icons and illustrations repeat hundreds of times. Each page defines the ones it uses once.
export const icon = (k) => {
    assert(Object.hasOwn(icons, k), k);
    return `<span class="ui-icon icon" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#icon-${k}"/></svg></span>`;
};

export function sprite(html) {
    const used = [...new Set([...html.matchAll(/<use href="#((?:icon|art)-[\w-]+)"\/>/g)].map((m) => m[1]))];
    const defs = used.map((id) => {
        const key = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('icon-')) {
            const body = icons[key].replace(/^<svg[^>]*>\s*|\s*<\/svg>\s*$/g, '').replace(/>\s+</g, '><');
            return `<g id="${id}">${body}</g>`;
        }
        return `<g id="${id}" stroke="currentColor" fill="var(--face)" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">${objects[key]}</g>`;
    });
    return `<svg style="display:none" aria-hidden="true"><defs>${defs.join('')}</defs></svg>`;
}
