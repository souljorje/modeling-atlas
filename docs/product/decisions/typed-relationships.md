---
type: Decision
title: Link coverage
description: Review every concept that has no link, add the justified ones and record why the others stay unlinked.
tags: [settled, relationships, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Link coverage

## Decision

Count coverage by distinct meaning, so by concept and not by term. Review every concept that has no [statement](../../development/content-editing.md#add-a-statement) and add the justified ones. Record a reason for each that stays unlinked. Report the counts before and after, and explain why the base number changed. Do not add empty links to raise coverage.

## Why

Readers find more without arbitrary links and without a change to the reading path.

## Built when

- Coverage is reported by distinct meaning, and each unlinked concept is accounted for.
