import { dataset, entries, joinedStatements } from '../build/resolve.ts';
// One node for each topic and concept. A concept can have the same ID as a topic, so topic nodes
// have a prefix.
export function GET() {
    const topic = (key: string) => 'topic:' + key;
    const nodes = [
        ...Object.entries(dataset.topics).map(([key, t]) => ({
            id: topic(key),
            label: t.title,
            kind: 'topic',
        })),
        ...dataset.concepts.map((c) => ({ id: c.id, label: c.label, kind: 'concept' })),
    ];
    const edges = [
        ...[...entries.values()].map((e) => ({
            from: e.concept,
            label: 'in topic',
            to: topic(e.topic),
        })),
        ...joinedStatements.map(({ id, subject, type, object }) => ({
            id,
            from: subject,
            label: type.wording,
            to: object,
            type: type.id,
            reverseLabel: type.reverseWording,
        })),
    ];
    return new Response(JSON.stringify({ nodes, edges }, null, 2));
}
