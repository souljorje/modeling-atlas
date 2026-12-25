---
type: Guide
title: Edit content
description: Which file holds each kind of content, café recipes and rules included, and how to add terms, topics and chapters.
tags: [content, authoring, ids]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Edit content

Each item has one source. Change it there and the build updates every place that shows it.

## Where to change what

| Change | Source |
| --- | --- |
| Topic title, question and introduction | `content/topics/<topic>.md` |
| Definition or café example of a term | `content/topics.json` |
| The Learn page's short list for a topic | The topic's `focus` array of term IDs in `content/topics.json` |
| Reading order and topic groups | `content/path.json` |
| Classification under one or more dimensions | `content/axes.json` |
| Comparison | `content/comparisons.json`: title, explanation and term IDs |
| Technology entry | `content/technologies.json` |
| Simple and formal explanations | `content/depth.json` |
| Labeled links between concepts | `content/relations.json` |
| Goals and prerequisites | `content/routes.json` |
| Supporting notes under a topic | `content/notes/<topic>.html` |
| The big picture section | `content/overview.html` |
| Drawings and diagrams | See [visual assets](./visual-assets.md) |
| Chapters and quizzes | See [below](#chapters-and-quizzes) |
| Header on every page | `src/build/header.mjs`, with behavior in `src/browser/header.js` |
| Recipe, rule or café action | `src/cafe/cafe.mjs` |
| Another view of a café shift | `src/browser/lab.js` and the `labs` list in `src/build/publication.mjs` |
| Cover scene and drawing components | `src/illustrations/scene.mjs` and `src/illustrations/plates.mjs` |
| Page titles, descriptions and social card text | `src/build/metadata.mjs` |

A goal's reading route is built from `content/routes.json` by following the prerequisites of each topic the goal names.

## IDs

Keep IDs stable. The same word can have different senses in different topics, so links point to scoped IDs, not to words. A term ID starts with its topic key, as in `structure-entity`. Use lowercase letters, numbers and hyphens.

A term belongs to one topic. The same name in two topics means two records, each with its own meaning and example.

## Add a term

Add `id`, `name`, `meaning` and `example` to the topic's `terms` in `content/topics.json`. The build gives it a searchable row, a concept panel and a permalink.

## Add a topic

1. Add the topic record to `content/topics.json`. A record with `terms` also needs a `focus` array of term IDs, or the Learn page fails to build.
2. Write `content/topics/<topic>.md`.
3. Write `content/notes/<topic>.html`.
4. Classify it in `content/axes.json`.
5. Place it in `content/path.json`. Keep `technology-atlas` last.
6. Add its two texts to `content/depth.json`.
7. Choose three drawings for it in `content/plates.json`.
8. Add `<slot name="topic-<topic>"></slot>` to one chapter in `content/chapters/`.

Without step 8 the published build still passes while the Learn page is hidden, but the Learn page fails to build.

## Topic Markdown

A file starts with the title on an `#` line, then the question on a `##` line, then the introduction. The first two are plain text. The introduction can use Markdown.

## Chapters and quizzes

- Chapter prose, topic placement and quiz choices are in `content/chapters/`.
- `src/templates/guide.html` holds the chapter list and one `chapter-<name>` slot per chapter.
- Correct answers, explanations and saved progress are in `src/browser/guide.js`.
