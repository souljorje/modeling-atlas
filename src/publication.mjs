import { diagram, variants } from './diagrams.mjs';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { scene } from '../ui/scene.mjs';
import { marked } from 'marked';
import { plate } from '../ui/plates.mjs';
import { pathsFor } from '../model/routes.mjs';
const read = (p) => readFileSync(p, 'utf8');
const data = (p) => JSON.parse(read(p + '.json'));
const topics = data('content/topics'),
    path = data('content/path'),
    tech = data('content/technologies'),
    comparisons = data('content/comparisons'),
    icons = data('ui/icons');
const pages = import.meta.glob('../content/topics/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
});
for (const [key, t] of Object.entries(topics)) {
    const source = pages['../content/topics/' + key + '.md'];
    const [, title, question, body] =
        source.match(/^# (.+)\n+## (.+)\n+([\s\S]+)/) ?? assert.fail(key);
    Object.assign(t, { title, question, intro: body.trim() });
}
const order = path.flatMap((p) => p.topics);
const axes = data('content/axes');
assert.equal(order.at(-1), 'technology-atlas');
assert.deepEqual([...new Set(Object.values(axes).flat())].sort(), Object.keys(topics).sort());
for (const [k, t] of Object.entries(topics)) {
    assert(t.title && t.question && t.intro, k);
    assert.equal(new Set(t.terms?.map((r) => r.name)).size, t.terms?.length ?? 0, k);
}
const terms = Object.values(topics).flatMap((t) => t.terms || []);
const records = [...terms, ...Object.values(tech).flat()];
const lookup = new Map(records.map((r) => [r.id, r]));
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const num = (k) => String(order.indexOf(k) + 1).padStart(2, '0');
const icon = (k) =>
    `<span class="ui-icon icon" aria-hidden="true">${icons[k] ?? assert.fail(k)}</span>`;
const link = (k) => `<a href="#${k}">${esc(lookup.get(k).name)}</a>`;
const labs = {
    structure: 'What goes into an order?',
    constraints: 'Can we make it?',
    behavior: 'Predict the next state',
    time: 'Replay the shift',
    knowledge: 'What does the sensor know?',
    decisions: 'Plan the next round',
    living: 'Reconnect the display',
};
assert.deepEqual([...order].sort(), Object.keys(topics).sort());
assert.equal(lookup.size, records.length, 'Duplicate concept ID');
for (const r of records) {
    assert(/^[a-z0-9-]+$/.test(r.id) && r.name && r.meaning && r.example, r.id);
    if (r.url) assert(/^https?:/.test(r.url), r.id);
}
for (const t of Object.values(topics))
    for (const k of t.focus || [])
        assert(
            t.terms.some((r) => r.id === k),
            k,
        );
for (const [title, note, ...ids] of comparisons) {
    assert(title && note && ids.length >= 2);
    for (const id of ids) assert(lookup.has(id), id);
}
function table(rows, external = false) {
    const cols = external
        ? ['Technology', 'Primary modeling scope', 'Scope and limits']
        : ['Term', 'Meaning', 'Café example'];
    return `<table class="terms${external ? ' tech-table' : ''}" role="table"><thead role="rowgroup"><tr role="row">${cols.map((c) => `<th scope="col" role="columnheader">${c}</th>`).join('')}</tr></thead><tbody role="rowgroup">${rows
        .map((r) => {
            const title = external
                ? r.url
                    ? `<a class="tech-link" target="_blank" rel="noopener noreferrer" href="${esc(r.url)}">${esc(r.name)}${icon('arrow-up-right')}</a>`
                    : esc(r.name)
                : `<button type="button" class="inspect" aria-haspopup="dialog" data-inspect="${r.id}">${esc(r.name)}${icon('plus')}</button>`;
            return `<tr data-entry id="${r.id}" role="row">${[title, esc(r.meaning), esc(r.example)].map((v, i) => `<td role="cell" data-label="${cols[i]}">${v}</td>`).join('')}</tr>`;
        })
        .join('')}</tbody></table>`;
}
function lab(k) {
    return `<section class="lab demo" id="shift-${k}" data-lens="${k}"><span class="meta">Café No. 7 · Shared shift</span><h3>${labs[k]}</h3><div class="lab-stock"></div><div class="lab-controls"></div><p role="status" class="lab-note"></p><details class="inspect-state"><summary>Inspect model</summary><div class="snapshot"></div></details><details class="whatif"><summary>What if…</summary><label>Change <select><option value="machine">Toggle the machine</option><option value="sensor">Toggle the milk sensor</option><option value="low">Leave 100 ml of milk</option><option value="Espresso">Make espresso instead</option><option value="refill">Refill both ingredients</option></select></label><p role="status"></p></details><small>Changes follow you through the shared shift. Reset starts a fresh shift. Other exercises run separately.</small></section>`;
}
function topic(k, guide) {
    const t = topics[k],
        next = order[order.indexOf(k) + 1];
    let notes = read('content/notes/' + k + '.html').replace(/<mermaid-chart label="([^"]+)"><\/mermaid-chart>/, (_,label)=>diagram(k,label));
    if (!guide) notes = notes.replace(/<div class="practice-instruction">[\s\S]*?<\/div>/g, '');
    const art = guide && chapterArt.has(k) ? '' : plate(k);
    let body = art + (labs[k] ? lab(k) : '');
    if (t.terms) {
        const reference = table(t.terms);
        if (guide)
            body +=
                '<dl class="key-concepts">' +
                t.focus
                    .map((id) => `<dt>${link(id)}</dt><dd>${esc(lookup.get(id).meaning)}</dd>`)
                    .join('') +
                '</dl>';
        const matches = comparisons.filter((c) =>
            c.slice(2).some((id) => t.terms.some((r) => r.id === id)),
        );
        const compare = matches
            .map(
                ([title, note, ...ids]) =>
                    `<details class="contrast"><summary>Compare · ${esc(title)}</summary><p>${esc(note)}</p><dl>${ids.map((id) => `<dt>${link(id)}</dt><dd>${esc(lookup.get(id).meaning)}</dd>`).join('')}</dl></details>`,
            )
            .join('');
        body += guide
            ? notes +
              `<details class="reference-details"><summary>Concept reference · ${t.terms.length} terms</summary>${reference}</details>` +
              compare
            : reference + compare + notes;
    } else {
        body += notes;
        if (k === 'technology-atlas')
            for (const [name, rows] of Object.entries(tech))
                body += `<div class="tech-group"><h3>${esc(name)}</h3>${table(rows, true)}</div>`;
    }
    const title = esc(t.title);
    const dimensions = Object.keys(axes)
        .filter((axis) => axes[axis].includes(k))
        .map(esc)
        .join(' · ');
    return `<section class="section${guide ? ' lesson-topic' : ''}" data-search-title="${title}" id="${k}">
 ${guide ? '' : '<div class="number">' + num(k) + '</div>'}<div class="section-body"><div class="section-heading"><h2><a href="#${k}">${title}</a></h2><button class="icon-button section-permalink" data-copy="${k}" aria-label="Copy link to ${title}">${icon('link')}</button></div>
 <div class="meta taxonomy">${dimensions}</div><p class="question">${esc(t.question)}</p><p class="primer">${esc(depth[k][0])}</p><div class="intro">${marked.parse(t.intro)}</div><div class="precise"><span class="meta">Formal view</span><p>${esc(depth[k][1])}</p></div>${body}
 ${!guide && next ? `<a class="topic-next" href="#${next}">Next · ${esc(topics[next].title)} ${icon('nav-arrow-right')}</a>` : ''}</div></section>`;
}
const chapterArt = new Set();
const relations = data('content/relations');
const paths = pathsFor(data('content/routes'), topics);
const depth = data('content/depth');
for (const [a, label, b] of relations)
    assert(lookup.has(a) && label && lookup.has(b), a + ' / ' + b);
