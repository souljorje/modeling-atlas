import { dataset } from '../build/publication.mjs';
export function GET() {
    const nodes = [],
        edges = [];
    for (const [key, t] of Object.entries(dataset.topics)) {
        nodes.push({ id: key, label: t.title, kind: 'topic' });
        for (const term of t.terms || []) {
            nodes.push({ id: term.id, label: term.name, kind: 'concept' });
            edges.push({ from: term.id, label: 'in topic', to: key });
        }
    }
    for (const [from, label, to] of dataset.relations) edges.push({ from, label, to });
    return new Response(JSON.stringify({ nodes, edges }, null, 2));
}
