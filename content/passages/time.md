### Two kinds of time {#two-kinds-of-time}

[Valid time](#valid-time-in-time) is when something was so in the modeled world. [Transaction time](#transaction-time-in-time) is the period during which a system held a version as current.

In delivery D17, 90 cartons arrive at 09:00. At 09:05 a worker reads the delivery note and counts 100 on it. That number goes into the system at 09:10. A recount at 10:20 corrects it to 90.

| Delivered at | Quantity on record | Current in the system |
| --- | --- | --- |
| 09:00 | 100 | From 09:10 up to, but not including, 10:20 |
| 09:00 | 90 | From 10:20 until another correction |

What did the system say about D17?

- Asked at 09:05, it showed nothing, although the cartons had arrived.
- Asked at 09:30, it showed 100.
- Asked at 10:20 exactly or later, it shows 90.

Both versions are kept, so an earlier decision can be explained by the number that was current then. They are two versions of one delivery. Adding them up would invent 190 cartons. A model that keeps both kinds of time is [bitemporal](#bitemporality-in-time).

### Traces {#traces}

A [trace](#trace-in-time) records events or states in the order they happened.

| Time | Event at the milk fridge |
| --- | --- |
| 08:00 | The fridge is switched on |
| 08:05 | Milk is put in |
| 08:10 | The door is opened |
| 08:15 | The door is closed |
| 08:20 | The door is opened |
| 08:30 | The milk is taken out |

The part from 08:10 to 08:20, both times included, is one stretch of this trace. It holds three events. The trace says nothing about the temperature in between, which takes [evidence about the whole interval](#evidence-over-an-interval).
