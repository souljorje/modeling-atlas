### A worked proof: reserving milk {#reservation-proof}

The [execution checklist](#execution-checklist) asks questions about one action. A proof answers them for every input that the assumptions allow.

**Task.** Requests for milk wait in a list, in order. Each is taken up once. If the milk that is still free covers it, it is accepted and that amount is set aside. Otherwise the answer is “unavailable”.

**Assumptions.** Amounts are whole millilitres. The list is finite, and nothing else touches the list or the stock. Each sum, comparison and step on a list finishes.

**Precondition.** At the start there are `S` ml of milk, zero or more. The list holds `n` requests, each a positive whole amount. `n` may be zero.

```
free ← S
waiting ← all requests, in their order
answers ← nothing yet

as long as waiting is not empty:
    take the first request r out of waiting
    if r is more than free:
        add "unavailable" to the end of answers
    otherwise:
        take r away from free
        add "accepted" to the end of answers
```

**Postcondition.** `answers` holds one answer for each request, in the order of the requests. A request has the answer “accepted” if it was no larger than the milk free at its turn, and “unavailable” if it was larger. `free` is `S` less everything accepted, and is never below zero.

**Partial correctness.** Call the requests already taken out *done*, and let `T` be the total of the accepted amounts among them. Each time the loop checks whether `waiting` is empty, this [loop invariant](#loop-invariant-in-verification) holds:

- *done* followed by `waiting` is the original list;
- `answers` holds one correct answer for each request in *done*, in order;
- `free = S − T`, and it is zero or more.

*It holds at the start.* *done* is empty, so `T` is 0, `answers` is empty and `free` is `S`.

*One round keeps it.* The request `r` moves from the front of `waiting` to the end of *done*, so the two still make up the original list. If `r` is more than `free`, then `free` and `T` stay as they are, and “unavailable” is the right answer. If not, `free` drops by `r` and `T` grows by `r`, so `free = S − T` still holds and `free` stays zero or more. Either way one correct answer is added.

*It gives the postcondition at the end.* The loop ends when `waiting` is empty. Then *done* is the whole list, and the invariant speaks about every request.

**Termination.** The [loop variant](#loop-variant-in-verification) is the number of requests in `waiting`. This is a whole number that cannot go below zero. Each round takes one request out, whether it is accepted or not. So `n` requests mean exactly `n` rounds.

Partial correctness and termination together give [total correctness](#total-correctness-in-verification).

**Three cases to check.**

| Case | What happens |
| --- | --- |
| Empty list | No rounds and no answers. `free` is still `S` |
| Exact fit: `S` is 100 and the request is 100 | Accepted. `free` is 0 |
| A declined request: `S` is 300, and the requests are 200, 150 and 100 | 200 is accepted and leaves 100. 150 is unavailable and leaves 100. 100 is accepted and leaves 0 |

A declined request does not go back into `waiting`. If it did, a round could leave the number of waiting requests unchanged, and the argument for termination would fail.
