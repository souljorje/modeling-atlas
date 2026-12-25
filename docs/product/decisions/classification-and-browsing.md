---
type: Decision
title: Classification and browsing
description: Classify concepts along several dimensions, apart from reading order, and let readers browse by them.
tags: [settled, classification, navigation]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Classification and browsing

## Decision

Concepts get the same separation that topics have today. Classification says how to find a concept. Reading order says how the text teaches it.

- **Typed memberships.** A concept has a primary kind where one applies, and any number of associations that mark relevance. Relevance does not make it a subtype. Classification is never inferred from reading order.
- **Reader navigation.** The existing browse menu offers category views. Concept details show labeled direct links.
- **The Guide is unaffected.** Its sequence and progress stay independent.

A graph explorer is not part of this work.

## Why

Readers can discover concepts in more than one way without a change to the reading path.

## Built when

- Moving a chapter leaves every classification unchanged.
- Adding a category leaves next and previous navigation unchanged.
- A reader can browse concepts by kind and by relevance, and follow labeled links from concept details.
