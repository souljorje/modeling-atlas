import { paths } from './data.ts';
import { child, element } from './dom.ts';
import { connectChoices } from './header.ts';

(() => {
    const depth = child(document, '#depth', HTMLSelectElement),
        goal = child(document, '#goal', HTMLSelectElement),
        skip = child(document, '#skip-basics', HTMLInputElement),
        route = child(document, '#itinerary', HTMLElement);
    for (const name of Object.keys(paths)) goal.add(new Option(name, name));
    const controls = [depth, goal, skip];
    for (const el of controls) {
        try {
            const saved = localStorage.getItem('atlas-' + el.id);
            if (el === skip) skip.checked = saved === 'true';
            else if (
                saved !== null &&
                el instanceof HTMLSelectElement &&
                [...el.options].some((o) => o.value === saved)
            )
                el.value = saved;
        } catch {
            // Storage can be blocked. The controls then keep their defaults.
        }
        el.addEventListener('change', () => {
            try {
                localStorage.setItem(
                    'atlas-' + el.id,
                    String(el === skip ? skip.checked : el.value),
                );
            } catch {
                // Storage can be blocked. The choice then lasts for this visit.
            }
            apply();
        });
    }
    connectChoices(depth);
    function apply() {
        document.documentElement.dataset.depth = depth.value;
        route.hidden = !goal.value;
        const links = child(route, 'nav', Element);
        links.replaceChildren();
        for (const key of paths[goal.value] || []) {
            if (skip.checked && ['philosophy', 'systems'].includes(key)) continue;
            const link = document.createElement('a');
            link.href = '#' + key;
            link.textContent = element(key, HTMLElement).dataset.searchTitle ?? null;
            links.append(link);
        }
    }
    apply();
})();
