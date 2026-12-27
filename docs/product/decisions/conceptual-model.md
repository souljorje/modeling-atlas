---
type: Decision
title: How small the conceptual model can be
description: Open questions about shared constraints, concepts versus instances and sources of single assertions.
tags: [open, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# How small the conceptual model can be

## Where it stands

Four kinds of record were enough for the author's five test cases: one meaning used in two places, one name with two meanings, a fact with several roles, a later correction, and a factory example that replaces a café one without editing the concept. A fact with several roles stays in an example for now.

A graph, a database schema or a TypeScript interface is a representation of the model. The [records](../../development/content-editing.md#records) are the representation in use.

## Questions

- Which rules are part of the model itself, rather than of one representation?
- Can one form of statement hold both a simple link and a fact with many parts?
- When does a record describe a concept, and when a domain instance?
- How do sources attach to a single assertion?

The complete schema is also open. Exploring these questions does not settle the details that are deferred.

## Related

- [Statement, evidence and inference details](./statement-and-inference-details.md) - Lists the postponed details that these questions touch.
