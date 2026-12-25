# Decisions

Choices and questions about where Modeling Atlas goes next. None of it is built yet. For how the site works now, see the development and product pages.

These pages summarize the author's decision record, which is kept outside this repository. Where a page says that wording is fixed or drafted, the author has it.

## Settled

The author has made these choices. Each page says how to tell that the choice is built.

- [Content records and their source files](./content-records.md) - Concepts own meaning, placements own presentation, and each item has one source file.
- [One definition for each meaning](./shared-definitions.md) - Share a definition where the meaning is the same, qualify distinct senses and settle the 29 repeated names.
- [Typed relationships and link coverage](./typed-relationships.md) - One collection of typed statements drives all semantic links, with curated relation types and a review of unlinked concepts.
- [Classification and browsing](./classification-and-browsing.md) - Classify concepts along several dimensions, apart from reading order, and let readers browse by them.
- [New IDs without backward compatibility](./new-ids-without-compatibility.md) - The new knowledge model uses new domain-neutral IDs and keeps no old IDs, links or exports.
- [Examples bound to domains](./examples-and-the-cafe.md) - Examples attach concepts to a domain, share state where connected and agree with the live café recipe.
- [Plain and concise definitions](./plain-definitions.md) - Review every entry, making one short, universal sentence the default definition and noting each unavoidable exception.
- [Content corrections from the audit](./audit-corrections.md) - Eight approved corrections to definitions and examples, from entailment to knowledge claims.
- [Philosophy foundations and causal reasoning](./philosophy-and-causality.md) - Open with why people model, add three sourced historical threads and teach causal ideas across four topics.
- [Representation and identity](./representation-and-identity.md) - A map example links symbols and granularity in Philosophy with identity over time in Structure.
- [Fact-oriented modeling](./fact-oriented-modeling.md) - Teach fact types and roles with order allocation in Structure, then reuse the facts to test constraints.
- [Meaning and reasoning with one menu](./meaning-and-reasoning.md) - One café menu teaches intension, extension and denotation, then a valid and an invalid inference.
- [Time, record versions and evidence](./time-versions-and-evidence.md) - Show a corrected delivery in two time dimensions and ask what evidence says about an interval.
- [Execution checklist and worked proof](./checklist-and-proof.md) - Put a short checklist beside the execution example and a full correctness proof in Verification.
- [Composing inventory and recipes](./composing-two-models.md) - Align, convert and compose two models, then show what a total loses.
- [Verified technology appendix](./technology-appendix.md) - Check, classify and link each technology entry and give it a source and a concrete example.
- [One visual grammar](./visual-grammar.md) - Keep object, artifact and symbol drawings consistent and use labeled diagrams for precise relationships.

## Deferred

These are postponed on purpose. Each page gives the narrower commitment that still applies.

- [Statement, evidence and inference details](./statement-and-inference-details.md) - The encoding of complex statements, evidence, claim types and inference rules is postponed.
- [Final list of classification dimensions](./classification-axes.md) - Which dimensions the classification will use, and how current ones map to them, is postponed.
- [Wider editorial and art passes](./editorial-and-art-passes.md) - A programming-terms audit, more comparisons, a value-object sidebar and wider redrawing are postponed.
- [Scenarios, other domains and new features](./scenarios-domains-and-features.md) - Scenario mechanics, a second domain and a broad redesign are postponed, and features such as a graph explorer are out of scope.
- [New checks and delivery gates](./checks-and-delivery-gates.md) - An extra validation suite, a reporting policy and new CI or publication gates are postponed.

## Open

These are questions. Nothing is chosen.

- [How small the conceptual model can be](./conceptual-model.md) - Open questions about shared constraints, complex facts, concepts versus instances and sources.
- [Which modeling tool to use](./modeling-tool.md) - Whether an existing tool should carry the model is open, and no dependency is approved.
- [How broad the implementation reference should be](./implementation-reference.md) - Whether patterns such as Actor, Decider and CQRS belong beside technologies is open.
- [How Learn lessons and figures should work](./learn-lessons-and-figures.md) - Whether lessons should let readers predict an answer from a figure, then change one condition, is open.

## Life cycle

- When the author settles a question, update its page and its state tag, and move its entry here.
- When a decision is built, move the lasting facts into the development or product pages. Then delete the page, its entry here and the links to it, all in one change.
- A page can hold several items. When one of them is built or settled, remove or move that item, and delete the page with its last item.
- A page records a choice. It is not a request to build it.
- "Built when" lists describe results to check. They do not ask for a new test suite.