for (const k of order) assert(depth[k]?.length === 2, k);
export const dataset = {
    version: 1,
    topics,
    axes,
    path,
    paths,
    relations,
    comparisons,
    depth,
    technologies: tech,
};
export function render(guide) {
    chapterArt.clear();
    const page = read(guide ? 'ui/guide.html' : 'ui/atlas.html');
    const slots = {
        settings: read('ui/settings.html'),
        exports: read('ui/exports.html'),
        overview: read('content/overview.html'),
        scene: scene(),
        hero: read('ui/hero.html'),
    };
    for (const [, k] of page.matchAll(/name="chapter-([^"]+)"/g)) {
        const html = read('content/chapters/' + k + '.html');
        slots['chapter-' + k] = html;
        for (const [, art] of html.matchAll(/name="art-([^"]+)"/g)) {
            chapterArt.add(art);
            slots['art-' + art] = plate(art);
        }
    }
    if (guide) for (const k of order) slots['topic-' + k] = topic(k, true);
    else {
        slots.index =
            '<div class="index-grid">' +
            path
                .map(
                    (p) =>
                        `<div class="index-group"><h3>${esc(p.title)}</h3>${p.topics.map((k) => `<a href="#${k}"><span class="meta">${num(k)}</span>${esc(topics[k].title)}</a>`).join('')}</div>`,
                )
                .join('') +
            '</div>';
        slots.sections = path
            .map(
                (p, i) =>
                    `<div class="group-title"><div class="eyebrow">PART ${i + 1}</div><div><h2>${esc(p.title)}</h2><p>${esc(p.intro)}</p></div></div>${p.topics.map((k) => topic(k, false)).join('')}`,
            )
            .join('');
    }
    const expand = (s) =>
        s.replace(/<slot name="([^"]+)"><\/slot>/g, (_, k) =>
            k.startsWith('icon-') ? icon(k.slice(5)) : expand(slots[k] ?? assert.fail(k)),
        );
    let html = expand(page + read('ui/dialogs.html'));
    const examples = (html.match(/class="[^"]*\bdemo(?: |")/g) || []).length;
    html = html
        .replace(/<b>\d+<\/b> <span>interactive examples/, `<b>${examples}</b> <span>interactive examples`)
        .replace(/<b>\d+<\/b> <span>concepts/, `<b>${terms.length}</b> <span>concepts`)
        .replace(/<b>\d+<\/b> <span>topics/, `<b>${order.length}</b> <span>topics`)
        .replace(/\d+ interactive examples/, examples + ' interactive examples')
        .replace(/\d+ concepts/g, terms.length + ' concepts')
        .replace(/\d+ topics/g, order.length + ' topics');
    assert.equal((html.match(/class="section(?: lesson-topic)?" /g) || []).length, order.length);
    const styles = ['base', 'guide', 'shared', 'edition', 'swiss']
        .filter((k) => guide || k !== 'guide')
        .map((k) => read('ui/' + k + '.css'))
        .join('\n');
    const model =
        'const Cafe=(()=>{' +
        read('model/cafe.mjs').replaceAll('export ', '') +
        ';return {fresh,recipes,inspect,change,transferAllowed,forecast}})()';
    const scripts = [
        model,
        'const Atlas=' + JSON.stringify({ relations, paths, depth, diagrams:variants(guide) }).replaceAll('<', '\\u003c'),
        ...['examples', ...(guide ? ['guide'] : []), 'reader', 'lab', 'concepts', 'edition'].map(
            (k) => read('ui/' + k + '.js'),
        ),
    ];
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const seen = new Set();
    for (const id of ids) {
        assert(!seen.has(id), 'Duplicate anchor ' + id);
        seen.add(id);
    }
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g))
        assert(seen.has(id), 'Missing anchor ' + id);
    for (const r of records) assert(seen.has(r.id), 'Missing record ' + r.id);
    assert(!html.includes('<slot'));
    return { body: html, styles, scripts };
}
