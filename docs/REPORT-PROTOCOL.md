# Report protocol: one path in

Every status change reaches the leader one way: `society report <id> <progress|done|blocked> "<one line: result + proof>" [proof ...]`.
It appends to the order's ledger, so a report cannot get lost, and it refuses `done` without proof that exists (L4).
Questions for the owner go on the decision page (`society decide add`); anything else for the leader goes to `society say`.

| Status | When | The leader does |
|---|---|---|
| `progress` | a job will take long, or waits on a slot | nothing; it now knows the ETA |
| `blocked` | cannot continue without something | unblocks it or decides in the same turn; `society stuck` lists it if nobody does |
| `done` | finished, with proof | has it graded (`society grade <id>`), opens the proof, then tells the owner |

Good: `society report 7 done "checkout page fixed, acceptance test green" test.log`
Bad: `society report 7 done "should be working now"` (no proof, so it is refused).

## Briefs
One brief per task; changes go in an UPDATE section at the end rather than a rewritten brief. A brief names the goal, what to read first,
what is ruled out, the scope, how "done" is checked, and what to return ([seats/subagent-brief.md](../seats/subagent-brief.md)).
