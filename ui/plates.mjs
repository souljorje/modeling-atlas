import plates from '../content/plates.json' with {type:'json'};
import { cafe } from './illustrations/cafe.mjs';
import { paper } from './illustrations/paper.mjs';
import { status } from './illustrations/status.mjs';
export const objects = { ...cafe, ...paper, ...status };
export function illustration(key) {
    if (!Object.hasOwn(objects, key)) throw Error('Missing illustration ' + key);
    return `<svg data-object="${key}" viewBox="0 0 120 114" aria-hidden="true" stroke="currentColor" fill="var(--face)" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">${objects[key]}</svg>`;
}
// Editions draw each illustration once and reuse it. See src/sprite.mjs.
function reference(key) {
    if (!Object.hasOwn(objects, key)) throw Error('Missing illustration ' + key);
    return `<svg viewBox="0 0 120 114" aria-hidden="true"><use href="#art-${key}"/></svg>`;
}
export function plate(id) {
    if (plates[id]?.length !== 3) throw Error('Expected three illustrations for ' + id);
    const parts = plates[id].map(
        ([key, label]) =>
            `<div>${reference(key)}<span>${label.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</span></div>`,
    );
    return (
        '<figure class="plate" data-plate="' +
        id +
        '">' +
        parts.join('<i aria-hidden="true"></i>') +
        '</figure>'
    );
}

export const collections = [
    ['At the café', cafe],
    ['Forms and records', paper],
    ['Measurements and decisions', status],
];
const labels = {
    espresso: 'Espresso machine',
    barista: 'Barista',
    grinder: 'Coffee grinder',
    equipment: 'Café equipment',
    form: 'Blank order form',
    order: 'Completed order',
    language: 'Modeling language',
    recipe: 'Recipe card and whisk',
    required: 'Minimum stock',
    typeRule: 'Type rule',
    staff: 'Staff notes',
    one: 'One check',
    two: 'Two checks',
    query: 'Find a record',
    meter: 'Gauge',
    check: 'Approved',
    stop: 'Blocked',
    suggestion: 'Proposal',
    volume: 'Volume',
    reading: 'Sensor reading',
    chart: 'Bar chart',
};
export const nameOf = (key) => labels[key] ?? key[0].toUpperCase() + key.slice(1);
export function standalone(key) {
    return illustration(key)
        .replace(
            'aria-hidden="true"',
            'xmlns="http://www.w3.org/2000/svg" role="img" color="#191919" width="240" height="228"',
        )
        .replace('><', '><title>' + nameOf(key) + '</title><')
        .replaceAll('var(--front)', '#e0e0e0')
        .replaceAll('var(--side)', '#a0a0a0')
        .replaceAll('var(--face)', '#fff')
        .replaceAll('var(--font-sans)', 'Arial, sans-serif');
}
