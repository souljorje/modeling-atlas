import { topics } from '../build/resolve.ts';
// One row for each placement.
export function GET() {
    const rows = [['id', 'concept', 'topic', 'name', 'meaning', 'example']];
    for (const t of Object.values(topics))
        for (const e of t.entries)
            rows.push([
                e.id,
                e.concept,
                e.topic,
                e.name,
                [e.meaning, e.clarification].filter(Boolean).join(' '),
                e.example,
            ]);
    return new Response(
        rows
            .map((row) => row.map((s) => '"' + s.replaceAll('"', '""') + '"').join(','))
            .join('\r\n'),
    );
}
