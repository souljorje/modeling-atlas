// Loads the records in content/, joins them once and checks them. Pages and downloads read the result.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathsFor } from './routes.ts';
import { files } from './schema.ts';
import type { Concept, Content, Reference, Source } from './schema.ts';
import type { Entry, Link } from './content.ts';

// How many steps of an issue's path lead to a record. The default is one.
const recordSteps: Partial<Record<keyof Content, number>> = {
    technologies: 2,
    routes: 2,
};
// The start of a message about a record: its file, the record and the field.
const where = (name: keyof Content, record?: string, field?: string) =>
    `content/${name}.json` +
    (record === undefined ? '' : `, ${record}`) +
    (field ? `: ${field}` : '');
// Names the record by its key in a map, and in a list by its ID, or by its position if it has none.
function describe(
    name: keyof Content,
    json: unknown,
    path: PropertyKey[],
    steps = recordSteps[name] ?? 1,
) {
    let value: unknown = json;
    for (const key of path.slice(0, steps))
        value = (value as Record<PropertyKey, unknown> | undefined)?.[key];
    const id = (value as { id?: unknown } | undefined)?.id;
    const key = path[Math.min(steps, path.length) - 1];
    const record = typeof key !== 'number' ? key : typeof id === 'string' && id ? id : `[${key}]`;
    const field = path
        .slice(steps)
        .map((step) => (typeof step === 'number' ? `[${step}]` : `.${String(step)}`))
        .join('')
        .replace(/^\./, '');
    return where(name, record === undefined ? undefined : String(record), field);
}

// Reads every file and checks its shape, and reports all shape errors at once.
function load() {
    const problems: string[] = [];
    const loaded = Object.entries(files).map(([file, schema]) => {
        const name = file as keyof Content;
        let json: unknown;
        try {
            json = JSON.parse(readFileSync(`content/${name}.json`, 'utf8'));
        } catch (error) {
            problems.push(`content/${name}.json: ${String(error)}`);
            return [name, json];
        }
        const issues = schema.safeParse(json, { reportInput: true }).error?.issues ?? [];
        for (const issue of issues) {
            const at = describe(name, json, issue.path);
            if (issue.code === 'unrecognized_keys')
                problems.push(`${at}: unknown field "${issue.keys.join('", "')}"`);
            else if (issue.code === 'invalid_type' && issue.input === undefined)
                problems.push(`${at}: missing`);
            else {
                const received =
                    issue.code === 'invalid_value'
                        ? `, received ${JSON.stringify(issue.input)}`
                        : '';
                problems.push(`${at}: ${issue.message.replace(/^Invalid \w+: /, '')}${received}`);
            }
        }
        // The file as written, not a parsed copy, so that the downloads keep its order of fields.
        return [name, json];
    });
    assert(!problems.length, 'Content with a wrong shape:\n' + problems.join('\n'));
    return Object.fromEntries(loaded) as Content;
}
const content = load();

function byId<T extends { id: string }>(kind: string, file: keyof Content, records: T[]) {
    const map = new Map<string, T>();
    for (const record of records) {
        assert(!map.has(record.id), `${where(file, record.id)}: duplicate ${kind} ID`);
        map.set(record.id, record);
    }
    return map;
}
const find = <T>(records: Map<string, T>, id: string, kind: string, from: string) =>
    records.get(id) ?? assert.fail(`${from}: unknown ${kind} "${id}"`);

export const { path, axes, depth, plates } = content;
export const order = path.flatMap((part) => part.topics);
const {
    topics: topicRecords,
    concepts: conceptRecords,
    placements,
    examples: exampleRecords,
    statements,
    'relation-types': relationTypes,
    sources: sourceRecords,
    technologies: technologyRecords,
    comparisons: comparisonRecords,
} = content;

for (const [i, part] of path.entries())
    for (const k of part.topics)
        assert(Object.hasOwn(topicRecords, k), `${where('path', `[${i}]`)}: unknown topic "${k}"`);
for (const [dimension, members] of Object.entries(axes))
    for (const k of members)
        assert(Object.hasOwn(topicRecords, k), `${where('axes', dimension)}: unknown topic "${k}"`);
const inSomeDimension = new Set(Object.values(axes).flat());
for (const k of Object.keys(topicRecords)) {
    assert(order.includes(k), `${where('path')}: the topic "${k}" is not listed`);
    assert(inSomeDimension.has(k), `${where('axes')}: the topic "${k}" is not listed`);
    assert(depth[k], `${where('depth')}: no texts for the topic "${k}"`);
}
for (const [i, k] of order.entries())
    assert(order.indexOf(k) === i, `${where('path')}: the topic "${k}" is listed twice`);
assert(order.at(-1) === 'technology-atlas', `${where('path')}: technology-atlas must come last`);
for (const [file, records] of Object.entries({ depth, plates }))
    for (const k of Object.keys(records))
        assert(Object.hasOwn(topicRecords, k), `${where(file as keyof Content, k)}: unknown topic`);
export const paths = pathsFor(content.routes, topicRecords);

// The one place that words a concept's name for readers.
const label = ({ name, qualifier }: Concept) => (qualifier ? `${name} (${qualifier})` : name);
const concepts = byId('concept', 'concepts', conceptRecords);
const examples = byId('example', 'examples', exampleRecords);

