---
type: Reference
title: Visual assets
description: Where drawings, icons, diagrams, fonts, social images and films come from.
tags: [visuals, illustrations, diagrams, motion]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Visual assets

The cover is generated SVG. Diagrams, icons, controls and content are part of each HTML file, so the cover and drawings need no external images.

## Illustrations

The drawings live in `src/illustrations/`: `cafe.ts`, `paper.ts` and `status.ts`. The cover scene is `scene.ts`. The gallery, its SVG downloads and both editions use the same drawings.

Each topic has a row of three drawings with short labels, set in `content/plates.json`. A chapter places a topic's row with an `art-<topic>` slot.

When you draw:

- Use the shared view box, outline and grayscale tokens, as `plates.ts` does.
- Keep the ground transparent.
- Use silhouettes and shading.
- Keep words and values in captions, so they can change with the café.
- Check the drawing in both themes at a mobile width of 390 px.

## Icons

Icons come from [Iconoteka](https://iconoteka.com/) under the MIT license in `src/illustrations/ICONOTEKA-LICENSE`. Use the light weight for interface actions. Plus, minus and close use the regular weight at 75% so their lines match.

The icons are filled paths in `src/illustrations/icons.json`. A template places one with an `icon-<name>` slot.

## Diagrams

Edit diagrams in `content/diagrams/` with Mermaid `flowchart LR` syntax. Pele renders each one during the build, left to right and top to bottom. Screens up to 720 px wide get the narrower of the two, and the zoom dialog copies the one on screen.

A note shows its topic's diagram with a `<mermaid-chart label="...">` tag. A [passage](./content-editing.md#passages) shows any diagram by name. The interactive examples use the other diagrams, listed in `src/build/diagrams.ts`.

Keep a precise diagram separate when the shape of a relationship matters.

## Fonts

Google Fonts serves Instrument Sans and IBM Plex Mono. Their `@font-face` rules are in `src/styles/fonts.css`.

## Favicon and social images

- `public/favicon.svg` is the source of `favicon.ico` and the PNG icons.
- The Reference social card is the committed file `public/social/atlas.png`. The repository has no generator for it.
- The other social cards are drawn from the café artwork during the build.

## Motion

`motion/` is one [HyperFrames](https://hyperframes.heygen.com) project. It holds the social preview loop in `motion/index.html` and the project film in `motion/assets/film.js`.

| Command | Does |
| --- | --- |
| `bun run motion:preview` | Opens HyperFrames Studio |
| `bun run motion:og` | Renders the loop |
| `bun run motion:film` | Renders the films |

`motion/README.md` covers exports, publishing them and music. Rendering is separate from deployment. Only approved exports in `public/social/` ship with the site.
