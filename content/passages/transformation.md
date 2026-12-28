### Composing stock and recipes {#composing-models}

[Model composition](#model-composition-in-transformation) joins two models through something they share. The stock model counts sealed cartons by batch: two cartons of batch A and one of batch B. The recipe model says that a latte takes 220 ml of milk. Assume that every carton is full and usable and that nothing is wasted. The machine works, and there are at least 198 g of coffee beans. Both results below start from the full stock, before any latte is made.

1. **Align.** Find out how much a carton holds, from the carton or its batch. Cartons of batch A hold 1000 ml. The carton of batch B holds 500 ml.
2. **Convert.** Batch A is 2000 ml and batch B is 500 ml.
3. **Compose.** Together that is 2500 ml. It makes 11 lattes, which use 2420 ml, and 80 ml is left.
4. **Test for loss.** Batch A is recalled. Only batch B’s 500 ml is usable now. That makes 2 lattes, which use 440 ml, and 60 ml is left.

![Composing stock and recipes](diagram:composition "Cartons become millilitres, and millilitres meet the recipe.")

The total of 2500 ml is enough to plan drinks. It cannot answer the recall question, because it no longer says which milk came from which batch. That is a [mapping loss](#mapping-loss-in-interoperability). Keep the records by batch and work out the total from them.
