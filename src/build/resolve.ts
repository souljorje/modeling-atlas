// Loads the records in content/, joins them once and checks them. Pages and downloads read the result.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathsFor } from './routes.ts';
import type { Concept, Content, Entry, Link } from './content.ts';

// The one place that claims the shape of the JSON content. The assertions below check IDs,
// references and required fields, not every type.
const data = <K extends keyof Content>(name: K) =>
    JSON.parse(readFileSync('content/' + name + '.json', 'utf8')) as Content[K];

function byId<T extends { id: string }>(kind: string, records: T[]) {
    const map = new Map<string, T>();
    for (const record of records) {
        assert(
            typeof record.id === 'string' && /^[a-z0-9-]+$/.test(record.id),
            `Bad ${kind} ID: ${record.id}`,
        );
        assert(!map.has(record.id), `Duplicate ${kind} ID: ${record.id}`);
        map.set(record.id, record);
    }
    return map;
}
const find = <T>(records: Map<string, T>, id: string, kind: string, from: string) =>
    records.get(id) ?? assert.fail(`Unknown ${kind} "${id}" in ${from}`);

export const path = data('path'),
    axes = data('axes'),
    depth = data('depth');
export const order = path.flatMap((part) => part.topics);
const topicRecords = data('topics'),
    conceptRecords = data('concepts'),
    placements = data('placements'),
    exampleRecords = data('examples'),
    statements = data('statements'),
    relationTypes = data('relation-types'),
    sourceRecords = data('sources'),
    technologyRecords = data('technologies'),
    comparisonRecords = data('comparisons');

for (const k of [...order, ...Object.values(axes).flat()])
    assert(Object.hasOwn(topicRecords, k), `Unknown topic "${k}" in path.json or axes.json`);
assert.equal(order.at(-1), 'technology-atlas');
assert.deepEqual([...order].sort(), Object.keys(topicRecords).sort());
assert.deepEqual([...new Set(Object.values(axes).flat())].sort(), [...order].sort());
for (const [file, records] of Object.entries({ depth, plates: data('plates') }))
    for (const k of Object.keys(records))
        assert(Object.hasOwn(topicRecords, k), `Unknown topic "${k}" in ${file}.json`);
for (const k of order) assert(depth[k]?.length === 2, 'Two depth texts for ' + k);
export const paths = pathsFor(data('routes'), topicRecords);

// The one place that words a concept's name for readers.
const label = ({ name, qualifier }: Concept) => (qualifier ? `${name} (${qualifier})` : name);
const concepts = byId('concept', conceptRecords);
for (const c of concepts.values()) assert(c.name && c.definition, 'Incomplete concept ' + c.id);
const examples = byId('example', exampleRecords);
for (const e of examples.values()) assert(e.domain && e.text, 'Incomplete example ' + e.id);

byId('placement', placements);
const positions = new Set<string>();
const joined = placements.map((p) => {
    const concept = find(concepts, p.concept, 'concept', p.id);
    assert(Object.hasOwn(topicRecords, p.topic), `Unknown topic "${p.topic}" in ${p.id}`);
    assert(typeof p.order === 'number', 'No order in ' + p.id);
    const position = p.topic + ' ' + p.order;
    assert(!positions.has(position), 'Duplicate order in ' + position);
    positions.add(position);
    assert(p.examples?.length, 'No example in ' + p.id);
    const entry: Entry = {
        id: p.id,
        concept: concept.id,
        topic: p.topic,
        name: label(concept),
        meaning: p.leadIn ? p.leadIn + ' ' + concept.definition : concept.definition,
        example: p.examples.map((id) => find(examples, id, 'example', p.id).text).join(' '),
    };
    return { entry, order: p.order };
});
// Reading order: topics as content/path.json lists them, then the order inside each topic.
joined.sort(
    (a, b) => order.indexOf(a.entry.topic) - order.indexOf(b.entry.topic) || a.order - b.order,
);
export const entries = new Map(joined.map(({ entry }) => [entry.id, entry]));
const placed = new Map<string, Entry[]>();
for (const entry of entries.values())
    placed.set(entry.concept, [...(placed.get(entry.concept) ?? []), entry]);
const placesOf = (concept: string) =>
    placed.get(concept) ?? assert.fail('Concept without a placement: ' + concept);
for (const id of concepts.keys()) placesOf(id);

