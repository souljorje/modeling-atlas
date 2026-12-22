export function pathsFor({ requires, goals }, topics) {
    function route(targets) {
        const done = new Set(),
            active = new Set();
        function include(id) {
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
