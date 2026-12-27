import { pages, type PageKey } from './metadata.ts';
import { icon } from './sprite.ts';

// One header for every page. Reading tools need topics to work on, so only the two editions get them.
interface Tools {
    intro: string;
    first: string;
}
const tools: Record<PageKey, Tools | null> = {
    atlas: { intro: 'A reference for thinking in models', first: 'philosophy' },
    guide: { intro: 'Your learning path', first: 'see-the-system' },
    illustrations: null,
};
const search = `<button aria-controls="search-panel" aria-haspopup="dialog" aria-label="Search this page" class="plain" id="search-open" type="button">${icon('search')}<span class="search-label">Search</span><kbd aria-hidden="true">/</kbd></button>`;
const readingBar = (
    page: Tools,
) => `<div class="wrap reading-bar"><span id="here">${page.intro}</span><div aria-label="Read sections" class="reader-actions"><a aria-label="Previous section" class="icon-button" href="#top" id="reader-prev">${icon('nav-arrow-left')}</a><a aria-label="Next section" class="icon-button" href="#${page.first}" id="reader-next">${icon('nav-arrow-right')}</a></div></div>
<div aria-hidden="true" class="read-track"><span id="read-progress"></span></div>
<div aria-hidden="true" class="header-progress"><span id="header-progress-bar"></span></div>`;
const readingOptions = `        <div>
            <span id="depth-label">Reading depth</span>
            <select id="depth" hidden aria-labelledby="depth-label"><option value="simple">Simple</option><option value="standard" selected>Standard</option><option value="formal">Formal</option></select>
            <div class="choices" role="group" aria-labelledby="depth-label" data-select="depth"></div>
        </div>
        <div>
            <label for="goal">Explore by goal</label>
            <div class="goal-field"><select id="goal"><option value="">All topics</option></select>${icon('nav-arrow-right')}</div>
            <div id="itinerary" hidden>
                <label><input type="checkbox" id="skip-basics"> I know the foundations</label>
                <nav aria-label="Suggested reading order"></nav>
            </div>
        </div>
`;
function settings(reading: boolean) {
    const title = reading ? 'Reading settings' : 'Settings';
    return `<div class="reading-settings">
    <button id="settings-toggle" class="icon-button" type="button" aria-label="${title}" title="${title}" aria-controls="reading-options" aria-expanded="false">
        ${icon('settings')}
    </button>
    <section id="reading-options" class="preferences" aria-labelledby="settings-title" hidden>
        <div class="settings-head">
            <h2 id="settings-title">${title}</h2>
            <button type="button" class="icon-button" id="settings-close" aria-label="Close ${title.toLowerCase()}">${icon('xmark')}</button>
        </div>
${reading ? readingOptions : ''}        <div>
            <span id="appearance-label">Appearance</span>
            <select id="theme" hidden aria-labelledby="appearance-label"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
            <div class="choices" role="group" aria-labelledby="appearance-label" data-select="theme"></div>
        </div>
    </section>
</div>
`;
}

export function header(key: PageKey) {
    const tool = tools[key];
    const reading = !!tool;
    const page = {
        home: reading ? '#top' : 'index.html',
        brand: reading ? 'Modeling Atlas, back to top' : 'Modeling Atlas, home',
    };
    const link = (target: PageKey, href: string, label: string) =>
        target === key
            ? `<a aria-current="page" href="#top">${label}</a>`
            : `<a href="${href}">${label}</a>`;
    // With the guide hidden there is one edition left, and the logo already leads to it.
    const editions = `<nav aria-label="Choose an edition" class="edition-switch">${link('atlas', 'index.html', 'Reference')}${link('guide', 'guide.html', 'Learn')}</nav>`;
    return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap top"><a aria-label="${page.brand}" class="brand" href="${page.home}"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" viewBox="0 0 28 28"><path d="M14 3 25 9.5 14 16 3 9.5 14 3Z M3 14l11 6.5L25 14M3 18.5 14 25l11-6.5"></path></svg><span class="brand-label">Modeling Atlas</span></a>
${pages.guide ? editions : ''}
<div class="top-actions">${reading ? search : ''}
${settings(reading)}</div></div>
${tool ? readingBar(tool) : ''}</header>`;
}
