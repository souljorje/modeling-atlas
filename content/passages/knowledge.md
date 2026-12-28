### What happened and what is recorded {#truth-and-acceptance}

A shelf holds ten cartons. A worker moves three of them to the counter fridge. The records about this can disagree with it, and with each other.

| What | At the shelf |
| --- | --- |
| Event | Three cartons are moved |
| [Observation](#observation-in-knowledge) and its [result](#observation-result-in-knowledge) | A shelf sensor measures the change and detects two |
| [Event record](#event-record-in-knowledge) | The log stores the reading: two cartons moved |
| [Claim](#claim-in-knowledge) | A worker, going by the sensor, says that two were moved. The claim is false |
| Acceptance | The stock system takes the number as correct |
| Inference | From ten cartons and two moved, the system concludes that eight remain |
| [Evidence](#evidence-in-knowledge) | A recount finds seven |

Accepting a statement does not make it true. [Provenance](#provenance-in-knowledge) shows where the eight came from: the first ten and the accepted claim of two. When the recount finds seven, that path leads back to the weak reading.

Some systems call a statement that was entered without a supporting rule a “fact”. Such a fact can still be wrong about the world.

### Evidence about a whole interval {#evidence-over-an-interval}

The claim: the milk fridge stayed above 5 °C from 08:10 through 08:20, the [stretch of the trace](#traces). It concerns every instant in that interval. Each line below is a separate case.

| What there is | What it says about the claim |
| --- | --- |
| No readings | Unknown. Missing data proves nothing |
| One sensor gives 4 °C and another 8 °C, for one spot at one instant | Both reports exist, but both cannot be exact temperatures. Without knowing how accurate the sensors are, the temperature stays open. Check calibration and [provenance](#provenance-in-knowledge) |
| A trusted sensor reads 8 °C at 08:12 | It supports that instant only, not the whole interval |
| A trusted sensor reads 4 °C at 08:15 | The claim is refuted. One counterexample is enough |

[Version history](#two-kinds-of-time) can show which readings were available when someone decided. Whether that evidence was good enough is a separate question.
