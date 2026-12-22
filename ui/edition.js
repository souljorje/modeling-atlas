(() => {
    const depth = document.querySelector('#depth'),
        goal = document.querySelector('#goal'),
        skip = document.querySelector('#skip-basics'),
        route = document.querySelector('#itinerary');
    for (const name of Object.keys(Atlas.paths)) goal.add(new Option(name, name));
    const controls = [depth, goal, skip];
    for (const el of controls) {
        try {
            const saved = localStorage.getItem('atlas-' + el.id);
            if (el === skip) skip.checked = saved === 'true';
            else if ([...el.options].some((o) => o.value === saved)) el.value = saved;
        } catch {}
        el.addEventListener('change', () => {
            try {
                localStorage.setItem('atlas-' + el.id, el === skip ? el.checked : el.value);
            } catch {}
            apply();
        });
    }
    // Reuse the stored values and change handlers for each segmented selector.
    for (const group of document.querySelectorAll('.choices[data-select]')) {
        const select = document.getElementById(group.dataset.select);
        for (const option of select.options) {
            const choice = document.createElement('button');
            choice.type = 'button';
            choice.textContent = option.textContent;
            choice.addEventListener('click', () => {
                select.value = option.value;
                select.dispatchEvent(new Event('change', { bubbles: true }));
            });
            const sync = () => choice.setAttribute('aria-pressed', String(option.selected));
            select.addEventListener('change', sync);
            sync();
            group.append(choice);
        }
    }
    function apply() {
        document.documentElement.dataset.depth = depth.value;
        route.hidden = !goal.value;
        const links = route.querySelector('nav');
        links.replaceChildren();
        for (const key of Atlas.paths[goal.value] || []) {
            if (skip.checked && ['philosophy', 'systems'].includes(key)) continue;
            const link = document.createElement('a');
            link.href = '#' + key;
            link.textContent = document.getElementById(key).dataset.searchTitle;
            links.append(link);
        }
    }
    apply();
})();
