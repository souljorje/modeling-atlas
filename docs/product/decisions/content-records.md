---
type: Decision
title: Content records and their source files
description: Concepts own meaning, placements own presentation, and each item has one source file.
tags: [settled, content-model, data]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Content records and their source files

## Decision

There is one conceptual model with several representations. It does not depend on how data is stored, and it needs no database or new storage backend.

- **Own stable IDs** for concepts, topics, placements, relation types, statements, sources, examples, comparisons and technologies. Plain wording stays on the record that owns it.
- **A concept owns its meaning** and its short definition. Concepts are universal. Typed statements relate them, and supporting evidence is optional.
- **A placement puts one concept into one topic.** It can add a lead-in, a clarification, depth, references to examples and a local display order. The Guide and the Reference can explain the same concept differently.
- **JSON holds structured records**, in one collection per record type. **Markdown holds narrative** and refers to placement IDs.
- **TypeScript resolves and validates**, Astro renders and the café module holds executable behavior.
- **The build resolves once** and derives every view from the same data. Each item has one source of truth.

## Why

One edit updates a shared meaning without overwriting the local teaching examples.

## Built when

- A change to a shared definition reaches every placement, and their examples stay as they were.
- Every page and export comes from the same data.
- No item is authored in two places.
