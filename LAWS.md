# The laws

Each law names what enforces it. "Refused" means the `society` command will not record the step.

| Law | Rule | Enforced by |
|---|---|---|
| L1 | One leader. Only one leader session runs at a time. | `society lead` holds a lock; a second one is refused and told where the first is. |
| L2 | Every piece of work starts as an order, in the owner's own words. | `society plan / report / grade` refuse an order id that doesn't exist. |
| L3 | Test first. No build before the plan has an acceptance test. | `society plan` refuses a plan with no "Acceptance test" section; `society report` refuses progress/done before a plan. |
| L4 | Done needs proof. A file that exists or a link, never a claim alone. | `society report ... done` refuses without proof, or with a proof path that doesn't exist. `society check` flags proof deleted later. |
| L5 | No self-grading. The builder never grades its own work. | `society grade` runs a fresh Claude session that sees only the ask, plan and proof. 8/10 passes. |
| L6 | Two failed grades: change one thing (model, approach or task size) and write a new plan. | `society grade` says so on the second fail; `society check` flags it until a new plan is recorded. |
| L7 | The owner says yes before anything leaves the box or costs money: emails, posts, payments, deploys to live, deleting data. | The leader asks first (agent-society skill). The Sheriff charges a breach. Not a hard block in the basic version. |
| L8 | Self-improvement never touches the laws, the grader, or the bench it is judged on; a change ships only if the frozen bench scores it at least 0.05 higher, and is rolled back the moment the health check fails. | `society rsi` / `society repair` refuse protected files; `society repair` restores them if they were changed; every change has `society undo <id>`. |

Sloth checks (`society check`) flag lazy work without blocking it: a claim like "should work" in a report, an order stuck
3 h+, a "done" never graded. The Sheriff seat looks at each flag and files a charge (`society charge`) only when it is real.

## Adding a law
When something goes wrong that no law covers, the Sheriff proposes one line plus its check. You add it here. A law is only
real once something enforces it: a refusal in `society.py`, a flag in `society check`, or a Claude Code hook.