byId('placement', 'placements', placements);
// The placement at each position, by topic and order.
const positions = new Map<string, string>();
const joined = placements.map((p) => {
    const at = where('placements', p.id);
    const concept = find(concepts, p.concept, 'concept', at);
    assert(Object.hasOwn(topicRecords, p.topic), `${at}: unknown topic "${p.topic}"`);
    const position = p.topic + ' ' + p.order;
    const other = positions.get(position);
    assert(
        other === undefined,
        `${where('placements', `${other} and ${p.id}`, 'order')}: both have ${p.order} in the topic ${p.topic}`,
    );
    positions.set(position, p.id);
    const entry: Entry = {
        id: p.id,
        concept: concept.id,
        topic: p.topic,
        name: label(concept),
        meaning: p.leadIn ? p.leadIn + ' ' + concept.definition : concept.definition,
        example: p.examples.map((id) => find(examples, id, 'example', at).text).join(' '),
        clarification: p.clarification,
        depth: p.depth,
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
    placed.get(concept) ??
    assert.fail(`${where('concepts', concept)}: concept without a placement`);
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
    const ids = [...senses].map((c) => c.id).join(' and ');
    assert(
        senses.size === 1 || [...senses].every((c) => c.qualifier),
        `${where('concepts', ids)}: "${name}" names several concepts, so each needs a qualifier`,
    );
    for (const concept of senses)
        if (name !== label(concept).toLowerCase())
            for (const { id } of placesOf(concept.id)) (otherNames[id] ??= []).push(name);
}

const types = byId('relation type', 'relation-types', relationTypes);
byId('statement', 'statements', statements);
export const joinedStatements = statements.map((s) => {
    const from = where('statements', s.id);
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

const sources = byId('source', 'sources', sourceRecords);
// Technologies and patterns are reference entries in one list.
export interface ReferenceEntry extends Omit<Reference, 'related'> {
    links: Source[];
    conceptLinks: Entry[];
    // The entries that either side names as related.
    related: Reference[];
}
const referenceList = Object.values(technologyRecords).flat();
const referenceById = byId('technology', 'technologies', referenceList);
// These IDs are anchors on one page, so none may be taken twice.
const anchors = new Set<string>();
for (const id of [
    ...Object.keys(topicRecords),
    ...[...placements, ...referenceList].map((record) => record.id),
]) {
    assert(!anchors.has(id), 'Duplicate anchor ID: ' + id);
    anchors.add(id);
}

const related = new Map(referenceList.map((r) => [r.id, new Set<Reference>()]));
for (const record of referenceList)
    for (const id of record.related ?? []) {
        const at = where('technologies', record.id, 'related');
        const other = find(referenceById, id, 'technology', at);
        assert(other !== record, `${at}: lists itself`);
        assert(
            !related.get(record.id)!.has(other),
            `${where('technologies', `${record.id} and ${id}`, 'related')}: the pair is written twice`,
        );
        related.get(record.id)!.add(other);
        related.get(id)!.add(record);
    }
const joinReference = (r: Reference): ReferenceEntry => {
    const at = where('technologies', r.id);
    return {
        ...r,
        links: r.sources.map((id) => find(sources, id, 'source', at)),
        // A concept opens at its first placement.
        conceptLinks: r.concepts.map((id) => {
            find(concepts, id, 'concept', at);
            return placesOf(id)[0];
        }),
        related: [...related.get(r.id)!],
    };
};
export const technologies = Object.entries(technologyRecords).map(
    ([group, records]) => [group, records.map(joinReference)] as const,
);

// Backslashes keep text such as a source title from being read as Markdown or HTML.
const literal = (text: string) => text.replace(/[\\`*_~[\]<>&]/g, '\\$&');

// Longer text of a topic. `[](source:id)` links to a source, with its title if the brackets are empty.
const passages = new Map(
    Object.entries(
        import.meta.glob<string>('../../content/passages/*.md', {
            eager: true,
            query: '?raw',
            import: 'default',
        }),
    ).map(([file, text]) => {
        const k = file.slice(file.lastIndexOf('/') + 1, -'.md'.length);
        const at = `content/passages/${k}.md`;
        assert(Object.hasOwn(topicRecords, k), `${at}: unknown topic "${k}"`);
        const linked = text.replace(
            /\[([^\]]*)\]\(source:([a-z0-9-]+)\)/g,
            (_, words: string, id: string) => {
                const source = find(sources, id, 'source', at);
                return `[${words || literal(source.title)}](${source.url})`;
            },
        );
        return [k, linked.trim()];
    }),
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
        const incomplete = `content/topics/${k}.md: needs a title, a question and an introduction`;
        const [, title, question, body] =
            source?.match(/^# (.+)\n+## (.+)\n+([\s\S]+)/) ?? assert.fail(incomplete);
        const intro = body.trim();
        assert(intro, incomplete);
        const own = [...entries.values()].filter((e) => e.topic === k);
        const named = new Map<string, string>();
        for (const e of own) {
            const other = named.get(e.name);
            assert(
                other === undefined,
                `${where('placements', `${other} and ${e.id}`)}: both show the name "${e.name}" in the topic ${k}`,
            );
            named.set(e.name, e.id);
        }
        assert(!own.length || record.focus, `${where('topics', k)}: no focus list`);
        const at = where('topics', k, 'focus');
        const focus = (record.focus ?? []).map((id) => {
            const entry = find(entries, id, 'placement', at);
            assert(entry.topic === k, `${at}: ${id} is placed in another topic`);
            return entry;
        });
        return [k, { title, question, intro, passage: passages.get(k), entries: own, focus }];
    }),
);

byId('comparison', 'comparisons', comparisonRecords);
export const comparisons = comparisonRecords.map(({ id, title, note, placements }) => ({
    title,
    note,
    entries: placements.map((p) => find(entries, p, 'placement', where('comparisons', id))),
}));

// The checked records, for the downloads that carry all of them.
export const dataset = {
    version: 5,
    topics: Object.fromEntries(
        Object.entries(topics).map(([k, { title, question, intro, passage }]) => [
            k,
            { title, question, intro, passage, focus: topicRecords[k].focus },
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
