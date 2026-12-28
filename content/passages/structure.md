### What a marker tracks {#moving-the-marker}

On a [street map](#map-and-marks), a shop moves across the street. It is the same business, so the dot moves. Later, a different shop opens at the old address. It needs a new dot.

This works because the marker tracks a business. A map of premises would decide the other way: the dot at the old address stays, and only its label changes. [Identity](#identity-in-structure) depends on what the marker is for. Decide which thing it tracks before you move it or add one.

### Four words that are easy to mix up {#four-words}

| Word | The question it answers | Example |
| --- | --- | --- |
| [Identity](#identity-in-structure) | What makes it the same thing through change? | A pastry batch stays one batch after it gets a new label |
| [Identifier](#identifier-in-structure) | Which name or code picks it out? | The label B-42, later the label B-57 |
| [Reference](#reference-in-structure) | What points to it? | A receipt line that names the batch |
| [Equivalence](#equivalence-in-philosophy) | Do two things count as the same for some purpose? | Two batches made from one recipe |

### Facts with roles: allocating packets {#order-allocation}

One line of an order, L17, asks for a single packet of tea that weighs 100 g. A description of the product cannot say which packet on the shelf will go to this line. That is a second fact, and it joins two particular things.

[Fact-oriented modeling](#fact-oriented-modeling-in-structure) starts from facts like this one and names their parts.

- “… has been given …” is the [predicate](#predicate-in-semantics): a phrase with two gaps.
- “Order line [L] has been given packet [P]” is the [fact type](#fact-type-in-structure). Unlike the bare predicate, it says what goes into each gap: an order line and a packet.
- The [roles](#role-in-structure) are the line being served and the packet set aside for it.
- The [population](#population-in-structure) at 10:00 is two facts: L17 has been given P42, and L18 has been given P43.

![Packets given to order lines](diagram:allocation "The two facts that hold at 10:00, and what line L17 asks for.")

The fact type stays the same all day. The population changes whenever a packet is given to a line or taken back. [Rules over these facts](#allocation-rules) say which populations are allowed.
