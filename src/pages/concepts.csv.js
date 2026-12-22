import { dataset } from '../build/publication.mjs';
export function GET() {
    const rows = [['id', 'topic', 'name', 'meaning', 'example']];
    for (const [topic, t] of Object.entries(dataset.topics))
        for (const r of t.terms || []) rows.push([r.id, topic, r.name, r.meaning, r.example]);
    return new Response(
        rows
            .map((row) => row.map((s) => '"' + s.replaceAll('"', '""') + '"').join(','))
            .join('\r\n'),
    );
}
