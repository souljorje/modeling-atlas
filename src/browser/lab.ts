import { change, forecast, fresh, inspect, recipes } from '../cafe/cafe.ts';
import { child, children } from './dom.ts';

(() => {
    const panels = children(document, '[data-lens]', HTMLElement);
    const option = <T extends string | number>(items: T[], current: T) =>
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
            child(document, '[data-fact="' + name + '"]', Element).textContent = value;
        for (const element of children(document, '.drawing [data-milk]', SVGElement))
            element.style.display = recipe.milk ? '' : 'none';
        const structure = document.querySelectorAll('[data-plate="structure"] span');
        structure[1].textContent = 'Order ' + order;
        structure[2].textContent = s.drink;
        const behavior = document.querySelectorAll('[data-plate="behavior"] span');
        behavior[0].textContent = s.milk + ' ml';
        behavior[1].textContent = blocked ? 'Blocked' : 'Brew one';
        behavior[2].textContent = change(s, 'brew').milk + ' ml';
        const plan = !needed
            ? 'Goal reached.'
            : !s.machine
              ? 'Switch on the machine first.'
              : short || beans
                ? `To serve ${needed} more, add ${short} ml of milk and ${beans} g of beans.`
                : `You can finish the remaining ${needed} with the ingredients on hand.`;
        const messages: Record<string, string> = {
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
            const lens = el.dataset.lens ?? '';
            const reading = s.sensor ? s.milk + ' ml' : 'unknown';
            const predicted = change(s, 'brew');
            const snapshot = child(el, '.snapshot', Element);
            snapshot.innerHTML = `<b>Facts · order #${order}</b>
            <p>${s.drink} · machine ${s.machine ? 'on' : 'off'}<br>Milk sensor · ${reading}</p>
            <p><b>Preconditions</b><br>Machine on · ${s.machine ? 'yes' : 'no'}<br>Milk ≥ ${recipe.milk} ml · ${s.milk >= recipe.milk ? 'yes' : 'no'}<br>Beans ≥ ${recipe.beans} g · ${s.beans >= recipe.beans ? 'yes' : 'no'}</p>
            <p><b>Next state</b><br>${blocked ? 'Blocked. No changes.' : predicted.milk + ' ml of milk · ' + predicted.beans + ' g of beans · ' + predicted.served + ' served'}</p>
            <p><b>History · step ${cursor}</b><br>${history
                .slice(Math.max(0, cursor - 3), cursor + 1)
                .map((h, i) => `${Math.max(0, cursor - 3) + i} · ${h.label}`)
                .join('<br>')}</p>`;
            const what = child(el, '.whatif', Element);
            const select = child(what, 'select', HTMLSelectElement);
            const preview = () => {
                const {
                    capacity: possible,
                    blocked: why,
                    alternate,
                    next,
                } = forecast(s, select.value);
                child(what, 'p', Element).textContent =
                    `With that change, capacity would go from ${capacity} to ${possible} more drinks. ${why ? 'Brewing would be blocked. ' + why : 'One ' + alternate.drink.toLowerCase() + ' would leave ' + next.milk + ' ml of milk and ' + next.beans + ' g of beans.'} The milk reading would be ${alternate.sensor ? alternate.milk + ' ml' : 'unknown'}. Your shift stays unchanged.`;
            };
            select.onchange = preview;
            preview();
            const controls = child(el, '.lab-controls', Element);
            const button = (action: string, text: string) =>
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
            const get = (id: string) => controls.querySelector('[data-do="' + id + '"]');
            const need = (id: string) => child(controls, '[data-do="' + id + '"]', HTMLElement);
            const press = (id: string) =>
                child(controls, '[data-do="' + id + '"]', HTMLButtonElement);
            need('drink').innerHTML = option(Object.keys(recipes), s.drink);
            const goal = get('goal');
            if (goal) goal.innerHTML = option([5, 10, 15, 20], s.goal);
            for (const k of ['machine', 'sensor'] as const) {
                const toggle = get(k);
                if (toggle) {
                    toggle.textContent =
                        (k === 'sensor' ? 'Sensor' : 'Machine') + (s[k] ? ' on' : ' off');
                    toggle.setAttribute('aria-pressed', String(s[k]));
                }
            }
            press('brew').disabled = !!blocked;
            press('next').disabled = cursor === history.length - 1;
            press('back').disabled = !cursor;
            const stock: [name: string, value: string | number, share: number][] = [
                ['Milk', s.milk + ' ml', s.milk / 2000],
                ['Beans', s.beans + ' g', s.beans / 1000],
                ['Served', s.served, Math.min(1, s.served / s.goal)],
            ];
            child(el, '.lab-stock', Element).innerHTML = stock
                .map(
                    ([key, v, r]) =>
                        `<div>${key} <strong>${v}</strong><span><i style="width:${r * 100}%"></i></span></div>`,
                )
                .join('');
            child(el, '.lab-note', Element).textContent =
                (blocked && !['constraints', 'behavior'].includes(lens) ? blocked + ' ' : '') +
                messages[lens];
        }
    }
    function interact(e: Event) {
        if (!(e.target instanceof Element)) return;
        const target = e.target.closest('[data-do]');
        if (!(target instanceof HTMLButtonElement || target instanceof HTMLSelectElement)) return;
        if ((target.tagName === 'SELECT') !== (e.type === 'change')) return;
        const action = target.value || (target.dataset.do ?? '');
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