// Every name and alias, in lower case, with the concepts that it names.
const labels = new Map<string, Set<Concept>>();
for (const concept of concepts.values())
    for (const name of [concept.name, ...(concept.aliases ?? [])]) {
        const key = name.toLowerCase();
        labels.set(key, (labels.get(key) ?? new Set()).add(concept));
    }
export const otherNames: Record<string, string[]> = {};
for (const [name, senses] of labels) {
    assert(
        senses.size === 1 || [...senses].every((c) => c.qualifier),
        `"${name}" names several concepts, so each needs a qualifier: ${[...senses].map((c) => c.id).join(', ')}`,
    );
    for (const concept of senses)
        if (name !== label(concept).toLowerCase())
            for (const { id } of placesOf(concept.id)) (otherNames[id] ??= []).push(name);
}

const types = byId('relation type', relationTypes);
for (const t of types.values())
    assert(t.meaning && t.wording && t.reverseWording, 'Incomplete relation type ' + t.id);
export const joinedStatements = statements.map((s) => {
    const from = `the statement ${s.subject} ${s.type} ${s.object}`;
    find(concepts, s.subject, 'concept', from);
    find(concepts, s.object, 'concept', from);
    return { ...s, type: find(types, s.type, 'relation type', from) };
});
// A neighbor opens in the current topic if it is placed there, otherwise in its first placement.
export const links: Record<string, Link[]> = {};
for (const entry of entries.values())
    for (const { subject, type, object } of joinedStatements) {
        const outgoing = subject === entry.concept;
        if (!outgoing && object !== entry.concept) continue;
        const places = placesOf(outgoing ? object : subject);
        const other = places.find((p) => p.topic === entry.topic) ?? places[0];
        (links[entry.id] ??= []).push({ wording: type.wording, other: other.id, outgoing });
    }

const sources = byId('source', sourceRecords);
for (const s of sources.values()) assert(s.title && /^https?:/.test(s.url), 'Bad source ' + s.id);
byId('technology', Object.values(technologyRecords).flat());
export const technologies = Object.entries(technologyRecords).map(
    ([group, records]) =>
        [
            group,
            records.map((t) => {
                assert(t.name && t.meaning && t.example, 'Incomplete technology ' + t.id);
                const url = t.source && find(sources, t.source, 'source', t.id).url;
                return { ...t, url };
            }),
        ] as const,
);

const pages = import.meta.glob<string>('../../content/topics/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
});
// In the order of content/topics.json, which the data downloads follow.
export const topics = Object.fromEntries(
    Object.entries(topicRecords).map(([k, record]) => {
        const source = pages['../../content/topics/' + k + '.md'];
        const [, title, question, body] =
            source?.match(/^# (.+)\n+## (.+)\n+([\s\S]+)/) ?? assert.fail('Bad topic text ' + k);
        const intro = body.trim();
        assert(intro, 'No introduction for ' + k);
        const own = [...entries.values()].filter((e) => e.topic === k);
        assert.equal(new Set(own.map((e) => e.name)).size, own.length, 'Repeated name in ' + k);
        assert(!own.length || record.focus, 'No focus list for ' + k);
        const focus = (record.focus ?? []).map((id) => {
            const entry = find(entries, id, 'placement', 'the focus list of ' + k);
            assert.equal(entry.topic, k, `${id} is not placed in ${k}`);
            return entry;
        });
        return [k, { title, question, intro, entries: own, focus }];
    }),
);

export const comparisons = comparisonRecords.map(([title, note, ...ids]) => {
    assert(title && note && ids.length >= 2, 'Incomplete comparison ' + title);
    return {
        title,
        note,
        entries: ids.map((id) => find(entries, id, 'placement', 'the comparison ' + title)),
    };
});

// The checked records, for the downloads that carry all of them.
export const dataset = {
    version: 2,
    topics: Object.fromEntries(
        Object.entries(topics).map(([k, { title, question, intro }]) => [
            k,
            { title, question, intro, focus: topicRecords[k].focus },
        ]),
    ),
    concepts: conceptRecords.map((c) => ({ ...c, label: label(c) })),
    placements,
    examples: exampleRecords,
    relationTypes,
    statements,
    sources: sourceRecords,
    technologies: technologyRecords,
    comparisons: comparisonRecords,
    axes,
    path,
    paths,
    depth,
};
