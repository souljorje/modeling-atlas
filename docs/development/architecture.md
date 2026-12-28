---
type: Reference
title: Architecture
description: How content and code become the published pages, how records are joined and what the build checks.
tags: [architecture, build, astro, typescript]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Architecture

The site is a static Astro build. Authored content and code go in. Plain HTML pages, assets and data exports come out in `dist/`.

## Folders

| Folder | Holds |
| --- | --- |
| `content/` | What the site says: [records](./content-editing.md#records), topics, [passages](./content-editing.md#passages), chapters, notes and diagrams |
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

1. `src/build/resolve.ts` loads the content, [joins and checks it once](#records-and-the-resolver).
2. `src/pages/index.astro` and `src/pages/[guide].astro` use `src/layouts/Edition.astro`. The same renderer serves both.
3. `src/build/publication.ts` reads the edition's template, adds the dialogs and fills each `<slot name="...">` with a header, topic, chapter, drawing or icon.
4. `src/build/sprite.ts` defines each used icon and drawing once per page.
5. The renderer checks the finished page and fails the build on an error.

`src/layouts/Head.astro` writes the metadata, using titles and descriptions from `src/build/metadata.ts`.

## Records and the resolver

The content is one model with several views: the pages, the concept panel, search, the comparisons and the downloads. All of them read what `src/build/resolve.ts` returns, so each item has one source and one edit reaches every view. There is no database.

The resolver joins the records:

- Each placement gets the name and definition of its concept and the text of its examples.
- A concept with a qualifier gets the name `Name (qualifier)`.
- Each topic gets its passage, with every `source:` link turned into the address of the source.
- Each placement gets the statements of its concept, in both directions. A neighbor opens in the same topic if it is placed there, and otherwise in its first placement in reading order.
- A label index maps each name and alias to its concepts. Search uses it, so an alias finds its concept.
- Each technology and pattern entry gets its sources, its concept links and its related entries. A related pair is written on one side, and the resolver adds it to both.

The model of the Atlas is not the café model that it describes.

## Types

All site code is strict TypeScript. The build does not check types, so [run the check](./setup.md#check-a-change) too.

The renderer turns a passage into HTML. It makes anchors from `{#...}` headings and figures from `diagram:` images. It counts concepts from the records, so a concept that several topics present counts once.

`src/build/schema.ts` holds one [Zod](https://zod.dev) schema for each JSON file in `content/`. The record types come from these schemas, so a type and its check cannot drift apart. Zod comes with Astro: import it from `astro/zod`, which adds no second version.

`src/build/content.ts` holds the types of the joined data that pages use, such as `Entry`. Only the build imports the schemas. Other code takes types with `import type`, so no Zod code reaches the browser. When you add or change a field, change its schema.

## Why JSON and Zod

The records are JSON, one Zod schema describes their shape, and the build checks the rules that span records. LinkML, SKOS and Factum were tried on these records and are not used: each would add tools without replacing the checks of the project. Look at one again when its need arises:

| If | Look at |
| --- | --- |
| Another program needs the concepts | A SKOS export |
| Another language needs the types | LinkML |
| Facts with several roles become records | Factum |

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

`src/browser/data.ts` gives modules the panel links, the other names of concepts, goal paths, depth texts and diagrams. Its own values are empty. The bundle replaces the module with the values from `script()` in `src/build/publication.ts`. Each edition gets only its own diagrams.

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

| File | Holds |
| --- | --- |
| `atlas.json` | The checked records, the topic texts and passages, the reading order and the dimensions of topics. Its `version` changes with the shape of the data |
| `concepts.csv` | One row for each placement |
| `graph.json` | One node for each topic and each concept. Edges show the topics of a concept and the statements, with both wordings |
| `atlas.md` | Topics, passages, terms, technologies and patterns as text |

A concept can have the same ID as a topic, so topic nodes in `graph.json` start with `topic:`.

## Café model

`src/cafe/cafe.ts` holds pure functions: the recipes, the starting state, state changes, inspection, stock transfer rules and a what-if forecast. The browser modules run them, and the cover scene reads the recipes.

Keep it usable without the pages. New views can read the JSON data and import these functions instead of parsing rendered HTML. Key any new depth level or relation type by the same IDs.

## What the build checks

The resolver reads every JSON file first and checks its shape against the schemas. It reports all shape errors at once, each with its file, its record and its field:

```text
content/placements.json, simulation-in-decisions: order: expected number, received string
```

A record is named by its key in a map, and in a list by its ID, or by its position if it has none. The shape covers the type of each value, missing and unknown fields, empty or blank text, the form of IDs, source addresses without whitespace, the allowed entry kinds and example domains, and lists that need items.

Then the resolver checks the rules that span records. Its messages take the same form and name the file when the rule concerns one file:

```text
content/placements.json, simulation-in-decisions: unknown concept "simulaton"
```

It stops the build when:

- A record points to an ID that does not exist. This covers focus lists, comparisons and the source links of passages.
- A passage file names no topic.
- Two records of one type have the same ID.
- A concept has no placement.
- A name or alias leads to several concepts and one of them has no qualifier.
- Two placements in one topic have the same `order` or show the same name.
- A topic with placements has no focus list, or a focus list names a placement of another topic.
- A `related` pair is written twice, or an entry is related to itself.
- A topic, placement or technology entry takes an anchor ID that another one has.
- A topic lacks a title, a question, an introduction or depth texts.
- `content/axes.json` or `content/path.json` does not cover the topics, or `technology-atlas` does not come last.
- `content/depth.json` or `content/plates.json` names an unknown topic.
- A goal route names an unknown topic or has a prerequisite cycle.

The renderer stops the build when:

- A topic has no drawing row, or a named drawing or icon is missing.
- The page has a duplicate anchor or an unfilled slot, a same-page link (`href="#..."`) without its anchor, or a missing topic or record. Other internal links are not checked.

The Learn page's checks run only when it is built, which by default means only in `bun run dev`.

## Trust

HTML files in `content/`, topic Markdown and passages are trusted editorial source and are compiled as written. The renderer escapes the text fields it inserts from JSON records. In technology and pattern texts, it then shows text between backticks as code. A worked use can also hold code on its own lines, between two lines of three backticks.
