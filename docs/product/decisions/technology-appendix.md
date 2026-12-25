---
type: Decision
title: Verified technology appendix
description: Check, classify and link each technology entry and give it a source and a concrete example.
tags: [settled, technology, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Verified technology appendix

## Decision

Review the whole current inventory, and compare it with the one that the original audit covered. No entry gets lost without a note.

- Each entry has an ID, name, kind, purpose, source, references to concepts and one or more worked uses. What it does and where it stops can be written as ordinary text.
- Give each independent technology its own entry, keep true aliases together and link related entries.
- Factum, GraphQL and XState may be added once their own documentation confirms the details.
- Record what was left out, and why.
- Specific products, languages and standards stay in the appendix.

There is no target number of entries. How far to cover patterns is still open.

## Why

Readers can see each technology at work and where it fits.

## Built when

- Every entry is complete and has a checked source.
- Exclusions are written down.
- Each audited entry is still there or has a note.

## Related

- [How broad the implementation reference should be](./implementation-reference.md) - Asks whether patterns belong beside technologies.
