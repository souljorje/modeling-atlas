import type { APIContext } from 'astro';
import sharp from 'sharp';
import { pages } from '../../build/metadata.ts';
import { scene } from '../../illustrations/scene.ts';

// The Reference card is a committed file, so it has no route here.
type Card = 'guide' | 'illustrations';

export const getStaticPaths = () =>
    Object.keys(pages)
        .filter((key) => key !== 'atlas')
        .map((key) => ({ params: { key } }));
export async function GET({ params }: APIContext<Record<string, never>, { key: Card }>) {
    const page = pages[params.key];
    if (!page) throw Error('No page ' + params.key);
    const { headline, label } = page;
    const cafe =
        scene()
            .split('<g class="abstract">')[0]
            .replace('<svg ', '<svg x="552" y="66" width="670" height="490" ')
            .replace(
                /var\(--scene-(\d+)\)/g,
                (_, n: string) => 'rgb(' + [n, n, n].join(',') + ')',
            ) + '</svg>';
    const size = { guide: 74, illustrations: 87 }[params.key];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"
        font-family="Arial, sans-serif" fill="#191919" color="#191919">
        <rect width="1200" height="630" fill="#fbfbfb"/>
        <g transform="translate(63 70) scale(1.65)" stroke="currentColor" fill="none" stroke-width="1.4">
        <path d="M3 9.5 14 3 25 9.5 14 16Z M3 14l11 6.5L25 14M3 18.5 14 25l11-6.5"/></g>
        <text x="127" y="103" font-size="27">${label}</text>
        ${cafe}
        <g font-size="${size}" letter-spacing="-3">
        <text x="65" y="303">${headline[0]}</text>
        <text x="65" y="${306 + size}">${headline[1]}</text></g>
        <path d="M68 538H1132" stroke="#aaa"/>
    </svg>`;
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}
