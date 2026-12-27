import { pages } from '../build/metadata.ts';
export function GET() {
    const icon = (name: number | string, size: number, purpose: string) => ({
        src: `icon-${name}.png`,
        sizes: `${size}x${size}`,
        type: 'image/png',
        purpose,
    });
    return new Response(
        JSON.stringify(
            {
                id: '/',
                name: 'Modeling Atlas',
                short_name: 'Atlas',
                description: pages.atlas.description,
                lang: 'en',
                start_url: './',
                scope: './',
                display: 'standalone',
                background_color: '#fbfbfb',
                theme_color: '#fbfbfb',
                icons: [
                    icon(192, 192, 'any'),
                    icon(512, 512, 'any'),
                    icon('maskable', 512, 'maskable'),
                ],
            },
            null,
            2,
        ) + '\n',
        { headers: { 'Content-Type': 'application/manifest+json' } },
    );
}
