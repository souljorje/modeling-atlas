---
type: Decision
title: Examples bound to domains
description: Examples attach concepts to a domain, share state where connected and agree with the live café recipe.
tags: [settled, examples, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Examples bound to domains

## Decision

- **An example binds a concept to a situation.** It names a domain and, where relevant, a scenario and the roles in it. Domain-neutral examples are allowed. The binding illustrates the concept and adds nothing to its definition.
- **Connected examples share the state that matters** and leave room for other domains later.
- **Every latte follows the current café recipe** in `src/cafe/cafe.mjs`. When the recipe changes, recompute the results that depend on it.
- **Fix contradictions in the examples you touch.** Log other mismatches, such as order numbers or stock readings that disagree, for a later redesign. First check that two examples really share a situation.

## Why

Domain details can change without changing general knowledge.

## Built when

- Changing example data leaves every definition as it was, even when connected examples change together.
- Every latte example agrees with the recipe.
- Mismatches that were not fixed are logged.
