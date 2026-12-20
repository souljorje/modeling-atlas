import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { change, inspect, fresh, recipes, transferAllowed } from '../model/cafe.mjs';
test('A drink consumes exactly its recipe, without mutating earlier history', () => {
    const start = Object.freeze(fresh());
    const next = change(start, 'brew');
    assert.deepEqual(next, { ...start, milk: 1850, beans: 982, served: 1 });
    assert.equal(inspect(next).needed, 9);
    assert.equal(change(next, 'reset').served, 0);
});
test('Capacity predicts the exact number of successful actions', () => {
    for (const drink of Object.keys(recipes))
        for (const milk of [0, 149, 150, 220, 2000])
            for (const beans of [0, 17, 18, 1000])
                for (const machine of [false, true]) {
                    let s = { ...fresh(), drink, milk, beans, machine };
                    const { capacity } = inspect(s);
                    assert(Number.isSafeInteger(capacity) && capacity >= 0);
                    for (let i = 0; i < capacity; i++) {
                        s = change(s, 'brew');
                        assert(s.milk >= 0 && s.beans >= 0);
                    }
                    assert.equal(s.served, capacity);
                    assert.equal(change(s, 'brew'), s);
                }
});
test('Loss of observation leaves physical inventory unchanged', () => {
    const s = change(fresh(), 'sensor');
    assert.equal(s.milk, 2000);
    assert.equal(s.sensor, false);
    assert.equal(change(change(s, 'brew'), 'sensor').milk, 1850);
});
test('Both shortage and fridge overflow can be reached from opening stock', () => {
    for (const q of [0, 28, 40, -1, null, 3.5]) assert(!transferAllowed(30, 20, q, 45));
    assert(transferAllowed(30, 20, 25, 45));
});
