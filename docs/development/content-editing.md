---
type: Guide
title: Edit content
description: Which record or file holds each kind of content, how to add concepts, and how to add placements, examples, statements, technologies, patterns, topics and chapters.
tags: [content, authoring, ids, records]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Edit content

Each item has one source. Change it there and the build updates every place that shows it.

## Records

The knowledge is a set of records in JSON, one file for each record type. Records point to each other by ID. `src/build/schema.ts` holds the shape of each file, and the build [checks it](./architecture.md#what-the-build-checks).

| Record | File in `content/` | Fields | Holds |
| --- | --- | --- | --- |
| Concept | `concepts.json` | `id`, `name`, `definition`; optional `aliases`, `qualifier` | One meaning |
| Placement | `placements.json` | `id`, `concept`, `topic`, `order`, `examples`; optional `leadIn`, `clarification`, `depth` | One concept in one topic |
| Example | `examples.json` | `id`, `domain`, `text`; optional `scenario`, `roles` | One café example |
| Statement | `statements.json` | `id`, `subject`, `type`, `object` | One link between two concepts |
| Comparison | `comparisons.json` | `id`, `title`, `note`, `placements` | Terms that readers set side by side |
| Relation type | `relation-types.json` | `id`, `meaning`, `wording`, `reverseWording` | One kind of link |
| Source | `sources.json` | `id`, `title`, `url` | One web source |
| Technology or pattern | `technologies.json`, in named groups | `id`, `name`, `kind`, `purpose`, `limits`, `uses`, `concepts`, `sources`; optional `related` | One technology, standard or pattern |

- A concept owns its meaning. Its definition applies in every topic that presents it.
- The author settled the definitions of the names that several topics share, such as Event. Do not reword them without the author.
- A placement owns the presentation: where the concept appears, which examples illustrate it and what the topic adds to the shared definition.
- A `leadIn` shows before the definition. A `clarification` shows after it, at every reading depth where the meaning shows. `depth` shows only at the Formal depth.
- An example illustrates a concept and adds nothing to its definition. `cafe` is the only domain.

## What goes into which record

- A **concept** holds general meaning.
- A particular thing, such as one delivery or one order, occurs only as an example. So does a fact with several roles, such as who allocated which order to whom. Examples include the worked uses of technologies and patterns and the passages. Neither has a record of its own.
- A **statement** links two concepts and holds nothing more: no claim type, no evidence and no declared inverse. The build infers nothing from statements.
- **Sources** belong to technologies, patterns and passages. A concept, an example and a statement cite none.

## Write a definition

- Write one short sentence that holds in every domain. Put conditions, comparisons, examples and formal detail in a placement's `clarification` or `depth`, or in an example. If a definition needs more, record why in the change.
- Use words that a reader who is not technical knows. This also applies to terms that come from programming.
- Keep the specialist name findable, as the name or as an alias. An alias means the same thing, not something close.
- Keep the café out of definitions, and do not define a term by itself.
- Normalization is about how information is written. Database normalization would be a concept of its own.

## Where to change what

| Change | Source |
| --- | --- |
| Topic title, question and introduction | `content/topics/<topic>.md` |
| Name or definition of a concept | `content/concepts.json` |
| Café example of a term | `content/examples.json` |
| Order of the terms in a topic | `order` in `content/placements.json` |
| The Learn page's short list for a topic | The topic's `focus` list of placement IDs in `content/topics.json` |
| Reading order and topic groups | `content/path.json` |
| Dimensions of a topic | `content/axes.json` |
| Comparison | `content/comparisons.json` |
| Longer text of a topic | `content/passages/<topic>.md`, see [passages](#passages) |
| Technology or pattern entry | `content/technologies.json`, and its web addresses in `content/sources.json`. See [below](#add-a-technology-or-a-pattern) |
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
| Concept | The name, plus the qualifier if it has one. It names a meaning, does not depend on a topic and may be spelled like a topic ID | `identity`, `property-structural` |
| Placement | `<concept id>-in-<topic>` | `identity-in-philosophy` |
| Example | `cafe-<placement id>` | `cafe-identity-in-philosophy` |
| Statement | `<subject>-<type>-<object>` | `event-trigger-transition` |
| Comparison | A short form of the title | `two-clocks` |
| Technology or pattern | The name, shortened where useful | `property-graphs`, `cqrs` |
| Source | The ID of its technology or pattern, with a suffix for more sources, or a short name of a cited text | `gql`, `gql-fabric`, `sep-wolff` |

A placement ID is also the anchor of the term on the page. Topic, placement and technology or pattern IDs are all anchors on one page, so none may repeat.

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

The example shows the concept itself, not something near it. For a term that comes from programming, at least one example is not about code.

Connected examples share their state. Give them one `scenario` name, such as `menu`, `stock-transfer` or `shelf-recount`, and keep their quantities and order numbers equal. Where a text names the roles in a situation, record what fills each one in `roles`.

A latte uses the recipe in `src/cafe/cafe.ts`. If the recipe changes, recompute the passages and examples that depend on it.

## Add a statement

1. Choose a relation type in `content/relation-types.json`.
2. Add `id`, `subject`, `type` and `object` to `content/statements.json`. Subject and object are concept IDs.

Add a statement only when you can justify it and it reads true in both directions. A statement says how two concepts relate in general, such as what one usually has, uses or changes. Only *is a kind of* claims that every case of the subject is a case of the object. It shows in the concept panel of every placement of both concepts.

Use an existing relation type when it fits. Add a more precise one when needed, with an `id`, a one-sentence `meaning`, the `wording` from subject to object and the `reverseWording` from object to subject. Different relations stay different types, even when they use the same verb. The reverse wording is text for readers of the other concept.

## Technology or pattern

Both are entries in `content/technologies.json`.

- A **technology** is something specific that you can use or follow: a standard, a language, a method or a product.
- A **pattern** is a reusable approach that you can build with several technologies or with your own code. GitOps is one: it states principles, and Argo CD and Flux implement them. Patterns form the first group.

Give each independent technology its own entry. True aliases stay together. A language that exists only inside one product stays with that product, as TypeQL does with TypeDB. A method and the tool that supports it are two entries, as Arcadia and Capella are.

Every technology and pattern has one entry `kind`, the sort of entry it is. `src/build/schema.ts` holds the list of entry kinds.

| Entry kind | Use it for |
| --- | --- |
| `standard` | A specification from a standards body |
| `language` | A language for models or programs that no standards body specifies |
| `format` | A specified data or file format that no standards body specifies |
| `model family` | Related data models or metamodels with no single specification |
| `method` | A way of working, with its steps and concepts |
| `tool` | A program or package that does one job |
| `framework` | Code that you build your own software on |
| `platform` | A system that hosts and runs your work or data |
| `pattern` | A reusable approach, not one product or specification |

Names that were left out on purpose:

- **LinkML generators** are part of the LinkML entry.
- **Verified MBSE** has no entry, because we cannot tell what the name refers to. A small Lean library has the same name.

## Add a technology or a pattern

1. Read the technology's own documentation or standard. For a pattern, read its author's text or a standard reference. Write only what a page that you opened supports.
2. Add each page to `content/sources.json` with `id`, `title` and `url`. A page has one record, even when two entries use it.
3. Add the entry to a group in `content/technologies.json`.
   - `purpose` says what it is.
   - `limits` says what the reader cannot do with it or must supply. For a pattern, it also says what you gain and what it costs.
   - Each text in `uses` shows particular inputs and what happens to them. Use the café where it fits, with the recipes in `src/cafe/cafe.ts`.
   - `concepts` holds at least one concept ID, and `sources` at least one source ID. The first source is the link on the name.
4. Link entries with `related`. Write each link once, and the build shows it on both entries. Link a pattern to the technologies that implement it, and let the text of one of the two entries say so. Do this only when the documentation supports it.

Write plain, short sentences. Use backticks for code. A worked use can hold a short block of code between two lines of three backticks. Say in words what the code shows. Date a claim that can age, such as a version or a status. When you check the sources again, update the month in `content/notes/technology-atlas.html`.

## Add a topic

1. Add the topic to `content/topics.json`. A topic with placements also needs a `focus` list of placement IDs from that topic.
2. Write `content/topics/<topic>.md`.
3. Write `content/notes/<topic>.html`.
4. Give it its dimensions in `content/axes.json`.
5. Place it in `content/path.json`. Keep `technology-atlas` last.
6. Add its two texts to `content/depth.json`.
7. Choose three drawings for it in `content/plates.json`.
8. Add `<slot name="topic-<topic>"></slot>` to one chapter in `content/chapters/`.

Without step 8 the published build still passes while the Learn page is hidden, but the Learn page fails to build.

## Topic Markdown

A file starts with the title on an `#` line, then the question on a `##` line, then the introduction. The first two are plain text. The introduction can use Markdown.

## Passages

A passage is longer Markdown inside its topic, for what a table of terms cannot teach. Readers see it on both editions at every reading depth, before the terms. A topic has at most one file, `content/passages/<topic>.md`.

| Write | To get |
| --- | --- |
| `### Title {#anchor}` | A heading with an anchor. The anchor is unique on the page |
| `[words](#<placement-id>)` or `[words](#anchor)` | A link to a term or to another passage |
| `[](source:<id>)` | A link to a source in `content/sources.json`, with its title |
| `![Label](diagram:<name> "Caption")` on its own line | The diagram `content/diagrams/<name>.mmd` as a figure |
| `<!-- after-terms -->` on its own line | The text that follows moves below the terms and comparisons |

A passage that makes a historical claim names its sources. Open each source and check the claim before you cite it.

## Chapters and quizzes

- Chapter prose, topic placement and quiz choices are in `content/chapters/`.
- `src/templates/guide.html` holds the chapter list and one `chapter-<name>` slot per chapter.
- Correct answers, explanations and saved progress are in `src/browser/guide.ts`.
