### Rules over the same facts {#allocation-rules}

The [packets and order lines](#order-allocation) with their population at 10:00 are enough to show two rules.

[Uniqueness](#uniqueness-in-constraints): a sealed packet goes to one line at a time. Giving P42 to L18 while L17 still has it breaks the rule. A packet that no line has been given breaks nothing.

![A second line for one packet](diagram:allocation-violation "Line L17 already has packet P42, so giving it to L18 is refused.")

[Mandatory participation](#mandatory-participation-in-constraints): an order line that is marked fully allocated has been given at least one packet. The rule catches a line marked fully allocated with none. It does not show that the whole quantity is there. If L17 instead asked for two packets, P42 alone would still pass this test, so checking quantities takes a rule of its own.
