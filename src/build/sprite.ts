import assert from 'node:assert/strict';
import { objects } from '../illustrations/plates.ts';
import iconPaths from '../illustrations/icons.json' with { type: 'json' };
const icons: Record<string, string> = iconPaths;

// Icons and illustrations repeat hundreds of times. Each page defines the ones it uses once.
export const icon = (k: string) => {
    assert(Object.hasOwn(icons, k), k);
    return `<span class="ui-icon icon" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#icon-${k}"/></svg></span>`;
};

export function sprite(html: string) {
    const used = [
        ...new Set([...html.matchAll(/<use href="#((?:icon|art)-[\w-]+)"\/>/g)].map((m) => m[1])),
    ];
    const defs = used.map((id) => {
        const key = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('icon-')) {
            return `<path id="${id}" d="${icons[key]}"/>`;
        }
        return `<g id="${id}" stroke="currentColor" fill="var(--face)" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">${objects[key]}</g>`;
    });
    return `<svg style="display:none" aria-hidden="true"><defs>${defs.join('')}</defs></svg>`;
}
