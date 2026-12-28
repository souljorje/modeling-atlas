import { path, technologies, topics } from '../build/resolve.ts';
import type { ReferenceEntry } from '../build/resolve.ts';
// The download has no anchors, drawings or render markers, so links to anchors keep only their words
// and drawings keep their captions.
const plain = (passage: string) =>
    passage
        .replace(/<!-- after-terms -->\n*/g, '')
        .replace(/ \{#[a-z0-9-]+\}$/gm, '')
        .replace(/!\[[^\]]*\]\(diagram:[a-z0-9-]+ "([^"]*)"\)/g, 'Diagram: $1')
        .replace(/\[([^\]]*)\]\(#[a-z0-9-]+\)/g, '$1');
const reference = (r: ReferenceEntry) => [
    '**' + r.name + '** (' + r.kind + ')  ' + r.purpose,
    '*Limits*  ' + r.limits,
    ...r.uses.map((use) => '*Worked use*  ' + use),
    '*Concepts*  ' + r.conceptLinks.map((c) => c.name).join(', '),
    ...(r.related.length ? ['*Related*  ' + r.related.map((e) => e.name).join(', ')] : []),
    '*Sources*  ' + r.links.map((s) => `[${s.title}](${s.url})`).join(', '),
];
export function GET() {
    const lines = ['# Modeling Atlas'];
    for (const part of path)
        for (const k of part.topics) {
            const t = topics[k];
            lines.push('## ' + t.title, t.question, t.intro);
            if (t.passage) lines.push(plain(t.passage));
            for (const e of t.entries)
                lines.push(
                    '### ' + e.name,
                    [e.meaning, e.clarification, e.depth].filter(Boolean).join(' '),
                    '*At the café*  ' + e.example,
                );
            if (k === 'technology-atlas')
                for (const [name, rows] of technologies)
                    lines.push('### ' + name, ...rows.flatMap(reference));
        }
    return new Response(lines.join('\n\n'));
}
