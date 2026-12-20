import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { objects, standalone, plate } from '../ui/plates.mjs';
import { readFileSync } from 'node:fs';
const read = (name) => JSON.parse(readFileSync('content/' + name + '.json', 'utf8'));
test('Every topic uses three registered illustrations', () => {
    for (const id of Object.keys(read('topics')))
        assert.equal(plate(id).match(/data-object=/g).length, 3);
});
test('Standalone drawings require no theme or external resources', () => {
    for (const key of Object.keys(objects)) {
        const svg = standalone(key);
        assert.match(svg, /^<svg .*xmlns="http:\/\/www.w3.org\/2000\/svg"/);
        assert.doesNotMatch(svg, /var\(|<script|<image|<foreignObject/);
    }
    assert.notEqual(objects.order, objects.form);
});
test('Café captions own the labels and live order number', () => {
    for (const key of ['form', 'order', 'ticket', 'recipe', 'costs'])
        assert.doesNotMatch(objects[key], /<text|#42/);
    assert.equal(objects.order, objects.ticket);
});
