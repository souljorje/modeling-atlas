import { createHash } from 'node:crypto';
import { bundle } from './bundle.ts';
import { pages } from './metadata.ts';
import { stylesheet, script } from './publication.ts';

export interface Asset {
    file: string;
    source: string;
}
interface PageAssets {
    css: Asset;
    js: Asset;
}

// File names carry a content hash, so a page never pairs with an older stylesheet or script.
function asset(name: string, extension: 'css' | 'js', source: string): Asset {
    const hash = createHash('sha256').update(source).digest('hex').slice(0, 8);
    return { file: `${name}.${hash}.${extension}`, source };
}
export const assets: { atlas: PageAssets; guide?: PageAssets; illustrations: PageAssets } = {
    atlas: {
        css: asset('atlas', 'css', stylesheet(false)),
        js: asset('atlas', 'js', await script(false)),
    },
    ...(pages.guide && {
        guide: {
            css: asset('guide', 'css', stylesheet(true)),
            js: asset('guide', 'js', await script(true)),
        },
    }),
    illustrations: {
        css: asset('atlas', 'css', stylesheet(false)),
        js: asset('header', 'js', await bundle('src/browser/entries/illustrations.ts')),
    },
};
