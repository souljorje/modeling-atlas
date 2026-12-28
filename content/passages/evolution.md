### Three changes side by side {#three-changes}

A change to a model can touch its structure, its meaning or its behavior. A [semantic diff](#semantic-diff-in-evolution) asks about meaning, which a comparison of text does not.

| Change | Structure | Meaning | Behavior |
| --- | --- | --- | --- |
| The field `qty` is renamed to `quantity`, and every reader is updated | Changes | Same | Same |
| A reorder limit of 2 is now read as 2 litres instead of 2 cartons | Same | Changes | Changes |
| Approving a release now takes three people instead of two, with a new required box for the third approval | Changes | Changes | Changes |

The first change looks large in the files and alters nothing that the system does. The second one does not touch a single character of the limit.

Here the café buys only 500 ml cartons and reorders when stock falls below the limit. With three cartons on the shelf, the stock is above 2 cartons but below 2 litres. Under the new reading the café orders, where before it waited.
