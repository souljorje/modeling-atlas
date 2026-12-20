import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { pathsFor } from '../model/routes.mjs';
import { fresh, forecast } from '../model/cafe.mjs';
test('Prerequisites precede a goal and shared dependencies appear only once', () => {
    const graph = { requires: { b: ['a'], c: ['a', 'b'] }, goals: { learn: ['c', 'b'] } };
    const topics = { a: {}, b: {}, c: {} };
    assert.deepEqual(pathsFor(graph, topics).learn, ['a', 'b', 'c']);
    graph.requires.a = ['c'];
    assert.throws(() => pathsFor(graph, topics), /cycle/);
    graph.requires.a = ['missing'];
    assert.throws(() => pathsFor(graph, topics), /Unknown/);
});
test('Counterfactuals stay isolated from stock and history', () => {
    const state = Object.freeze(fresh());
    assert.equal(forecast(state, 'low').capacity, 0);
    assert.equal(forecast(state, 'machine').next.served, 0);
    assert.equal(forecast(state, 'Espresso').next.milk, 2000);
    assert.equal(forecast(state, 'sensor').next.milk, 1850);
    assert.deepEqual(state, fresh());
});
