---
type: Decision
title: New checks and delivery gates
description: An extra validation suite, a reporting policy and new CI or publication gates are postponed.
tags: [deferred, tooling, scope]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# New checks and delivery gates

## Postponed

- An additional validation suite and a reporting policy.
- New CI/CD and publication gates.

## What still applies

- Keep the existing build checks.
- `bun run check` is a local [check of format, lint and types](../../development/setup.md#check-a-change). It is not a delivery gate, and CI does not run it.
- Leave the existing infrastructure as it is, with no new CI/CD policy and no deployment changes.
