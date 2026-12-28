---
type: Reference
title: Pages and features
description: What each page holds today and what readers can do on it.
tags: [features, reference, learn]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Pages and features

## Pages

| Page | Address | State |
| --- | --- | --- |
| Reference | `/` | Published |
| Learn | `/guide.html` | [Hidden on the published site](../development/publishing.md#show-or-hide-the-learn-page) while it is being improved |
| Café illustrations | `/illustrations.html` | Published |

## Reference

From top to bottom:

1. A cover that asks what a model is. You can switch its drawing between **Reality** and **Model**.
2. Counts of concepts, topics and interactive examples. A concept that several topics present counts once.
3. **The big picture**: eight kinds of modeling, each with its question and a link to its topic.
4. **Browse topics**: all topics in six parts, from Foundations to Synthesis. Topics are the only way to browse: category views of the concepts, by kind and by perspective, were built and tried, and the author preferred topics alone.
5. The topics. A topic can hold a question, an introduction, drawings, interactive examples, longer passages, a table of terms with café examples, comparisons, notes and diagrams. Passages teach with worked examples, such as a proof or a corrected record, and cite sources for historical claims.
6. The last part ends with [Technologies and patterns](#technologies-and-patterns).
7. Downloads.

## Reading tools

- **Search** covers concepts, topics, technologies, patterns and interactive examples. Open it with the button, `/`, or `Cmd`+`K` / `Ctrl`+`K`. Another name of a concept finds it too, for example *Occurrence* for Event. A concept result shows its name with any qualifier and its topic. Technologies and patterns share one filter and one label, *Technology & patterns*, followed by the entry kind. A result shows the part of a long text where the match is. The text of a topic or term that only the *Formal* reading depth shows counts in a search at that depth alone. A change of depth applies to the next search. A term's meaning counts at every depth, although *Simple* hides its column. Otherwise a topic is found by its title and question: its introduction and the short explanation that *Simple* shows are not searched.
- **Names with several meanings** carry a qualifier, such as *Property (structural)* and *Property (verification)*.
- **Reading bar** moves to the previous or next section and shows your progress. In Learn, its stops are the chapters and the appendix of technologies and patterns.
- **Concept panel** opens from a term. It shows the meaning with what the topic adds to it, the café example, connections, comparisons and the other terms of the topic. A term without a labeled connection shows its topic instead. A concept that two topics present has one definition and the same connections in both, with an example for each topic.
- **Reading depth**: *Simple* leads with a short explanation and the example, and hides the meaning column. *Standard* shows the introduction and the full glossary. *Formal* adds a precise statement to each topic and detail to some terms. Passages show at every depth.
- **Explore by goal** suggests a reading order for a goal. If you know the foundations, you can skip Philosophy and Systems.
- **Appearance**: system, light or dark.
- **Diagrams** expand into a zoomable view. Each section has a copy-link button.

## Technologies and patterns

One section holds the technologies, standards and reusable patterns. Its first group is the patterns, such as the Actor model and CQRS, because tools build on such ideas. The other groups follow the parts of modeling that their entries address.

Each entry shows its name, its entry kind (such as standard, tool or pattern) and what it is. The name opens the main source. **Limits, use and sources** opens:

- the limits, which for a pattern include what it gains and what it costs,
- at least one worked use with particular inputs,
- links to the concepts and to related entries,
- the sources.

A link or a search result that leads to an entry opens this part.

A note under the section says when the sources were last checked.

## The café shift

Seven topics share one running shift of the café. Try it like this:

1. Under **Structural modeling**, choose a latte.
2. Under **Behavioral modeling**, make it.
3. Under **State and temporal modeling**, step back and forward through the shift.
4. Under **Epistemic modeling**, disconnect the milk sensor.
5. Under **Simulation, planning and optimization**, see how many more drinks you can make.

The model on the cover follows the current order. A what-if choice is tried on a copy and never changes the shift. Stepping back and then acting starts a different history. Reset and reloading the page start a fresh shift.

Other experiments, such as stock transfer and batch approval, are separate from the shift. The simulation is deterministic.

## What stays in your browser

The site saves your theme, reading depth, chosen goal, the choice to skip foundations and your Learn progress in the browser's local storage. The shift is not saved.

## Learn

Learn is available in development and left out of the published build. It has ten chapters, about two hours of reading in total. Each chapter has goals, interactive exercises or drawings and an optional knowledge check with explanations. You can mark chapters complete, reset progress and undo the reset. A topic there shows its key concepts first and folds the full table. Technologies and patterns follow the chapters as an appendix.

## Illustrations

The gallery groups the drawings into café objects, forms and records, and measurements and decisions. Each one downloads as an SVG with a transparent background.

## Downloads

| File | Holds |
| --- | --- |
| `atlas.md` | Topics, passages, terms, technologies and patterns as readable text |
| `concepts.csv` | One row for each term in a topic: ID, concept ID, topic, name, meaning and example |
| `atlas.json` | All records, with the topic texts and passages, reading order and the dimensions of topics |
| `graph.json` | Topics, one node for each concept and their named connections, with the wording for both directions |

## Related

- [Architecture](../development/architecture.md) - How these pages and files are built.
