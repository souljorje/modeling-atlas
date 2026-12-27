import type { APIContext } from 'astro';
import { pages } from '../build/metadata.ts';
export function GET({ site }: APIContext) {
    const entries = Object.values(pages).map(
        ({ path }) => '<url><loc>' + new URL(path, site).href + '</loc></url>',
    );
    return new Response(
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            entries.join('\n') +
            '\n</urlset>\n',
        { headers: { 'Content-Type': 'application/xml' } },
    );
}
