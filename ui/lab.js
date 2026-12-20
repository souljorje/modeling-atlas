(() => {
    const { change, inspect, recipes, fresh } = Cafe;
    const panels = [...document.querySelectorAll('[data-lens]')];
    const option = (items, current) =>
        items.map((x) => `<option ${x === current ? 'selected' : ''}>${x}</option>`).join('');
    const history = [{ state: fresh(), label: 'Opening stock' }];
    let cursor = 0;
    function render() {
        const { state: s, label } = history[cursor];
        const { capacity, recipe, needed, short, beans, blocked } = inspect(s);
        const order = 42 + s.served;
        const facts = {
            Order: '#' + order,
            Drink: s.drink,
            Milk: recipe.milk + ' ml',
            Beans: recipe.beans + ' g',
        };
        for (const [name, value] of Object.entries(facts))
            document.querySelector('[data-fact="' + name + '"]').textContent = value;
        const plan = !needed
            ? 'Goal reached.'
            : !s.machine
              ? 'Switch on the machine first.'
              : short || beans
                ? `To serve ${needed} more, add ${short} ml of milk and ${beans} g of beans.`
                : `You can finish the remaining ${needed} with the ingredients on hand.`;
        const messages = {
            structure: `Order #${order} requests a ${s.drink.toLowerCase()}. Its recipe connects the drink to ${recipe.beans} g of beans${recipe.milk ? ' and ' + recipe.milk + ' ml of milk' : ''}.`,
            constraints:
                blocked ||
                'Both the machine and the ingredients are ready. Try lowering the milk or turning the machine off.',
            behavior:
                blocked ||
                `Making one drink would leave ${s.milk - recipe.milk} ml of milk and ${s.beans - recipe.beans} g of beans. Try it and compare.`,
            time: `Step ${cursor} of ${history.length - 1} · ${label}. ${history.length === 1 ? 'Make a drink to create a history.' : 'Step back to inspect a previous state. A new action here starts a different future.'}`,
            knowledge: s.sensor
                ? `The sensor reports ${s.milk} ml. Disconnect it, then make a drink to see how observation differs from reality.`
                : 'The sensor reading is unknown. The stock above shows the physical café. The barista can still check it by hand.',
            decisions: `At most ${capacity} more of this drink. ${plan}`,
            living: s.sensor
                ? `The inventory display agrees with the café at ${s.milk} ml.`
                : 'The inventory display has lost contact. Reconnect the sensor to refresh it.',
        };
        for (const el of panels) {
            const lens = el.dataset.lens;
            const controls = el.querySelector('.lab-controls');
            const button = (action, text) =>
                `<button type="button" data-do="${action}">${text}</button>`;
            if (!controls.children.length) {
                controls.innerHTML =
                    '<label>Drink <select data-do="drink"></select></label>' +
                    (lens === 'decisions'
                        ? '<label>Goal <select data-do="goal"></select></label>'
                        : '') +
                    (['knowledge', 'living'].includes(lens) ? button('sensor', 'Sensor') : '') +
                    (['constraints', 'behavior'].includes(lens)
                        ? button('machine', 'Machine')
                        : '') +
                    (['constraints', 'decisions', 'living'].includes(lens)
                        ? button('low', 'Set milk to 100 ml')
                        : '') +
                    button('brew', 'Make drink') +
                    button('refill', 'Refill') +
                    button('back', 'Back') +
                    button('next', 'Forward') +
                    button('reset', 'Reset');
            }
            const get = (id) => controls.querySelector('[data-do="' + id + '"]');
            get('drink').innerHTML = option(Object.keys(recipes), s.drink);
            if (get('goal')) get('goal').innerHTML = option([5, 10, 15, 20], s.goal);
            for (const k of ['machine', 'sensor'])
                if (get(k)) {
                    get(k).textContent =
                        (k === 'sensor' ? 'Sensor' : 'Machine') + (s[k] ? ' on' : ' off');
                    get(k).setAttribute('aria-pressed', s[k]);
                }
            get('brew').disabled = !!blocked;
            get('next').disabled = cursor === history.length - 1;
            get('back').disabled = !cursor;
            el.querySelector('.lab-stock').innerHTML = [
                ['Milk', s.milk + ' ml', s.milk / 2000],
                ['Beans', s.beans + ' g', s.beans / 1000],
                ['Served', s.served, Math.min(1, s.served / s.goal)],
            ]
                .map(
                    ([key, v, r]) =>
                        `<div>${key} <strong>${v}</strong><span><i style="width:${r * 100}%"></i></span></div>`,
                )
                .join('');
            el.querySelector('.lab-note').textContent =
                (blocked && !['constraints', 'behavior'].includes(lens) ? blocked + ' ' : '') +
                messages[lens];
        }
    }
    function interact(e) {
        const target = e.target.closest('[data-do]');
        if (!target || (target.tagName === 'SELECT') !== (e.type === 'change')) return;
        const action = target.value || target.dataset.do;
        if (action === 'back') cursor--;
        else if (action === 'next') cursor++;
        else if (action === 'reset') {
            history.length = 1;
            cursor = 0;
        } else {
            const state = history[cursor].state;
            history.splice(++cursor, Infinity, {
                state: change(state, action),
                label:
                    action === 'brew'
                        ? 'Made a ' + state.drink.toLowerCase()
                        : target.tagName === 'SELECT'
                          ? 'Selected ' + action
                          : 'Changed ' + action,
            });
        }
        render();
    }
    for (const el of panels)
        for (const name of ['click', 'change']) el.addEventListener(name, interact);
    render();
})();
