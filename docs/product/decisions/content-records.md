---
type: Decision
title: Placement text and record IDs
description: Let a placement explain its concept in its own way, and give statements and comparisons their own IDs.
tags: [settled, content-model, data]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Placement text and record IDs

## Decision

- **A placement can add more than a lead-in.** It can add a clarification and depth for its topic.
- **Each reading experience can explain in its own way.** The Guide and the Reference can explain the same concept differently. A shared definition and its examples stay one source.
- **Every item has its own stable ID.** Statements and comparisons do not have one yet.
- **Narrative refers to placements.** Markdown holds the narrative and refers to placement IDs. This is not built yet.

The [records](../../development/content-editing.md#records) are described with the rest of the content.

## Why

A topic can teach a shared meaning in its own context without a copy of it.

## Built when

- One placement's clarification or depth changes no other placement.
- A statement and a comparison can be named by ID.
