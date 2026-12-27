---
type: Reference
title: Architecture
description: How content and code become the published pages, and what the build checks.
tags: [architecture, build, astro, typescript]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Architecture

The site is a static Astro build. Authored content and code go in. Plain HTML pages, assets and data exports come out in `dist/`.

## Folders

| Folder | Holds |
| --- | --- |
| `content/` | What the site says: topics, chapters, notes and diagrams |
| `src/` | How the site works |
| `motion/` | The HyperFrames project for the preview GIF and films |
| `public/` | Files copied to the site unchanged |
| `docs/` | This documentation. The site build does not read it |

Inside `src/`:

| Folder | Holds |
| --- | --- |
| `pages/` | One file per URL or generated file |
| `layouts/` | The shared page shell and `<head>` |
| `templates/` | HTML frames for the two editions, dialogs and downloads |
| `build/` | Code that assembles pages |
| `browser/` | TypeScript modules that run in the reader's browser |
| `styles/` | Stylesheets |
| `cafe/` | The executable café model |
| `illustrations/` | Drawings, icons and the cover scene |

## How a page is built

The code calls the Reference page `atlas` and the Learn page `guide`.

1. `src/pages/index.astro` and `src/pages/[guide].astro` use `src/layouts/Edition.astro`. The same renderer serves both.
2. `src/build/publication.ts` reads the edition's template, adds the dialogs and fills each `<slot name="...">` with a header, topic, chapter, drawing or icon.
3. `src/build/sprite.ts` defines each used icon and drawing once per page.
4. The renderer checks the finished page and fails the build on an error.

`src/layouts/Head.astro` writes the metadata, using titles and descriptions from `src/build/metadata.ts`.

## Types

All site code is strict TypeScript. The build does not check types, so [run the check](./setup.md#check-a-change) too.

`src/build/content.ts` holds the types of the content records. `src/build/publication.ts` reads most JSON files and states the type of each one. Nothing compares those files with their types. The [build checks](#what-the-build-checks) test the content instead. `content/plates.json` is imported, so the type check does compare it. When you add or change a field, update its type. Add a build check if a bad value must stop the build.

## Stylesheets and scripts

Each page loads one stylesheet and one deferred script from `assets/`. `src/build/assets.ts` puts a content hash in each file name.

`src/build/bundle.ts` uses `Bun.build` to make one minified classic script for each page. The script is not an ES module, because browsers block module scripts in pages opened from disk. A failed bundle stops the build.

Each page has an entry module in `src/browser/entries/`:

| Entry | Page | Loads |
| --- | --- | --- |
| `atlas.ts` | Reference | The shared modules |
| `guide.ts` | Learn | The shared modules and `guide.ts` |
| `illustrations.ts` | Illustrations | The header module only |

## Change browser code

Most modules act as soon as they load: they find elements and add listeners.

- An entry lists its modules in the order that they run. A module that another one imports runs before it.
- An error while a module loads stops the rest of the page's script.
- `src/browser/dom.ts` finds elements and checks their class. Use `element`, `child` or `field` for an element that the page must have. Use `optional` for one that a page can leave out.
- Most modules run on both editions. Check a change on both.
- Put code that only Learn needs in a module that only `entries/guide.ts` loads.

### Page data

`src/browser/data.ts` gives modules the relations, goal paths, depth texts and diagrams. Its own values are empty. The bundle replaces the module with the values from `script()` in `src/build/publication.ts`. Each edition gets only its own diagrams.

Only the Reference and Learn scripts get page data, so a module that the illustrations page or the preferences script loads, such as `header.ts`, must not import `data.ts`, or the build fails.

To pass a new value, add it to `PageData` in `src/build/content.ts`, to `script()` and to `data.ts`.

### Preferences script

`src/browser/preferences.ts` is not part of the page script. `src/layouts/Head.astro` bundles it and puts it inline in `<head>`, so saved theme and reading depth apply before the first paint. Keep it small and synchronous. It must not throw when the browser blocks storage.

## Generated files

| Files | Source in `src/pages/` |
| --- | --- |
| `atlas.md`, `concepts.csv`, `atlas.json`, `graph.json` | One file of the same name each, ending in `.ts` |
| `illustrations/*.svg` | `illustrations/[key].svg.ts` |
| `favicon.ico`, PNG icons, `apple-touch-icon.png`, `site.webmanifest` | Matching `.ts` files |
| `robots.txt`, `sitemap.xml` | Matching `.ts` files |
| Social card PNGs, except the Reference card | `social/[key].png.ts` |

`graph.json` holds topics, the topic each concept belongs to and the named relations.

## Café model

`src/cafe/cafe.ts` holds pure functions: the recipes, the starting state, state changes, inspection, stock transfer rules and a what-if forecast. The browser modules run them, and the cover scene reads the recipes.

Keep it usable without the pages. New views can read the JSON data and import these functions instead of parsing rendered HTML. Key any new depth level or relation type by the same IDs.

## What the build checks

- Each topic has a title, a question and an introduction.
- `content/axes.json` and `content/path.json` cover the topics, and `technology-atlas` comes last.
- Term names are unique inside a topic. Term and technology IDs are unique across the site.
- Each term and technology has an ID, name, meaning and example. A technology link starts with `http`.
- Focus lists, comparisons and relations point to existing IDs.
- Each topic has two depth texts.
- Goal routes name existing topics and have no prerequisite cycle.
- Each drawing row has three illustrations, and each named icon exists.
- The page has no duplicate anchor or unfilled slot, every same-page link (`href="#..."`) has its anchor, and every topic and record is there. Other internal links are not checked.

The Learn page's checks run only when it is built, which by default means only in `bun run dev`.

## Trust

HTML files in `content/` and topic Markdown are trusted editorial source and are compiled as written. The renderer escapes the text fields it inserts from JSON records.
