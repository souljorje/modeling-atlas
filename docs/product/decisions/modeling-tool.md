---
type: Decision
title: Which modeling tool to use
description: Whether an existing tool should carry the model is open, and no dependency is approved.
tags: [open, tooling, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Which modeling tool to use

## Question

Which tool should carry the model? An established modeling tool is preferred. No dependency has been approved.

The [records](../../development/content-editing.md#records) start as JSON files with TypeScript types, and the build checks them. This does not settle the question.

## Options

These are proposals from the author's record. None is approved.

- **Proposal:** evaluate [LinkML](https://linkml.io/linkml/generators/index.html) first for the record schema, with content kept in JSON. See whether one schema can produce both TypeScript types and a JSON Schema. The types only help before the code runs. Check what survives each step, and treat runtime validation and ID resolution as separate jobs.
- **Proposal:** reuse [SKOS](https://www.w3.org/TR/skos-reference/) where meanings match, for example for main and other names, or for links between wider and narrower ideas. A wider idea is not automatically a supertype or a whole.
- **Proposal:** use the [Factum mapping rules](https://www.factum-orm.com/mapping.html) as a reference for relational and graph schemas, or Factum as the main authoring tool if fact types and role constraints become central. Avoid two authoritative schemas.
- Today's JSON records are the baseline.

**Proposed way to compare:** use the same examples for each. Look at authoring effort, handling of roles and constraints, generated outputs, lost information, JSON interoperability, build dependencies and upkeep. Show a useful difference before adding a tool. Choosing a tool does not settle the deferred statement details.

## Related

- [How small the conceptual model can be](./conceptual-model.md) - Sets the questions a tool would have to serve.
