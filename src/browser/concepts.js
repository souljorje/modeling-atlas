(() => {
    const panel = document.createElement('dialog');
    panel.className = 'concept-panel';
    panel.setAttribute('aria-labelledby', 'concept-title');
    document.body.append(panel);
    function show(id) {
        const row = document.getElementById(id),
            section = row.closest('.section');
        const [term, meaning, example] = [...row.cells].map((c) => c.textContent);
        const others = [...section.querySelectorAll('[data-inspect]')].filter(
            (b) => b.dataset.inspect !== id,
        );
        const comparisons = [...document.querySelectorAll('.contrast')].filter((d) =>
            d.querySelector('a[href="#' + id + '"]'),
        );
        panel.innerHTML =
            '<header class="concept-head"><span class="meta"></span><button type="button" class="close-term" aria-label="Close concept">×</button></header><div class="dialog-scroll concept-content" tabindex="0" role="region" aria-labelledby="concept-title"><h2 id="concept-title"></h2><p></p><h3>At the café</h3><p></p><div class="concept-details"></div><h3>In this topic</h3><nav></nav><a class="jump-term">Go to definition →</a></div>';
        const find = (s) => panel.querySelector(s);
        find('.meta').textContent = section.dataset.searchTitle;
        find('h2').textContent = term;
        find('p').textContent = meaning;
        find('h3+p').textContent = example;
        const graph = document.createElement('div');
        graph.className = 'neighbors';
        graph.setAttribute('aria-label', 'Related concepts');
        const incoming = document.createElement('div'),
            outgoing = document.createElement('div');
        incoming.className = outgoing.className = 'tier';
        const node = document.createElement('strong');
        node.className = 'focus-node';
        node.textContent = term;
        graph.append(incoming, node, outgoing);
        for (const [a, label, b] of Atlas.relations) {
            if (a !== id && b !== id) continue;
            const from = a === id;
            const other = from ? b : a;
            const branch = document.createElement('div');
            branch.className = 'branch';
            const button = document.createElement('button');
            button.textContent = document.getElementById(other).cells[0].textContent;
            button.dataset.inspect = other;
            const edge = document.createElement('span');
            edge.className = 'edge';
            edge.textContent = label;
            if (from) {
                branch.append(edge, button);
                outgoing.append(branch);
            } else {
                branch.append(button, edge);
                incoming.append(branch);
            }
        }
        if (!incoming.children.length && !outgoing.children.length) {
            const parent = document.createElement('a');
            parent.href = '#' + section.id;
            parent.textContent = section.dataset.searchTitle;
            const edge = document.createElement('span');
            edge.className = 'edge';
            edge.textContent = 'in topic';
            graph.append(edge, parent);
        }
        const details = find('.concept-details');
        const heading = document.createElement('h3');
        heading.textContent = 'Connections';
        details.append(heading, graph);
        if (document.documentElement.dataset.depth === 'formal') {
            const formal = document.createElement('p');
            formal.textContent = Atlas.depth[section.id][1];
            details.prepend(formal);
        }
        const seen = new Set();
        for (const d of comparisons) {
            if (seen.has(d.textContent)) continue;
            seen.add(d.textContent);
            const clone = d.cloneNode(true);
            clone.open = true;
            details.append(clone);
        }
        for (const b of others) {
            const next = document.createElement('button');
            next.dataset.inspect = b.dataset.inspect;
            next.textContent = b.textContent;
            find('nav').append(next);
        }
        find('.jump-term').href = '#' + id;
        if (!panel.open) panel.showModal();
        find('.close-term').focus();
        find('.concept-content').scrollTop = 0;
    }
    document.addEventListener(
        'click',
        (e) => {
            const button = e.target.closest('[data-inspect]');
            if (button) show(button.dataset.inspect);
            else if (e.target.closest('.concept-panel a,.close-term') || e.target === panel)
                panel.close();
        },
        true,
    );
})();
