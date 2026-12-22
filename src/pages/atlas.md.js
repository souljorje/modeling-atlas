import { dataset as d } from '../build/publication.mjs';
export function GET() {
    const lines = ['# Modeling Atlas'];
    for (const part of d.path)
        for (const k of part.topics) {
            const t = d.topics[k];
            lines.push('## ' + t.title, t.question, t.intro);
            for (const r of t.terms || [])
                lines.push('### ' + r.name, r.meaning, '*At the café*  ' + r.example);
        }
    for (const [name, tools] of Object.entries(d.technologies)) {
        lines.push('### ' + name);
        for (const t of tools)
            lines.push(
                '**' + t.name + '**  ' + t.meaning + ' ' + t.example + (t.url ? ' ' + t.url : ''),
            );
    }
    return new Response(lines.join('\n\n'));
}
