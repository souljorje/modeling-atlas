---
type: Decision
title: Narrative for each reading experience
description: Let Learn and the Reference explain one concept differently, with narrative in Markdown that refers to placements.
tags: [settled, content-model, data]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Narrative for each reading experience

## Decision

- **Each reading experience can explain in its own way.** The Guide and the Reference can explain the same concept differently. A shared definition and its examples stay one source.
- **Narrative refers to placements.** Markdown holds the narrative and refers to placement IDs.

[Passages](../../development/content-editing.md#passages) already do this, and both editions show the same text. Notes and chapters are still HTML that does not refer to placements. Move them to Markdown when they are changed anyway.

## Why

A topic can teach a shared meaning in its own context without a copy of it.

## Built when

- Learn can explain a concept differently from the Reference while its definition stays one.
- Notes and chapters refer to placement IDs.
