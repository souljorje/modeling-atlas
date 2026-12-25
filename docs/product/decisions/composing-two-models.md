---
type: Decision
title: Composing inventory and recipes
description: Align, convert and compose two models, then show what a total loses.
tags: [settled, transformation, coverage]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Composing inventory and recipes

## Decision

One inventory serves two goals. Inventory counts sealed cartons by batch. Recipes need millilitres of usable milk. The example assumes full, usable cartons and no waste.

1. **Align** the quantities. Find out how much each carton holds, from the carton or its batch.
2. **Convert** cartons to millilitres for each batch.
3. **Compose** the two models through the shared unit and work out how many lattes the stock supports.
4. **Test for loss.** The sum is enough to plan drinks. It is not enough when one batch is recalled. Keep the source records and derive the total.

Both results use the live latte recipe in `src/cafe/cafe.mjs`.

## Why

It shows that composing models needs matching quantities, and that a summary can drop what a later question needs.

## Built when

- Both results agree with the current recipe.
- The recall question is answered from the per-batch detail.
