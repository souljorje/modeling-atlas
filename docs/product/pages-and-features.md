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
2. Counts of concepts, topics and interactive examples. A concept that two topics present counts twice.
3. **The big picture**: eight kinds of modeling, each with its question and a link to its topic.
4. **Browse topics**: all topics in six parts, from Foundations to Synthesis.
5. The topics. A topic can hold a question, an introduction, drawings, interactive examples, a table of terms with café examples, comparisons, notes and diagrams.
6. A technology and standards appendix with links.
7. Downloads.

## Reading tools

- **Search** covers concepts, topics, technologies and interactive examples. Open it with the button, `/`, or `Cmd`+`K` / `Ctrl`+`K`. Another name of a concept finds it too, for example *Occurrence* for Event.
- **Names with several meanings** carry a qualifier, such as *Property (structural)* and *Property (verification)*.
- **Reading bar** moves to the previous or next section and shows your progress.
- **Concept panel** opens from a term. It shows the meaning, the café example, connections, comparisons and the other terms of the topic. A term without a labeled connection shows its topic instead. A concept that two topics present has one definition and the same connections in both, with an example for each topic.
- **Reading depth**: *Simple* leads with a short explanation and the example, and hides the meaning column. *Standard* shows the introduction and the full glossary. *Formal* adds a precise statement to each topic.
- **Explore by goal** suggests a reading order for a goal. If you know the foundations, you can skip Philosophy and Systems.
- **Appearance**: system, light or dark.
- **Diagrams** expand into a zoomable view. Each section has a copy-link button.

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

Learn is available in development and left out of the published build. It has ten chapters, about two hours of reading in total. Each chapter has goals, interactive exercises or drawings and an optional knowledge check with explanations. You can mark chapters complete, reset progress and undo the reset. A topic there shows its key concepts first and folds the full table.

## Illustrations

The gallery groups the drawings into café objects, forms and records, and measurements and decisions. Each one downloads as an SVG with a transparent background.

## Downloads

| File | Holds |
| --- | --- |
| `atlas.md` | Topics, terms and technologies as readable text |
| `concepts.csv` | One row for each term in a topic: ID, concept ID, topic, name, meaning and example |
| `atlas.json` | All records, with the topic texts, reading order and classification |
| `graph.json` | Topics, one node for each concept and their named connections, with the wording for both directions |

## Related

- [Architecture](../development/architecture.md) - How these pages and files are built.
