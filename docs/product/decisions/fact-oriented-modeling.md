---
type: Decision
title: Fact-oriented modeling
description: Teach fact types and roles with order allocation in Structure, then reuse the facts to test constraints.
tags: [settled, structure, coverage]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Fact-oriented modeling

## Decision

**Structure** starts from an order line that requests a product. The product description cannot say which physical package was assigned. The lesson names the fact type, the predicate, the roles and the population at one moment.

**Constraints** reuses that population:

- **Uniqueness.** A sealed package has at most one active allocation, and the lesson shows a violation.
- **Mandatory participation.** An order line marked fully allocated needs at least one allocation. At least one does not prove that the whole quantity was filled.

The author has the drafted example.

## Why

It fills an approved gap and teaches roles with concrete facts.

## Built when

- Both topics use the same facts.
- A reader sees a broken uniqueness rule and the limit of the participation rule.
