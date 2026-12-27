import type { Routes } from './content.ts';

export function pathsFor({ requires, goals }: Routes, topics: object) {
    function route(targets: string[]) {
        const done = new Set<string>(),
            active = new Set<string>();
        function include(id: string) {
            if (!Object.hasOwn(topics, id)) throw Error('Unknown topic ' + id);
            if (active.has(id)) throw Error('Prerequisite cycle at ' + id);
            if (done.has(id)) return;
            active.add(id);
            for (const prerequisite of requires[id] || []) include(prerequisite);
            active.delete(id);
            done.add(id);
        }
        targets.forEach(include);
        return [...done];
    }
    route(Object.keys(requires));
    return Object.fromEntries(Object.entries(goals).map(([name, ids]) => [name, route(ids)]));
}
