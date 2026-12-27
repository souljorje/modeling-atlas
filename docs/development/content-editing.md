---
type: Guide
title: Edit content
description: Which record or file holds each kind of content, and how to add concepts, placements, examples, statements, topics and chapters.
tags: [content, authoring, ids, records]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Edit content

Each item has one source. Change it there and the build updates every place that shows it.

## Records

The knowledge is a set of records in JSON, one file for each record type. Records point to each other by ID. `src/build/content.ts` holds their types.

| Record | File in `content/` | Fields | Holds |
| --- | --- | --- | --- |
| Concept | `concepts.json` | `id`, `name`, `definition`; optional `aliases`, `qualifier` | One meaning |
| Placement | `placements.json` | `id`, `concept`, `topic`, `order`, `examples`; optional `leadIn` | One concept in one topic |
| Example | `examples.json` | `id`, `domain`, `text`; optional `roles` | One café example |
| Statement | `statements.json` | `subject`, `type`, `object` | One link between two concepts |
| Relation type | `relation-types.json` | `id`, `meaning`, `wording`, `reverseWording` | One kind of link |
| Source | `sources.json` | `id`, `title`, `url` | One web source |
| Technology | `technologies.json`, in named groups | `id`, `name`, `meaning`, `example`; optional `source` | One technology or standard |

- A concept owns its meaning. Its definition applies in every topic that presents it.
- The author fixed the wording of Event's definition. Do not edit it.
- A placement owns the presentation: where the concept appears and which examples illustrate it. A `leadIn` shows before the definition in that topic.
- An example illustrates a concept and adds nothing to its definition. `cafe` is the only domain. No example names `roles` yet.

## Where to change what

| Change | Source |
| --- | --- |
| Topic title, question and introduction | `content/topics/<topic>.md` |
| Name or definition of a concept | `content/concepts.json` |
| Café example of a term | `content/examples.json` |
| Order of the terms in a topic | `order` in `content/placements.json` |
| The Learn page's short list for a topic | The topic's `focus` list of placement IDs in `content/topics.json` |
| Reading order and topic groups | `content/path.json` |
| Classification under one or more dimensions | `content/axes.json` |
| Comparison | `content/comparisons.json`: title, explanation and placement IDs |
| Technology entry | `content/technologies.json`, and its web address in `content/sources.json` |
| Simple and formal explanations | `content/depth.json` |
| Labeled links between concepts | `content/statements.json` |
| Goals and prerequisites | `content/routes.json` |
| Supporting notes under a topic | `content/notes/<topic>.html` |
| The big picture section | `content/overview.html` |
| Drawings and diagrams | See [visual assets](./visual-assets.md) |
| Chapters and quizzes | See [below](#chapters-and-quizzes) |
| Header on every page | `src/build/header.ts`, with behavior in `src/browser/header.ts` |
| Recipe, rule or café action | `src/cafe/cafe.ts` |
| Another view of a café shift | `src/browser/lab.ts` and the `labs` list in `src/build/publication.ts` |
| Cover scene and drawing components | `src/illustrations/scene.ts` and `src/illustrations/plates.ts` |
| Page titles, descriptions and social card text | `src/build/metadata.ts` |

A goal's reading route is built from `content/routes.json` by following the prerequisites of each topic the goal names.

## IDs

Keep IDs stable. Use lowercase letters, numbers and hyphens.

| Record | ID | Example |
| --- | --- | --- |
| Concept | The name, plus the qualifier if it has one. Never a topic | `identity`, `property-structural` |
| Placement | `<concept id>-in-<topic>` | `identity-in-philosophy` |
| Example | `cafe-<placement id>` | `cafe-identity-in-philosophy` |
| Technology | The name, shortened where useful | `property-graphs` |
| Source | The ID of its technology | `gql` |

A placement ID is also the anchor of the term on the page.

## Add a concept

A concept is one meaning. If a topic needs a meaning that already exists, add only a [placement](#place-a-concept-in-a-topic).

1. Add `id`, `name` and `definition` to `content/concepts.json`.
2. Place it in at least one topic.

Two concepts can share a name when they mean different things. Give each one a `qualifier` and put the qualifier in its ID. Readers see `Name (qualifier)`.

Use `aliases` for other names of the same meaning. Search finds the concept by each of them. A name or alias that leads to several concepts needs a qualifier on each.

## Place a concept in a topic

1. [Add an example](#add-an-example).
2. Add a record to `content/placements.json` with `id`, `concept`, `topic`, `order` and `examples`. `order` is a number that no other placement in the topic has. Lower numbers come first.

The build gives the term a searchable row, a concept panel and a permalink.

## Add an example

1. Add `id`, `domain` and `text` to `content/examples.json`. The domain is `cafe`.
2. Add its ID to the `examples` of a placement.

A placement needs at least one example. If it has several, they show as one text.

## Add a statement

1. Choose a relation type in `content/relation-types.json`.
2. Add `subject`, `type` and `object` to `content/statements.json`. Subject and object are concept IDs.

Add a statement only when you can justify it. It shows in the concept panel of every placement of both concepts.

Use an existing relation type when it fits. Add a more precise one when needed, with an `id`, a one-sentence `meaning`, the `wording` from subject to object and the `reverseWording` from object to subject. Different relations stay different types, even when they use the same verb. The reverse wording is text for readers. The build infers nothing from it.

## Add a topic

1. Add the topic to `content/topics.json`. A topic with placements also needs a `focus` list of placement IDs from that topic.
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
- Correct answers, explanations and saved progress are in `src/browser/guide.ts`.
