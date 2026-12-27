import { path, technologies, topics } from '../build/resolve.ts';
export function GET() {
    const lines = ['# Modeling Atlas'];
    for (const part of path)
        for (const k of part.topics) {
            const t = topics[k];
            lines.push('## ' + t.title, t.question, t.intro);
            for (const e of t.entries)
                lines.push('### ' + e.name, e.meaning, '*At the café*  ' + e.example);
        }
    for (const [name, tools] of technologies) {
        lines.push('### ' + name);
        for (const t of tools)
            lines.push(
                '**' + t.name + '**  ' + t.meaning + ' ' + t.example + (t.url ? ' ' + t.url : ''),
            );
    }
    return new Response(lines.join('\n\n'));
}
