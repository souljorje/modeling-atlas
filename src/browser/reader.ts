import { dismissConcept } from './concepts.ts';
import { otherNames } from './data.ts';
import { child, children, element, instance, optional } from './dom.ts';
import { closeSettings } from './header.ts';

interface Entry {
    id: string;
    title: string;
    description: string;
    detail: string;
    // The part of the description that readers see only at the Formal depth.
    formal: string;
    kind: Kind;
    group: string;
    // The title and the other names of a concept, ready to match.
    names: string[];
    search: string;
}
type Kind = 'concept' | 'topic' | 'example' | 'technology';

/* Shared reading tools. The examples and guide progress keep their own state. */
(() => {
    const byId = (id: string) => document.getElementById(id);
    // Only HTML and SVG elements take focus.
    const focusOn = (node: Element | null, options?: FocusOptions) => {
        if (node instanceof HTMLElement || node instanceof SVGElement) node.focus(options);
    };
    const clean = (value: string | null | undefined) =>
        String(value || '')
            .replace(/\s+/g, ' ')
            .trim();
    const words = (value: string) =>
        clean(value)
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    const textOf = (root: ParentNode, selector: string) =>
        clean(root.querySelector(selector)?.textContent);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const header = document.querySelector('.site-header');
    const headerOffset = () =>
        (header?.getBoundingClientRect().height || 90) +
        20 +
        (header?.classList.contains('reading') ? 0 : 42);
    const isGuide = !!document.querySelector('.chapter');
    const dialogs = children(document, '#search-panel, #diagram-dialog', HTMLDialogElement);
    const dialogState = new WeakMap<
        HTMLDialogElement,
        { opener: Element | null; restore: boolean }
    >();
    let priorOverflow: string | null = null;
    let toastTimer: number | undefined;

    function toast(message: string) {
        const node = byId('ui-toast');
        if (!node) return;
        clearTimeout(toastTimer);
        node.textContent = message;
        node.hidden = false;
        toastTimer = window.setTimeout(() => {
            node.hidden = true;
        }, 5000);
    }

    function openDialog(
        dialog: HTMLDialogElement | null,
        focusTarget: HTMLElement | null,
        opener = document.activeElement,
    ) {
        if (!dialog) return;
        closeSettings();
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
                focusOn(focusTarget || dialog.querySelector('button, input, [tabindex]'));
        });
    }

    function closeDialog(dialog: HTMLDialogElement | null, restoreFocus = true) {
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
                focusOn(state.opener, { preventScroll: true });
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
    (
        [
            ['search-close', 'search-panel'],
            ['diagram-close', 'diagram-dialog'],
        ] as const
    ).forEach(([button, dialog]) => {
        byId(button)?.addEventListener('click', () =>
            closeDialog(optional(dialog, HTMLDialogElement)),
        );
    });

    function hashId(hash: string) {
        try {
            return decodeURIComponent(hash.replace(/^#/, ''));
        } catch {
            return hash.replace(/^#/, '');
        }
    }

    function navigateTo(id: string, { push = true, focus = true, smooth = true } = {}) {
        const target = byId(id);
        if (!target) return false;
        for (let ancestor = target.parentElement; ancestor; ancestor = ancestor.parentElement) {
            if (ancestor instanceof HTMLDetailsElement) ancestor.open = true;
        }
        // A reference entry reached by a link or a search result opens its own fold too.
        const fold = target.matches('.ref-entry') && target.querySelector('details');
        if (fold) fold.open = true;
        dialogs.forEach((dialog) => closeDialog(dialog, false));
        closeSettings();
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
        if (!(event.target instanceof Element)) return;
        const link = event.target.closest('a[href]');
        // An SVG link is left to the browser.
        if (
            !(link instanceof HTMLAnchorElement) ||
            link.hasAttribute('download') ||
            (link.target && link.target !== '_self')
        )
            return;
        let url;
        try {
            url = new URL(link.getAttribute('href') ?? '', document.baseURI);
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
    const index: Entry[] = [];
    const indexedIds = new Set<string>();
    function addEntry(
        node: Element,
        title: string | undefined,
        description: string,
        kind: Kind,
        group = '',
        detail = '',
        formal = '',
    ) {
        if (!node.id || !title || indexedIds.has(node.id)) return;
        indexedIds.add(node.id);
        const also = otherNames[node.id] ?? [];
        index.push({
            id: node.id,
            title,
            description,
            detail,
            formal,
            kind,
            group,
            names: [title, ...also].map(words),
            search: words([title, ...also, description, detail, group].join(' ')),
        });
    }
    children(document, 'section[data-search-title]', HTMLElement).forEach((node) =>
        addEntry(
            node,
            node.dataset.searchTitle,
            textOf(node, '.question') || textOf(node, '.intro'),
            'topic',
            '',
            '',
            textOf(node, '.precise p'),
        ),
    );
    children(document, '.chapter', HTMLElement).forEach((node) =>
        addEntry(
            node,
            textOf(node, '.chapter-heading h2') || textOf(node, 'h2'),
            textOf(node, '.chapter-lead'),
            'topic',
            'Learning guide',
        ),
    );
    children(document, 'tr[data-entry]', HTMLTableRowElement).forEach((node) => {
        const cells = Array.from(node.cells);
        const formal = cells[1]?.querySelector('.term-depth');
        const meaning = Array.from(cells[1]?.childNodes ?? [], (part) =>
            part === formal ? '' : part.textContent,
        ).join('');
        addEntry(
            node,
            clean(cells[0]?.textContent),
            clean(meaning),
            'concept',
            node.closest('section[data-search-title]')?.getAttribute('data-search-title') || '',
            clean(cells[2]?.textContent),
            clean(formal?.textContent),
        );
    });
    children(document, '.ref-entry', HTMLElement).forEach((node) => {
        const part = (name: string) =>
            clean(
                Array.from(
                    node.querySelectorAll(`[data-search="${name}"]`),
                    (n) => n.textContent,
                ).join(' '),
            );
        addEntry(
            node,
            part('title'),
            part('description'),
            'technology',
            // The entry's own kind tells a pattern from a tool.
            textOf(node, '.meta'),
            part('detail'),
        );
    });
    children(document, '.demo', HTMLElement).forEach((node) =>
        addEntry(
            node,
            textOf(node, 'h3') || textOf(node, 'h2'),
            textOf(node, '.sentence') ||
                textOf(node, '.caption') ||
                'Explore this model by changing its inputs.',
            'example',
            node.closest('section[data-search-title]')?.getAttribute('data-search-title') ||
                textOf(node.closest('.chapter') || node, '.chapter-heading h2'),
            textOf(node, '.small'),
        ),
    );

    const searchDialog = optional('search-panel', HTMLDialogElement);
    const searchInput = optional('search-input', HTMLInputElement);
    const searchResults = byId('search-results');
    let activeFilter = 'all';
    const filterButtons = () => children(document, '.search-filters [data-filter]', HTMLElement);
    const resultLinks = () =>
        searchResults ? children(searchResults, 'a[href]', HTMLAnchorElement) : [];
    const kindLabels: Record<Kind, string> = {
        concept: 'Concept',
        topic: 'Topic',
        example: 'Interactive example',
        technology: 'Technology & patterns',
    };
    function appendHighlighted(node: Element, value: string, query: string) {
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

    // Starts a long text shortly before a word that it explains.
    function around(text: string, token: string | undefined) {
        const at = token ? words(text).indexOf(token) : 0;
        const from = at > 120 ? text.lastIndexOf(' ', at - 60) + 1 : 0;
        return (from ? '…' : '') + text.slice(from);
    }

    function renderSearch() {
        if (!searchInput || !searchResults) return;
        const query = clean(searchInput.value);
        const tokens = words(query).split(/\s+/).filter(Boolean);
        // Read on each search, so that a change of depth counts at once.
        const atFormal = document.documentElement.dataset.depth === 'formal';
        let matches = index.filter((entry) => {
            const text = atFormal ? `${entry.search} ${words(entry.formal)}` : entry.search;
            return (
                (activeFilter === 'all' || entry.kind === activeFilter) &&
                tokens.every((token) => text.includes(token))
            );
        });
        if (tokens.length) {
            const full = words(query);
            const scoreName = (name: string) =>
                (name === full ? 100 : 0) +
                (name.startsWith(full) ? 30 : 0) +
                (name.includes(full) ? 20 : 0) +
                tokens.filter((token) => name.includes(token)).length * 8;
            const score = (entry: Entry) => Math.max(...entry.names.map(scoreName));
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
                .filter((entry) => entry !== undefined)
                .concat(index.filter((entry) => entry.kind === 'example').slice(0, 3));
        }
        const shown = matches.slice(0, 40);
        const count = byId('search-count');
        if (count)
            count.textContent = query
                ? `${total} ${total === 1 ? 'result' : 'results'} for “${query}”${total > shown.length ? ` · Showing the first ${shown.length}; refine your search for more.` : ''}`
                : activeFilter === 'all'
                  ? `Explore a starting point, or search ${index.length} entries.`
                  : `${total} ${activeFilter === 'technology' ? 'technologies and patterns' : activeFilter + 's'}${total > shown.length ? ` · Showing ${shown.length}; type to narrow the list.` : ''}`;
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
            const formal = atFormal ? entry.formal : '';
            const meaning = formal ? `${entry.description} ${formal}` : entry.description;
            const shownText = words(meaning + ' ' + entry.names.join(' '));
            const useDetail =
                tokens.length &&
                entry.detail &&
                !tokens.every((token) => shownText.includes(token)) &&
                tokens.some((token) => words(entry.detail).includes(token));
            let text = meaning;
            if (useDetail) {
                const only = tokens.find(
                    (token) => !shownText.includes(token) && words(entry.detail).includes(token),
                );
                const prefix =
                    entry.kind === 'concept' || entry.kind === 'example'
                        ? 'Example: '
                        : 'Details: ';
                text = prefix + around(entry.detail, only);
            } else if (formal) {
                // A match in the Formal text alone would otherwise be cut off.
                const plain = words(entry.description + ' ' + entry.names.join(' '));
                const only = tokens.find(
                    (token) => !plain.includes(token) && words(formal).includes(token),
                );
                text = around(meaning, only);
            }
            appendHighlighted(description, text.slice(0, 230), query);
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

    function setFilter(value: string) {
        activeFilter = value;
        filterButtons().forEach((button) =>
            button.setAttribute('aria-pressed', String(button.dataset.filter === value)),
        );
        renderSearch();
    }
    function openSearch() {
        // An open concept panel would stay modal over the destination of a result.
        const opener = dismissConcept() ?? document.activeElement;
        renderSearch();
        openDialog(searchDialog, searchInput, opener);
        requestAnimationFrame(() => searchInput?.select());
    }
    byId('search-open')?.addEventListener('click', openSearch);
    searchInput?.addEventListener('input', renderSearch);
    filterButtons().forEach((button) =>
        button.addEventListener('click', () => setFilter(button.dataset.filter ?? '')),
    );
    searchDialog?.addEventListener('keydown', (event) => {
        const links = resultLinks();
        const current = links.findIndex((link) => link === document.activeElement);
        const inInput = document.activeElement === searchInput;
        if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && (inInput || current >= 0)) {
            if (!links.length) return;
            event.preventDefault();
            if (inInput) links[event.key === 'ArrowDown' ? 0 : links.length - 1].focus();
            else if (event.key === 'ArrowUp' && current === 0) searchInput?.focus();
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
    const appendix = byId('technology-atlas');
    const readingSections = isGuide
        ? children(document, '.chapter', HTMLElement).concat(appendix ? [appendix] : [])
        : children(document, 'section[data-search-title]', HTMLElement);
    const sectionTitle = (node: HTMLElement) =>
        node.dataset.searchTitle || textOf(node, '.chapter-heading h2') || textOf(node, 'h2');
    let readingIndex = -2;
    const initialHere = byId('here')?.textContent || 'Explore the models';

    function setReaderLink(id: string, target: string, label: string) {
        const link = optional(id, HTMLAnchorElement);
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
            const here = byId('here');
            const section = readingSections[active];
            if (here) here.textContent = section ? sectionTitle(section) : initialHere;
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
        }
        const distance = document.documentElement.scrollHeight - window.innerHeight;
        const progress =
            distance > 0 ? Math.max(0, Math.min(100, (window.scrollY / distance) * 100)) : 100;
        const bar = byId('read-progress');
        if (bar) bar.style.width = progress.toFixed(2) + '%';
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

    document.addEventListener('keydown', (event) => {
        if (!(event.target instanceof Element)) return;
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
    async function copyText(value: string) {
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
        focusOn(previous, { preventScroll: true });
        return copied;
    }
    async function copyLink(event: Event) {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest('button[data-copy]');
        if (!button) return;
        const id = button.getAttribute('data-copy') ?? '';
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
    }
    document.addEventListener('click', (event) => void copyLink(event));

    const drawing = document.querySelector('.drawing[data-view]');
    const scenes = () => children(document, '[data-scene]', HTMLElement);
    scenes().forEach((button) =>
        button.addEventListener('click', () => {
            if (
                !(drawing instanceof HTMLElement) ||
                !['cafe', 'model'].includes(button.dataset.scene ?? '')
            )
                return;
            drawing.dataset.view = button.dataset.scene;
            scenes().forEach((choice) =>
                choice.setAttribute(
                    'aria-pressed',
                    String(choice.dataset.scene === button.dataset.scene),
                ),
            );
            const alt = byId('alt');
            if (alt)
                alt.textContent =
                    button.dataset.scene === 'cafe'
                        ? 'A café with a striped awning, espresso counter and outdoor tables.'
                        : 'A customer places an order with a barista. The order includes a drink linked to its ingredients.';
        }),
    );

    /* Expand the current diagram, including current values in dynamic examples. */
    const diagramDialog = optional('diagram-dialog', HTMLDialogElement);
    const diagramStage = byId('diagram-stage');
    let diagram: {
        svg: SVGSVGElement;
        width: number;
        height: number;
        zoom: number;
        fitScale: number;
    } | null = null;
    let cloneNumber = 0;
    function cloneSvg(source: SVGSVGElement) {
        const node = source.cloneNode(true);
        if (!(node instanceof SVGSVGElement)) throw Error('The diagram copy is not an SVG');
        const clone = node;
        const prefix = 'zoom-' + ++cloneNumber + '-';
        const ids = new Map<string, string>();
        [clone, ...children(clone, '[id]', Element)].forEach((node) => {
            if (node.id) {
                ids.set(node.id, prefix + node.id);
                node.id = prefix + node.id;
            }
        });
        const rewrite = (value: string) =>
            value.replace(
                /url\(\s*(['"]?)#([^\s)'"\u0022]+)\1\s*\)/g,
                (whole, _quote, id: string) => (ids.has(id) ? `url(#${ids.get(id)})` : whole),
            );
        [clone, ...children(clone, '*', Element)].forEach((node) => {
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
        clone.querySelectorAll('script').forEach((node) => node.remove());
        clone.querySelectorAll('style').forEach((node) => {
            node.textContent = rewrite(String(node.textContent)).replace(
                /#([\w:.-]+)/g,
                (whole, id: string) => (ids.has(id) ? '#' + ids.get(id) : whole),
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
            (compactDiagram.matches
                ? diagramStage.clientHeight
                : Math.min(window.innerHeight * 0.68, window.innerHeight * 0.9 - 140)) - vertical,
        );
        return Math.min(availableWidth / diagram.width, availableHeight / diagram.height);
    }
    function resizeDiagram(zoom: number, reset = false) {
        if (!diagram || !diagramStage) return;
        const oldWidth = diagram.svg.getBoundingClientRect().width || diagram.width;
        const oldHeight = diagram.svg.getBoundingClientRect().height || diagram.height;
        const centerX =
            diagramStage.scrollWidth <= diagramStage.clientWidth
                ? 0.5
                : (diagramStage.scrollLeft + diagramStage.clientWidth / 2) / oldWidth;
        const centerY =
            diagramStage.scrollHeight <= diagramStage.clientHeight
                ? 0.5
                : (diagramStage.scrollTop + diagramStage.clientHeight / 2) / oldHeight;
        diagram.zoom = Math.max(0.35, Math.min(4, zoom));
        if (reset) diagram.fitScale = diagramFitScale();
        const width = diagram.width * diagram.fitScale * diagram.zoom;
        const height = diagram.height * diagram.fitScale * diagram.zoom;
        diagram.svg.style.width = width + 'px';
        diagram.svg.style.height = height + 'px';
        diagram.svg.style.maxWidth = 'none';
        element('zoom-out', HTMLButtonElement).disabled = diagram.zoom <= 0.35;
        element('zoom-in', HTMLButtonElement).disabled = diagram.zoom >= 4;
        element('zoom-fit', HTMLElement).setAttribute(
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
    function openDiagram(button: Element) {
        const figure = byId(button.getAttribute('data-diagram') ?? '') || button.closest('.figure');
        const source = Array.from(figure?.querySelectorAll('svg.pele') || [])
            .filter((svg) => svg instanceof SVGSVGElement)
            .find((svg) => svg.getClientRects().length);
        if (!figure || !source || !diagramDialog || !diagramStage) {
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
        element('diagram-title', HTMLElement).textContent = title;
        const caption =
            textOf(figure, 'figcaption') ||
            (figure.id === 'coordination-figure' ? byId('coord-text')?.textContent : '') ||
            '';
        element('diagram-caption', HTMLElement).textContent = caption;
        element('diagram-caption', HTMLElement).hidden = !caption;
        svg.setAttribute('aria-label', title);
        diagramStage.replaceChildren(svg);
        diagram = { svg, width, height, zoom: 1, fitScale: 1 };
        openDialog(diagramDialog, byId('diagram-close'), button);
        resizeDiagram(1, true);
    }
    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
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
    const diagramSurfaces = children(document, '.figure .diagram-surface', HTMLElement);
    function updateScrollHints() {
        diagramSurfaces.forEach((surface) => {
            const hint = surface.closest('.figure')?.querySelector('.scroll-hint');
            if (hint instanceof HTMLElement)
                hint.hidden = surface.scrollWidth <= surface.clientWidth + 2;
        });
    }
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(scheduleReading);
        diagramSurfaces.forEach((surface) => observer.observe(surface));
    }
    children(document, '.diagram-surface, #diagram-stage', HTMLElement).forEach((surface) => {
        let drag: { x: number; y: number; left: number; top: number } | null = null;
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
    updateReading();
    updateScrollHints();
    const initialHash = location.hash;
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    void fontsReady.then(() => {
        scheduleReading();
        if (initialHash && location.hash === initialHash)
            navigateTo(hashId(initialHash), { push: false, smooth: false });
    });
})();

// Show the chapter controls once the cover has left the viewport.
new IntersectionObserver(([entry]) => {
    if (!entry) return;
    instance(document.querySelector('.site-header'), Element, '.site-header').classList.toggle(
        'reading',
        entry.boundingClientRect.bottom < 0,
    );
}).observe(child(document, '.welcome', Element));
