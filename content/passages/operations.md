<!-- after-terms -->

### Before an action runs: a checklist {#execution-checklist}

[Execution](#execution-in-operations) changes something, so ask four questions before an action runs. Here the action moves milk cartons from the pantry to the counter fridge.

| Question | The stock transfer |
| --- | --- |
| What must hold before? | The quantity is a positive whole number of cartons, the pantry has that many and the fridge has room for them |
| Which outcomes are allowed? | The cartons move. Or nothing moves and the reason is reported |
| What must stay true? | No count drops below zero, and the total stays the same |
| Why does it stop, and what is assumed? | It is one step. It assumes that the stock system answers and that nobody else changes the counts meanwhile |

A checklist covers one action. For a whole loop of actions, [the reservation proof](#reservation-proof) shows what a real guarantee needs.
