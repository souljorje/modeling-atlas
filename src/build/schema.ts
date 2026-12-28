// The shape of every JSON file in content/. The record types come from these schemas, so a type and
// its check cannot drift apart. Unknown fields are errors. Rules that span records, such as
// references and duplicate IDs, are in resolve.ts. Only the build imports the schemas: other code
// takes the types with `import type`.
import { z } from 'astro/zod';

const id = z.string().regex(/^[a-z0-9-]+$/);
const text = z.string().refine((value) => value.trim() !== '', 'empty text');
// No whitespace in or around an address, so that it cannot break a link in a passage.
const address = z
    .string()
    .regex(/^\S*$/, 'whitespace in the address')
    .pipe(z.url({ protocol: /^https?$/ }));
const record = z.strictObject;

// One meaning. Its ID names the meaning and does not depend on a topic.
const concept = record({
    id,
    name: text,
    definition: text,
    aliases: z.array(text).optional(),
    // Sets apart the meanings of one name.
    qualifier: text.optional(),
});

// One concept in one topic.
const placement = record({
    id,
    concept: id,
    topic: id,
    order: z.number(),
    examples: z.array(id).min(1),
    leadIn: text.optional(),
    // What the definition means in this topic. Readers see it after the definition.
    clarification: text.optional(),
    // Detail that readers see only at the Formal depth.
    depth: text.optional(),
});

const example = record({
    id,
    domain: z.enum(['cafe']),
    text,
    // Connected examples share a scenario and its state.
    scenario: text.optional(),
    // The thing that fills each role that the text uses, by role name.
    roles: z.record(text, text).optional(),
});

// Two concept IDs, linked by a relation type.
const statement = record({ id, subject: id, type: id, object: id });

const relationType = record({
    id,
    meaning: text,
    // Read from the subject to the object.
    wording: text,
    // Read from the object to the subject.
    reverseWording: text,
});

const source = record({ id, title: text, url: address });

// One technology or one pattern.
const reference = record({
    id,
    name: text,
    purpose: text,
    limits: text,
    // Worked uses: particular inputs and what happens to them. Backticks mark code.
    uses: z.array(text).min(1),
    // Concept IDs.
    concepts: z.array(id).min(1),
    // Source IDs. The first is the main link.
    sources: z.array(id).min(1),
    // IDs of other entries. A pair is written on one side.
    related: z.array(id).optional(),
    kind: z.enum([
        'standard',
        'language',
        'format',
        'model family',
        'method',
        'tool',
        'framework',
        'platform',
        'pattern',
    ]),
});

// The IDs in focus are placement IDs.
const topicRecord = record({ focus: z.array(id).optional() });

const part = record({ title: text, intro: text, topics: z.array(id) });

const comparison = record({
    id,
    title: text,
    note: text,
    // Placement IDs, in the order that readers see them.
    placements: z.array(id).min(2),
});

const routes = record({
    requires: z.record(id, z.array(id)),
    goals: z.record(text, z.array(id)),
});

// A simple and a formal text for each topic.
const depth = z.record(id, z.tuple([text, text]));

// Three [illustration, label] pairs for each topic.
const plate = z.tuple([text, text]);
const plates = z.record(id, z.tuple([plate, plate, plate]));

// One schema for each file in content/, by file name.
export const files = {
    concepts: z.array(concept),
    placements: z.array(placement),
    examples: z.array(example),
    statements: z.array(statement),
    'relation-types': z.array(relationType),
    sources: z.array(source),
    // Entries by the name of their group.
    technologies: z.record(text, z.array(reference)),
    topics: z.record(id, topicRecord),
    path: z.array(part),
    comparisons: z.array(comparison),
    // Topics by dimension.
    axes: z.record(text, z.array(id)),
    routes,
    depth,
    plates,
};

export type Content = { [K in keyof typeof files]: z.infer<(typeof files)[K]> };
export type Concept = z.infer<typeof concept>;
export type Source = z.infer<typeof source>;
export type Reference = z.infer<typeof reference>;
export type Depth = z.infer<typeof depth>;
export type Routes = z.infer<typeof routes>;
