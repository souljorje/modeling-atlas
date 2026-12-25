---
type: Decision
title: Execution checklist and worked proof
description: Put a short checklist beside the execution example and a full correctness proof in Verification.
tags: [settled, verification, coverage]
generated: { by: "claude-code/claude-sonnet-5-6", at: "2026-12-25" }
---

# Execution checklist and worked proof

## Decision

Include both parts.

**A checklist** sits beside the existing execution example. It asks what must hold before the action, which outcomes are allowed, including failure, what must stay true, and why the action stops and on which assumptions.

**A full proof** sits in Verification, and the checklist links to it. It shows that reserving stock for a finite list of requests is correct. A request that does not fit is declined once and processing goes on. The proof states its assumptions, the precondition and the postcondition, shows partial correctness with a loop invariant and shows that the loop ends.

The author has the drafted proof.

## Why

Readers get a quick practical check and see what a real guarantee requires.

## Built when

- The checklist and the proof are in their places, with a link between them.
- The proof covers an empty list, an exact fit and a rejected request.
