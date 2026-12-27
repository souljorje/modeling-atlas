---
type: Decision
title: Statement, evidence and inference details
description: Facts with several roles stay in examples, and the encoding of evidence, claim types and inference rules is postponed.
tags: [deferred, relationships, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-27" }
---

# Statement, evidence and inference details

## Postponed

- How to encode complex statements with roles and qualifiers. For now a fact with several roles stays in an example, by the author's choice.
- How to store evidence, and which roles a citation can have.
- A detailed taxonomy of claims.
- Formal rules for the ends of a relationship, declared inverses and an inference policy.

## What still applies

- The conceptual model stays independent of storage. Roles are taught with the fact-oriented example, and examples bind them.
- Supporting evidence is optional. Historical and technology claims include sources.
- Statements are typed, and the knowledge distinctions are taught.
- Existing tools come first.
- A link appears only when it can be justified. A phrase that reads well backwards does not make the reverse true.

## Related

- [Add a statement](../../development/content-editing.md#add-a-statement) - Says how binary statements work today.
