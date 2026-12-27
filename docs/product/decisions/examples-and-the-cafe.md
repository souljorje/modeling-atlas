---
type: Decision
title: Examples bound to domains
description: Examples name their situation and roles, share state where connected and agree with the live café recipe.
tags: [settled, examples, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Examples bound to domains

## Decision

- **An example binds a concept to a situation.** Where relevant, it names a scenario and the roles in it, as well as its domain. Domain-neutral examples are allowed.
- **Connected examples share the state that matters** and leave room for other domains later.
- **Every latte follows the current café recipe** in `src/cafe/cafe.ts`. When the recipe changes, recompute the results that depend on it.
- **Fix contradictions in the examples you touch.** Log other mismatches, such as order numbers or stock readings that disagree, for a later redesign. First check that two examples really share a situation.

## Why

Domain details can change without changing general knowledge.

## Built when

- Each example names the roles that matter.
- Every latte example agrees with the recipe.
- Mismatches that were not fixed are logged.

## Related

- [Add an example](../../development/content-editing.md#add-an-example) - Says what an example record holds today.
