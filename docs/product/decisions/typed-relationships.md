---
type: Decision
title: Typed relationships and link coverage
description: One collection of typed statements drives all semantic links, with curated relation types and a review of unlinked concepts.
tags: [settled, relationships, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Typed relationships and link coverage

## Decision

**Statements.** There is one collection of typed statements. A binary statement names a subject, a relation type and an object. Graph links are derived from it, and nobody writes a second list of semantic links. Rules and claims can be statements without being forced into two-ended links. References in prose, classification and navigation are separate things.

**Relation types.** A curated list gives each type a stable identity and a clear meaning. It starts with subtype, instance, part, property, representation, dependency, constraint, input, output, realization, evidence, precedence and exploration. Use an existing term when it fits, and add a more precise one when needed. Re-check what each current link means. Two wordings of one relation can share a type. Different relations stay different even when they use the same verb.

**Reach.** Relationships cross topics and can be read meaningfully from the other end.

**Coverage.** After definitions are shared, count coverage again, by distinct meaning. Review every meaning that has no link and add the justified ones. Record a reason for each that stays unlinked. Report the counts before and after, and explain why the base number changed. Do not add empty links to raise coverage.

## Why

Readers find more without arbitrary links and without a change to the reading path.

## Built when

- One binary statement produces one link, and nobody authors a second list of semantic links. Derived outputs and navigation links are fine.
- Every relation type has a stated meaning.
- Coverage is reported by distinct meaning, and each unlinked concept is accounted for.

## Related

- [One definition for each meaning](./shared-definitions.md) - Sets the distinct meanings that coverage is counted against.
