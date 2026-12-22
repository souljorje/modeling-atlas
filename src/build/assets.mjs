import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pages } from './metadata.mjs';
import { stylesheet, script } from './publication.mjs';

// File names carry a content hash, so a page never pairs with an older stylesheet or script.
function asset(name, extension, source) {
    const hash = createHash('sha256').update(source).digest('hex').slice(0, 8);
    return { file: `${name}.${hash}.${extension}`, source };
}
export const assets = {
    atlas: { css: asset('atlas', 'css', stylesheet(false)), js: asset('atlas', 'js', script(false)) },
    ...(pages.guide && {
        guide: { css: asset('guide', 'css', stylesheet(true)), js: asset('guide', 'js', script(true)) },
    }),
    illustrations: { css: asset('atlas', 'css', stylesheet(false)), js: asset('header', 'js', readFileSync('src/browser/header.js', 'utf8')) },
};
