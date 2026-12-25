---
type: Reference
title: Architecture
description: How content and code become the published pages, and what the build checks.
tags: [architecture, build, astro]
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
| `browser/` | Scripts that visitors run |
| `styles/` | Stylesheets |
| `cafe/` | The executable café model |
| `illustrations/` | Drawings, icons and the cover scene |

## How a page is built

The code calls the Reference page `atlas` and the Learn page `guide`.

1. `src/pages/index.astro` and `src/pages/[guide].astro` use `src/layouts/Edition.astro`. The same renderer serves both.
2. `src/build/publication.mjs` reads the edition's template, adds the dialogs and fills each `<slot name="...">` with a header, topic, chapter, drawing or icon.
3. `src/build/sprite.mjs` defines each used icon and drawing once per page.
4. The renderer checks the finished page and fails the build on an error.

`src/layouts/Head.astro` writes the metadata, using titles and descriptions from `src/build/metadata.mjs`.

## Stylesheets and scripts

Each page loads one stylesheet and one deferred script from `assets/`. `src/build/assets.mjs` puts a content hash in each file name.

An edition's script joins several files from `src/browser/`. It includes the café model as `Cafe`, and relations, goal paths, depth texts and diagrams as `Atlas`. The illustrations page loads only the header script.

## Generated files

| Files | Source in `src/pages/` |
| --- | --- |
| `atlas.md`, `concepts.csv`, `atlas.json`, `graph.json` | One file of the same name each, ending in `.js` |
| `illustrations/*.svg` | `illustrations/[key].svg.js` |
| `favicon.ico`, PNG icons, `apple-touch-icon.png`, `site.webmanifest` | Matching `.js` files |
| `robots.txt`, `sitemap.xml` | Matching `.js` files |
| Social card PNGs, except the Reference card | `social/[key].png.js` |

`graph.json` holds topics, the topic each concept belongs to and the named relations.

## Café model

`src/cafe/cafe.mjs` holds pure functions: the recipes, the starting state, state changes, inspection, stock transfer rules and a what-if forecast. The browser scripts run them, and the cover scene reads the recipes.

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
