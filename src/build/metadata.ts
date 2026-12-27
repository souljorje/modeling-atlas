// The Learn page is hidden while it is being improved. It still opens in bun run dev.
// Set this to true to publish the page with the Reference and Learn links, sitemap entry and social card.
const showGuide = import.meta.env.DEV;

export type PageKey = 'atlas' | 'guide' | 'illustrations';
interface Page {
    path: string;
    title: string;
    description: string;
    headline: [string, string];
    label: string;
}
export const pages: { atlas: Page; guide?: Page; illustrations: Page } = {
    atlas: {
        path: '/',
        title: 'Modeling Atlas — The building blocks of modeling',
        description:
            'Explore systems modeling through a neighborhood café. Look up concepts, follow connections and try interactive examples of structure, behavior and change.',
        headline: ['Modeling', 'Atlas'],
        label: 'Interactive reference',
    },
    guide: {
        path: '/guide.html',
        title: 'Learn systems modeling — Modeling Atlas',
        description:
            'Follow a café order through ten interactive chapters. Model relationships, test rules, simulate a busy shift and explore how a living model changes.',
        headline: ['Learn to', 'model systems'],
        label: 'Modeling Atlas · Learning guide',
    },
    illustrations: {
        path: '/illustrations.html',
        title: 'Café illustrations — Modeling Atlas',
        description:
            'Browse and download monochrome SVG illustrations from Modeling Atlas, including café equipment, order tickets, ingredients and modeling symbols.',
        headline: ['Café', 'illustrations'],
        label: 'Modeling Atlas · SVG library',
    },
};
if (!showGuide) delete pages.guide;

export function metadata(key: PageKey, site: URL | undefined) {
    const page = pages[key];
    if (!page) throw Error('No page ' + key);
    const absolute = (path: string) => new URL(path, site).href;
    const url = absolute(page.path);
    const image = absolute('/social/' + key + (key === 'atlas' ? '.png?v=anything' : '.png'));
    const alt =
        key === 'atlas'
            ? 'Modeling Atlas — Model anything'
            : page.headline.join(' ') + ' — ' + page.label + ' with an isometric neighborhood café';
    const website = {
        '@type': 'WebSite',
        '@id': absolute('/#website'),
        url: absolute('/'),
        name: 'Modeling Atlas',
        inLanguage: 'en',
    };
    const picture = {
        '@type': 'ImageObject',
        '@id': image + '#image',
        contentUrl: image,
        url: image,
        width: 1200,
        height: 630,
        caption: alt,
    };
    const details = {
        atlas: {
            '@type': 'CollectionPage',
            mainEntity: {
                '@type': 'DefinedTermSet',
                '@id': url + '#glossary',
                name: 'Modeling Atlas glossary',
                url,
                encoding: [
                    ['atlas.json', 'application/json'],
                    ['concepts.csv', 'text/csv'],
                    ['graph.json', 'application/json'],
                    ['atlas.md', 'text/markdown'],
                ].map(([file, encodingFormat]) => ({
                    '@type': 'MediaObject',
                    contentUrl: absolute(file),
                    encodingFormat,
                })),
            },
        },
        guide: {
            '@type': ['WebPage', 'LearningResource'],
            learningResourceType: 'Interactive guide',
            teaches: ['Systems modeling', 'Model validation', 'Simulation', 'Executable models'],
        },
        illustrations: { '@type': 'ImageGallery' },
    };
    const current = {
        ...details[key],
        '@id': url + '#webpage',
        url,
        name: page.title,
        description: page.description,
        inLanguage: 'en',
        isPartOf: { '@id': website['@id'] },
        primaryImageOfPage: { '@id': picture['@id'] },
    };
    const linkedData = { '@context': 'https://schema.org', '@graph': [website, picture, current] };
    return { ...page, url, image, alt, linkedData };
}
