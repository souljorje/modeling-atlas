---
type: Decision
title: New IDs without backward compatibility
description: The new knowledge model uses new domain-neutral IDs and keeps no old IDs, links or exports.
tags: [settled, ids, content-model]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# New IDs without backward compatibility

## Decision

Today IDs are scoped to a topic and must stay stable. The new knowledge model replaces them with new, stable, domain-neutral IDs.

This breaking change is approved. There is no backward compatibility for IDs, URLs, page fragments, export paths or data formats.

- Nothing bridges old and new: no redirects, adapter code, migration maps or second set of files.
- Carry the intended meaning and teaching context across.
- Update internal users of the data and internal links to the new IDs.
- Derive current outputs from the same data. No legacy format and no new public API is needed.
- Alternative names for a concept stay useful. They are vocabulary, not old links.

This approval does not cover deleting unrelated work or changing deployment.

## Why

The new model can be designed directly.

## Built when

- Internal links, search labels and exports use the new IDs.
- No compatibility layer exists. No test for old links or formats is needed.

## Related

- [Content records and their source files](./content-records.md) - Says which records get their own IDs.
- [Today's ID rules](../../development/content-editing.md#ids) - Describes what applies until this is built.
