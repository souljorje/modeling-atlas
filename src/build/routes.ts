import type { Routes } from './schema.ts';

export function pathsFor({ requires, goals }: Routes, topics: object) {
    const file = 'content/routes.json';
    // The record that names a topic, if one does.
    function route(targets: string[], record?: string) {
        const done = new Set<string>(),
            active = new Set<string>();
        function include(id: string, from?: string) {
            const at = from === undefined ? file : `${file}, ${from}`;
            if (!Object.hasOwn(topics, id)) throw Error(`${at}: unknown topic "${id}"`);
            if (active.has(id)) throw Error(`${file}, ${id}: prerequisite cycle`);
            if (done.has(id)) return;
            active.add(id);
            for (const prerequisite of requires[id] || []) include(prerequisite, id);
            active.delete(id);
            done.add(id);
        }
        for (const target of targets) include(target, record);
        return [...done];
    }
    route(Object.keys(requires));
    return Object.fromEntries(Object.entries(goals).map(([name, ids]) => [name, route(ids, name)]));
}
