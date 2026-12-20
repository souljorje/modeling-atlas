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
            '<button class="close-term" aria-label="Close concept">×</button><span class="meta"></span><h2 id="concept-title"></h2><p></p><h3>At the café</h3><p></p><div></div><h3>In this topic</h3><nav></nav><a class="jump-term">Go to definition →</a>';
        const find = (s) => panel.querySelector(s);
        find('.meta').textContent = section.dataset.searchTitle;
        find('h2').textContent = term;
        find('p').textContent = meaning;
        find('h3+p').textContent = example;
        for (const d of comparisons) {
            const clone = d.cloneNode(true);
            clone.open = true;
            find('div').append(clone);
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
        panel.scrollTop = 0;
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
