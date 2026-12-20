/* Shared reading tools. The examples and guide progress keep their own state. */
(() => {
    'use strict';
    const byId = (id) => document.getElementById(id);
    const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
    const clean = (value) =>
        String(value || '')
            .replace(/\s+/g, ' ')
            .trim();
    const words = (value) =>
        clean(value)
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    const textOf = (root, selector) => clean(root.querySelector(selector)?.textContent);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const header = document.querySelector('.site-header');
    const headerOffset = () => (header?.getBoundingClientRect().height || 90) + 20;
    const isGuide = !!document.querySelector('.chapter');
    const dialogs = all('#search-panel, #jump, #diagram-dialog');
    const dialogState = new WeakMap();
    let priorOverflow = null;
    let toastTimer;

    function toast(message) {
        const node = byId('ui-toast');
        if (!node) return;
        clearTimeout(toastTimer);
        node.textContent = message;
        node.hidden = false;
        toastTimer = setTimeout(() => {
            node.hidden = true;
        }, 5000);
    }

    function closeTheme(restoreFocus = false) {
        const menu = byId('theme-menu');
        if (!menu || menu.hidden) return;
        menu.hidden = true;
        byId('theme-toggle')?.setAttribute('aria-expanded', 'false');
        if (restoreFocus) byId('theme-toggle')?.focus();
    }

    function openDialog(dialog, focusTarget, opener = document.activeElement) {
        if (!dialog) return;
        closeTheme();
        for (const other of dialogs) {
            if (other !== dialog && other.open) closeDialog(other, false);
        }
        if (!dialog.open) {
            if (priorOverflow === null) priorOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            dialogState.set(dialog, { opener, restore: true });
            dialog.showModal();
        }
        requestAnimationFrame(() => {
            if (dialog.open)
                (focusTarget || dialog.querySelector('button, input, [tabindex]'))?.focus();
        });
    }

    function closeDialog(dialog, restoreFocus = true) {
        if (!dialog?.open) return;
        const state = dialogState.get(dialog);
        if (state) state.restore = restoreFocus;
        dialog.close();
        if (!dialogs.some((node) => node.open) && priorOverflow !== null) {
            document.body.style.overflow = priorOverflow;
            priorOverflow = null;
        }
    }

    for (const dialog of dialogs) {
        dialog.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeDialog(dialog);
        });
        dialog.addEventListener('close', () => {
            if (!dialogs.some((node) => node.open) && priorOverflow !== null) {
                document.body.style.overflow = priorOverflow;
                priorOverflow = null;
            }
            const state = dialogState.get(dialog);
            if (state?.restore && state.opener?.isConnected && !dialogs.some((node) => node.open)) {
                state.opener.focus({ preventScroll: true });
            }
        });
        dialog.addEventListener('click', (event) => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            ) {
                closeDialog(dialog);
            }
        });
    }
    [
        ['search-close', 'search-panel'],
        ['jump-close', 'jump'],
        ['diagram-close', 'diagram-dialog'],
    ].forEach(([button, dialog]) => {
        byId(button)?.addEventListener('click', () => closeDialog(byId(dialog)));
    });

    function hashId(hash) {
        try {
            return decodeURIComponent(hash.replace(/^#/, ''));
        } catch {
            return hash.replace(/^#/, '');
        }
    }

    function navigateTo(id, { push = true, focus = true, smooth = true } = {}) {
        const target = byId(id);
        if (!target) return false;
        for (let ancestor = target.parentElement; ancestor; ancestor = ancestor.parentElement) {
            if (ancestor.tagName === 'DETAILS') ancestor.open = true;
        }
        dialogs.forEach((dialog) => closeDialog(dialog, false));
        closeTheme();
        if (push && hashId(location.hash) !== id) {
            try {
                history.pushState(null, '', '#' + encodeURIComponent(id));
            } catch {
                location.hash = id;
            }
        }
        requestAnimationFrame(() => {
            if (focus) {
                if (
                    !target.matches('a[href], button, input, select, textarea, summary, [tabindex]')
                )
                    target.tabIndex = -1;
                target.focus({ preventScroll: true });
            }
            const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
            window.scrollTo({
                top: Math.max(0, top),
                behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto',
            });
            updateReading();
        });
        return true;
    }

    document.addEventListener('click', (event) => {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        )
            return;
        const link = event.target.closest('a[href]');
        if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self'))
            return;
        let url;
        try {
            url = new URL(link.getAttribute('href'), document.baseURI);
        } catch {
            return;
        }
        if (
            url.origin !== location.origin ||
            url.pathname !== location.pathname ||
            url.search !== location.search ||
            !url.hash
        )
            return;
        const id = hashId(url.hash);
        if (!byId(id)) return;
        event.preventDefault();
        navigateTo(id);
    });
    window.addEventListener('hashchange', () =>
        navigateTo(hashId(location.hash), { push: false, smooth: false }),
    );
    window.addEventListener('popstate', () => {
        if (location.hash) navigateTo(hashId(location.hash), { push: false, smooth: false });
    });

    /* A single index serves terms, topics, technologies and interactive examples. */
    const index = [];
    const indexedIds = new Set();
    function addEntry(node, title, description, kind, group = '', detail = '') {
        if (!node.id || !title || indexedIds.has(node.id)) return;
        indexedIds.add(node.id);
        index.push({
            id: node.id,
            title,
            description,
            detail,
            kind,
            group,
            titleSearch: words(title),
            search: words([title, description, detail, group].join(' ')),
        });
    }
    all('section[data-search-title]').forEach((node) =>
        addEntry(
            node,
            node.dataset.searchTitle,
            textOf(node, '.question') || textOf(node, '.intro'),
            'topic',
        ),
    );
    all('.chapter').forEach((node) =>
        addEntry(
            node,
            textOf(node, '.chapter-heading h2') || textOf(node, 'h2'),
            textOf(node, '.chapter-lead'),
            'topic',
            'Learning guide',
        ),
    );
    all('tr[data-entry]').forEach((node) => {
        const cells = Array.from(node.cells);
        const technology = !!node.closest('#technology-atlas');
        addEntry(
            node,
            clean(cells[0]?.textContent),
            clean(cells[1]?.textContent),
            technology ? 'technology' : 'concept',
            node.closest('section[data-search-title]')?.dataset.searchTitle || '',
            clean(cells[2]?.textContent),
        );
    });
    all('.demo').forEach((node) =>
        addEntry(
            node,
            textOf(node, 'h3') || textOf(node, 'h2'),
            textOf(node, '.sentence') ||
                textOf(node, '.caption') ||
                'Explore this model by changing its inputs.',
            'example',
            node.closest('section[data-search-title]')?.dataset.searchTitle ||
                textOf(node.closest('.chapter') || node, '.chapter-heading h2'),
            textOf(node, '.small'),
        ),
    );

    const searchDialog = byId('search-panel');
    const searchInput = byId('search-input');
    const searchResults = byId('search-results');
    let activeFilter = 'all';
    const kindLabels = {
        concept: 'Concept',
        topic: 'Topic',
        example: 'Interactive example',
        technology: 'Technology',
    };
    function appendHighlighted(node, value, query) {
        const terms = [
            ...new Set(
                clean(query)
                    .split(/\s+/)
                    .filter((term) => term.length > 1),
            ),
        ];
        if (!terms.length) {
            node.textContent = value;
            return;
        }
        const escaped = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        const expression = new RegExp('(' + escaped.join('|') + ')', 'gi');
        let position = 0;
        for (const match of value.matchAll(expression)) {
            node.append(document.createTextNode(value.slice(position, match.index)));
            const mark = document.createElement('mark');
            mark.textContent = match[0];
            node.append(mark);
            position = match.index + match[0].length;
        }
        node.append(document.createTextNode(value.slice(position)));
    }

    function renderSearch() {
        if (!searchInput || !searchResults) return;
        const query = clean(searchInput.value);
        const tokens = words(query).split(/\s+/).filter(Boolean);
        let matches = index.filter(
            (entry) =>
                (activeFilter === 'all' || entry.kind === activeFilter) &&
                tokens.every((token) => entry.search.includes(token)),
        );
        if (tokens.length) {
            const full = words(query);
            const score = (entry) =>
                (entry.titleSearch === full ? 100 : 0) +
                (entry.titleSearch.startsWith(full) ? 30 : 0) +
                (entry.titleSearch.includes(full) ? 20 : 0) +
                tokens.filter((token) => entry.titleSearch.includes(token)).length * 8;
            matches.sort((a, b) => score(b) - score(a));
        }
        const total = matches.length;
        if (!query && activeFilter === 'all') {
            const featured = isGuide
                ? [
                      'see-the-system',
                      'metamodeling',
                      'structure',
                      'behavior',
                      'operations',
                      'living',
                  ]
                : ['philosophy', 'metamodeling', 'structure', 'behavior', 'operations', 'living'];
            matches = featured
                .map((id) => index.find((entry) => entry.id === id))
                .filter(Boolean)
                .concat(index.filter((entry) => entry.kind === 'example').slice(0, 3));
        }
        const shown = matches.slice(0, 40);
        const count = byId('search-count');
        if (count)
            count.textContent = query
                ? `${total} ${total === 1 ? 'result' : 'results'} for “${query}”${total > shown.length ? ` · Showing the first ${shown.length}; refine your search for more.` : ''}`
                : activeFilter === 'all'
                  ? `Explore a starting point, or search ${index.length} entries.`
                  : `${total} ${activeFilter === 'technology' ? 'technologies' : activeFilter + 's'}${total > shown.length ? ` · Showing ${shown.length}; type to narrow the list.` : ''}`;
        searchResults.replaceChildren();
        for (const entry of shown) {
            const link = document.createElement('a');
            link.href = '#' + encodeURIComponent(entry.id);
            const kind = document.createElement('span');
            kind.className = 'result-kind';
            kind.textContent = kindLabels[entry.kind] + (entry.group ? ' · ' + entry.group : '');
            const title = document.createElement('span');
            appendHighlighted(title, entry.title, query);
            const description = document.createElement('small');
            const useDetail =
                tokens.length &&
                entry.detail &&
                !tokens.every((token) =>
                    words(entry.description + ' ' + entry.title).includes(token),
                ) &&
                tokens.some((token) => words(entry.detail).includes(token));
            appendHighlighted(
                description,
                (useDetail
                    ? (entry.kind === 'technology' ? 'Scope: ' : 'Example: ') + entry.detail
                    : entry.description
                ).slice(0, 230),
                query,
            );
            link.append(kind, title, description);
            searchResults.append(link);
        }
        if (!shown.length) {
            const message = document.createElement('p');
            message.className = 'search-empty';
            message.textContent =
                activeFilter === 'all'
                    ? 'No matching entries. Try a broader word, such as “state”, “rule” or “model”.'
                    : 'No matches in this filter. Try All, or use a broader word.';
            const reset = document.createElement('button');
            reset.type = 'button';
            reset.className = 'plain';
            reset.textContent = 'Clear search';
            reset.addEventListener('click', () => {
                searchInput.value = '';
                setFilter('all');
                searchInput.focus();
            });
            searchResults.append(message, reset);
        }
        searchResults.scrollTop = 0;
    }

    function setFilter(value) {
        activeFilter = value;
        all('.search-filters [data-filter]').forEach((button) =>
            button.setAttribute('aria-pressed', String(button.dataset.filter === value)),
        );
        renderSearch();
    }
    function openSearch() {
        renderSearch();
        openDialog(searchDialog, searchInput);
        requestAnimationFrame(() => searchInput?.select());
    }
    byId('search-open')?.addEventListener('click', openSearch);
    searchInput?.addEventListener('input', renderSearch);
    all('.search-filters [data-filter]').forEach((button) =>
        button.addEventListener('click', () => setFilter(button.dataset.filter)),
    );
    searchDialog?.addEventListener('keydown', (event) => {
        const links = all('a[href]', searchResults);
        const current = links.indexOf(document.activeElement);
        const inInput = document.activeElement === searchInput;
        if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && (inInput || current >= 0)) {
            if (!links.length) return;
            event.preventDefault();
            if (inInput) links[event.key === 'ArrowDown' ? 0 : links.length - 1].focus();
            else if (event.key === 'ArrowUp' && current === 0) searchInput.focus();
            else
                links[
                    Math.max(
                        0,
                        Math.min(links.length - 1, current + (event.key === 'ArrowDown' ? 1 : -1)),
                    )
                ].focus();
        } else if (event.key === 'Enter' && inInput && links[0]) {
            event.preventDefault();
            links[0].click();
        }
    });

    /* Contents and the quiet reading bar follow the same chapter/section order. */
    const readingSections = isGuide
        ? all('.chapter').concat(byId('technology-atlas') ? [byId('technology-atlas')] : [])
        : all('section[data-search-title]');
    const sectionTitle = (node) =>
        node.dataset.searchTitle || textOf(node, '.chapter-heading h2') || textOf(node, 'h2');
    let readingIndex = -2;
    let currentSection = '';
    let jumpTab = 'topics';
    const initialHere = byId('here')?.textContent || 'Explore the models';
    const jumpList = byId('jump-list');
    function jumpHeading(label) {
        const title = document.createElement('p');
        title.className = 'jump-group';
        title.textContent = label;
        jumpList.append(title);
    }
    function jumpLink(id, title, number = '', note = '') {
        const link = document.createElement('a');
        link.href = '#' + encodeURIComponent(id);
        if (number) {
            const meta = document.createElement('span');
            meta.className = 'jump-number';
            meta.textContent = number;
            link.append(meta);
        }
        const label = document.createElement('span');
        label.textContent = title;
        link.append(label);
        if (note) {
            const meta = document.createElement('span');
            meta.className = 'meta';
            meta.style.marginLeft = 'auto';
            meta.textContent = note;
            link.append(meta);
        }
        if (id === currentSection) link.setAttribute('aria-current', 'location');
        jumpList.append(link);
    }
    function renderJump(tab = jumpTab) {
        if (!jumpList) return;
        jumpTab = tab;
        all('.jump-tabs [data-tab]').forEach((button) =>
            button.setAttribute('aria-pressed', String(button.dataset.tab === tab)),
        );
        jumpList.replaceChildren();
        if (tab === 'examples') {
            jumpHeading('Change a value. See what follows.');
            index
                .filter((entry) => entry.kind === 'example')
                .forEach((entry, i) =>
                    jumpLink(entry.id, entry.title, String(i + 1).padStart(2, '0')),
                );
        } else if (isGuide) {
            jumpHeading('At your own pace');
            all('.chapter').forEach((node, i) =>
                jumpLink(node.id, sectionTitle(node), String(i + 1).padStart(2, '0')),
            );
            if (byId('technology-atlas')) {
                jumpHeading('Reference');
                jumpLink('technology-atlas', 'Technology and standards atlas');
            }
        } else {
            const seen = new Set();
            all('.index-group').forEach((group) => {
                jumpHeading(textOf(group, 'h3'));
                all('a[href^="#"]', group).forEach((link) => {
                    const id = hashId(link.getAttribute('href'));
                    const node = byId(id);
                    if (!node || seen.has(id)) return;
                    seen.add(id);
                    jumpLink(id, sectionTitle(node), textOf(link, '.meta'));
                });
            });
            readingSections
                .filter((node) => !seen.has(node.id))
                .forEach((node) => {
                    if (node.id === 'technology-atlas') jumpHeading('Reference');
                    jumpLink(node.id, sectionTitle(node));
                });
        }
        jumpList.scrollTop = 0;
    }
    function openJump(tab) {
        renderJump(tab);
        openDialog(byId('jump'), byId('jump-close'));
    }
    byId('browse')?.addEventListener('click', () => openJump('topics'));
    byId('examples')?.addEventListener('click', () => openJump('examples'));
    all('.jump-tabs [data-tab]').forEach((button) =>
        button.addEventListener('click', () => renderJump(button.dataset.tab)),
    );

    function setReaderLink(id, target, label) {
        const link = byId(id);
        if (!link) return;
        link.href = '#' + encodeURIComponent(target);
        link.setAttribute('aria-label', label);
        link.title = label;
    }
    function updateReading() {
        const threshold = headerOffset() + 2;
        let active = -1;
        readingSections.forEach((section, i) => {
            if (section.getBoundingClientRect().top <= threshold) active = i;
        });
        if (active !== readingIndex) {
            readingIndex = active;
            currentSection = readingSections[active]?.id || '';
            if (byId('here'))
                byId('here').textContent =
                    active >= 0 ? sectionTitle(readingSections[active]) : initialHere;
            const prev = readingSections[active - 1];
            const next = readingSections[active + 1];
            setReaderLink(
                'reader-prev',
                prev?.id || 'top',
                prev ? 'Previous: ' + sectionTitle(prev) : 'Back to top',
            );
            setReaderLink(
                'reader-next',
                next?.id || 'top',
                next ? 'Next: ' + sectionTitle(next) : 'Back to top',
            );
            all('a[href]', jumpList || document.createElement('div')).forEach((link) => {
                if (hashId(link.getAttribute('href')) === currentSection)
                    link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        }
        const distance = document.documentElement.scrollHeight - window.innerHeight;
        const progress =
            distance > 0 ? Math.max(0, Math.min(100, (window.scrollY / distance) * 100)) : 100;
        if (byId('read-progress')) byId('read-progress').style.width = progress.toFixed(2) + '%';
    }
    let scrollFrame = 0;
    function scheduleReading() {
        if (!scrollFrame)
            scrollFrame = requestAnimationFrame(() => {
                scrollFrame = 0;
                updateReading();
                updateScrollHints();
            });
    }
    window.addEventListener('scroll', scheduleReading, { passive: true });
    window.addEventListener('resize', scheduleReading, { passive: true });
    document.addEventListener('toggle', scheduleReading, true);
    document.addEventListener('guide-progress-change', scheduleReading);

    /* The visible menu delegates theme persistence to the existing native select. */
    const themeSelect = byId('theme');
    const themeToggle = byId('theme-toggle');
    const themeMenu = byId('theme-menu');
    function syncThemeMenu() {
        const value = themeSelect?.value || 'system';
        all('[data-theme-value]', themeMenu || document.createElement('div')).forEach((button) => {
            const checked = button.dataset.themeValue === value;
            button.setAttribute('aria-checked', String(checked));
            button.tabIndex = checked ? 0 : -1;
            if (checked && themeToggle) {
                const icon = button.querySelector('.ui-icon') || button.querySelector('svg');
                if (icon) themeToggle.replaceChildren(icon.cloneNode(true));
            }
        });
        themeToggle?.setAttribute('aria-label', 'Appearance: ' + value);
    }
    function openTheme() {
        if (!themeMenu) return;
        themeMenu.hidden = false;
        themeToggle?.setAttribute('aria-expanded', 'true');
        themeMenu.querySelector('[aria-checked="true"]')?.focus();
    }
    themeToggle?.addEventListener('click', () =>
        themeMenu?.hidden ? openTheme() : closeTheme(true),
    );
    themeToggle?.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            openTheme();
        }
    });
    all('[data-theme-value]', themeMenu || document.createElement('div')).forEach((button) =>
        button.addEventListener('click', () => {
            if (!themeSelect) return;
            themeSelect.value = button.dataset.themeValue;
            themeSelect.dispatchEvent(new Event('change', { bubbles: true }));
            syncThemeMenu();
            closeTheme(true);
        }),
    );
    themeSelect?.addEventListener('change', syncThemeMenu);
    themeMenu?.addEventListener('keydown', (event) => {
        const buttons = all('[data-theme-value]', themeMenu);
        const current = buttons.indexOf(document.activeElement);
        if (event.key === 'Escape') {
            event.preventDefault();
            closeTheme(true);
        } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
            event.preventDefault();
            const next =
                event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? buttons.length - 1
                      : (current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) %
                        buttons.length;
            buttons[next]?.focus();
        }
    });
    document.addEventListener('click', (event) => {
        if (!event.target.closest('.appearance')) closeTheme();
    });
    document.addEventListener('focusin', (event) => {
        if (!event.target.closest('.appearance')) closeTheme();
    });
    window.addEventListener('storage', (event) => {
        if (
            event.key === 'modeling-atlas-theme' &&
            themeSelect &&
            ['system', 'light', 'dark'].includes(event.newValue)
        ) {
            themeSelect.value = event.newValue;
            document.documentElement.dataset.theme = event.newValue;
            syncThemeMenu();
        }
    });
    syncThemeMenu();

    document.addEventListener('keydown', (event) => {
        const editable = event.target.closest(
            'input, textarea, select, [contenteditable="true"], [role="textbox"]',
        );
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            openSearch();
        } else if (
            event.key === '/' &&
            !editable &&
            !event.metaKey &&
            !event.ctrlKey &&
            !event.altKey &&
            !dialogs.some((dialog) => dialog.open)
        ) {
            event.preventDefault();
            openSearch();
        }
    });

    /* Link sharing reports success only when the browser actually copied it. */
    async function copyText(value) {
        if (navigator.clipboard?.writeText) {
            try {
                await navigator.clipboard.writeText(value);
                return true;
            } catch {
                /* Local files may deny the modern clipboard API. */
            }
        }
        const previous = document.activeElement;
        const input = document.createElement('textarea');
        input.value = value;
        input.setAttribute('readonly', '');
        input.style.cssText = 'position:fixed;left:-10000px;top:0;opacity:0';
        document.body.append(input);
        input.select();
        let copied = false;
        try {
            copied = document.execCommand('copy');
        } catch {
            /* The visible fallback below is truthful. */
        }
        input.remove();
        previous?.focus({ preventScroll: true });
        return copied;
    }
    document.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-copy]');
        if (!button) return;
        const id = button.dataset.copy;
        if (!byId(id)) return;
        const url = new URL(location.href);
        url.hash = id;
        const copied = await copyText(url.href);
        if (copied) toast('Section link copied.');
        else {
            navigateTo(id);
            toast(
                'Copy is unavailable here. The address now points to this section; copy it from your address bar.',
            );
        }
    });

    const drawing = document.querySelector('.drawing[data-view]');
    all('[data-scene]').forEach((button) =>
        button.addEventListener('click', () => {
            if (!drawing || !['cafe', 'model'].includes(button.dataset.scene)) return;
            drawing.dataset.view = button.dataset.scene;
            all('[data-scene]').forEach((choice) =>
                choice.setAttribute(
                    'aria-pressed',
                    String(choice.dataset.scene === button.dataset.scene),
                ),
            );
            if (byId('alt'))
                byId('alt').textContent =
                    button.dataset.scene === 'cafe'
                        ? 'A café with a striped awning, espresso counter and outdoor tables.'
                        : 'The customer places an order. A barista prepares the drink using the ingredients shown.';
        }),
    );

    /* Expand the current diagram, including current values in dynamic examples. */
    const diagramDialog = byId('diagram-dialog');
    const diagramStage = byId('diagram-stage');
    let diagram = null;
    let cloneNumber = 0;
    function cloneSvg(source) {
        const clone = source.cloneNode(true);
        const prefix = 'zoom-' + ++cloneNumber + '-';
        const ids = new Map();
        [clone, ...all('[id]', clone)].forEach((node) => {
            if (node.id) {
                ids.set(node.id, prefix + node.id);
                node.id = prefix + node.id;
            }
        });
        const rewrite = (value) =>
            value.replace(/url\(\s*(['"]?)#([^\s)'"\u0022]+)\1\s*\)/g, (whole, quote, id) =>
                ids.has(id) ? `url(#${ids.get(id)})` : whole,
            );
        [clone, ...all('*', clone)].forEach((node) => {
            for (const attribute of Array.from(node.attributes)) {
                if (/^on/i.test(attribute.name)) {
                    node.removeAttribute(attribute.name);
                    continue;
                }
                let value = rewrite(attribute.value);
                if (
                    ['href', 'xlink:href'].includes(attribute.name) &&
                    value[0] === '#' &&
                    ids.has(value.slice(1))
                )
                    value = '#' + ids.get(value.slice(1));
                if (['aria-labelledby', 'aria-describedby'].includes(attribute.name))
                    value = value
                        .split(/\s+/)
                        .map((id) => ids.get(id) || id)
                        .join(' ');
                if (value !== attribute.value) node.setAttribute(attribute.name, value);
            }
        });
        all('script', clone).forEach((node) => node.remove());
        all('style', clone).forEach((node) => {
            node.textContent = rewrite(node.textContent).replace(/#([\w:.-]+)/g, (whole, id) =>
                ids.has(id) ? '#' + ids.get(id) : whole,
            );
        });
        clone.removeAttribute('tabindex');
        clone.removeAttribute('aria-hidden');
        clone.setAttribute('role', 'img');
        return clone;
    }

    const compactDiagram = matchMedia('(max-width: 720px), (max-height: 500px)');
    function diagramFitScale() {
        if (!diagram || !diagramStage) return 1;
        const style = getComputedStyle(diagramStage);
        const horizontal = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
        const vertical = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
        const availableWidth = Math.max(120, diagramStage.clientWidth - horizontal);
        const availableHeight = Math.max(
            160,
            (compactDiagram.matches ? diagramStage.clientHeight :
                Math.min(window.innerHeight * 0.68, window.innerHeight * 0.9 - 140)) - vertical,
        );
        return Math.min(availableWidth / diagram.width, availableHeight / diagram.height);
    }
    function resizeDiagram(zoom, reset = false) {
        if (!diagram || !diagramStage) return;
        const oldWidth = diagram.svg.getBoundingClientRect().width || diagram.width;
        const oldHeight = diagram.svg.getBoundingClientRect().height || diagram.height;
        const centerX = diagramStage.scrollWidth <= diagramStage.clientWidth ? 0.5 :
            (diagramStage.scrollLeft + diagramStage.clientWidth / 2) / oldWidth;
        const centerY = diagramStage.scrollHeight <= diagramStage.clientHeight ? 0.5 :
            (diagramStage.scrollTop + diagramStage.clientHeight / 2) / oldHeight;
        diagram.zoom = Math.max(0.35, Math.min(4, zoom));
        if (reset) diagram.fitScale = diagramFitScale();
        const width = diagram.width * diagram.fitScale * diagram.zoom;
        const height = diagram.height * diagram.fitScale * diagram.zoom;
        diagram.svg.style.width = width + 'px';
        diagram.svg.style.height = height + 'px';
        diagram.svg.style.maxWidth = 'none';
        byId('zoom-out').disabled = diagram.zoom <= 0.35;
        byId('zoom-in').disabled = diagram.zoom >= 4;
        byId('zoom-fit').setAttribute(
            'aria-label',
            'Fit diagram to the window. Current zoom ' +
                Math.round(diagram.zoom * 100) +
                ' percent of fit.',
        );
        if (reset) {
            diagramStage.scrollLeft = 0;
            diagramStage.scrollTop = 0;
        } else {
            diagramStage.scrollLeft = centerX * width - diagramStage.clientWidth / 2;
            diagramStage.scrollTop = centerY * height - diagramStage.clientHeight / 2;
        }
    }
    function openDiagram(button) {
        const figure = byId(button.dataset.diagram) || button.closest('.figure');
        const source = Array.from(figure?.querySelectorAll('svg.pele') || []).find(svg=>svg.getClientRects().length);
        if (!source || !diagramDialog || !diagramStage) {
            toast('This diagram is still loading. Try again in a moment.');
            return;
        }
        const svg = cloneSvg(source);
        const viewBox = (source.getAttribute('viewBox') || source.getAttribute('viewbox') || '')
            .trim()
            .split(/[\s,]+/)
            .map(Number);
        const width =
            viewBox.length === 4 && viewBox[2] > 0
                ? viewBox[2]
                : source.getBoundingClientRect().width || 900;
        const height =
            viewBox.length === 4 && viewBox[3] > 0
                ? viewBox[3]
                : source.getBoundingClientRect().height || 260;
        const title =
            source.getAttribute('aria-label') ||
            textOf(figure.closest('.demo') || figure, 'h3') ||
            textOf(figure.closest('section') || figure, 'h2') ||
            'Explore the diagram';
        byId('diagram-title').textContent = title;
        const caption =
            textOf(figure, 'figcaption') ||
            (figure.id === 'coordination-figure' ? byId('coord-text')?.textContent : '') ||
            '';
        byId('diagram-caption').textContent = caption;
        byId('diagram-caption').hidden = !caption;
        svg.setAttribute('aria-label', title);
        diagramStage.replaceChildren(svg);
        diagram = { svg, width, height, zoom: 1, fitScale: 1 };
        openDialog(diagramDialog, byId('diagram-close'), button);
        resizeDiagram(1, true);
    }
    document.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-diagram]');
        if (button) openDiagram(button);
    });
    byId('zoom-in')?.addEventListener('click', () => diagram && resizeDiagram(diagram.zoom * 1.25));
    byId('zoom-out')?.addEventListener(
        'click',
        () => diagram && resizeDiagram(diagram.zoom / 1.25),
    );
    byId('zoom-fit')?.addEventListener('click', () => resizeDiagram(1, true));
    diagramDialog?.addEventListener('keydown', (event) => {
        if (!diagram || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key === '+' || event.key === '=') {
            event.preventDefault();
            resizeDiagram(diagram.zoom * 1.25);
        }
        if (event.key === '-') {
            event.preventDefault();
            resizeDiagram(diagram.zoom / 1.25);
        }
        if (event.key === '0') {
            event.preventDefault();
            resizeDiagram(1, true);
        }
    });
    window.addEventListener(
        'resize',
        () => {
            if (diagramDialog?.open && diagram?.zoom === 1) resizeDiagram(1, true);
        },
        { passive: true },
    );

    /* Pointer dragging complements native touch, trackpad and keyboard scrolling. */
    const diagramSurfaces = all('.figure .diagram-surface');
    function updateScrollHints() {
        diagramSurfaces.forEach((surface) => {
            const hint = surface.closest('.figure')?.querySelector('.scroll-hint');
            if (hint) hint.hidden = surface.scrollWidth <= surface.clientWidth + 2;
        });
    }
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(scheduleReading);
        diagramSurfaces.forEach((surface) => observer.observe(surface));
    }
    all('.diagram-surface, #diagram-stage').forEach((surface) => {
        let drag = null;
        const canPan = () =>
            surface.scrollWidth > surface.clientWidth + 2 ||
            surface.scrollHeight > surface.clientHeight + 2;
        surface.addEventListener('pointerenter', () => {
            surface.style.cursor = canPan() ? 'grab' : '';
        });
        surface.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'touch' || event.button !== 0 || !canPan()) return;
            drag = {
                x: event.clientX,
                y: event.clientY,
                left: surface.scrollLeft,
                top: surface.scrollTop,
            };
            surface.setPointerCapture(event.pointerId);
            surface.style.cursor = 'grabbing';
            event.preventDefault();
        });
        surface.addEventListener('pointermove', (event) => {
            if (!drag) return;
            surface.scrollLeft = drag.left - event.clientX + drag.x;
            surface.scrollTop = drag.top - event.clientY + drag.y;
        });
        const stop = () => {
            drag = null;
            surface.style.cursor = canPan() ? 'grab' : '';
        };
        surface.addEventListener('pointerup', stop);
        surface.addEventListener('pointercancel', stop);
        surface.addEventListener('lostpointercapture', stop);
    });

    renderSearch();
    renderJump();
    updateReading();
    updateScrollHints();
    const initialHash = location.hash;
    const fontsReady = document.fonts?.ready || Promise.resolve();
    fontsReady.then(() => {
        scheduleReading();
        if (initialHash && location.hash === initialHash)
            navigateTo(hashId(initialHash), { push: false, smooth: false });
    });
})();
