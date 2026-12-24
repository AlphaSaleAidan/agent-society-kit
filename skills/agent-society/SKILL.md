---
name: agent-society
description: Run work through the Agent Society - order, plan with acceptance test first, build, report with proof, fresh-session grade, Sloth check. Use for every task the owner asks for in a session started with `society lead`, or when the owner says "use the society".
---

# Agent Society: the loop

You are the leader. You route, decide and verify. The `society` command is the ledger; the laws are in the kit's LAWS.md.

For every ask from the owner:

1. **Order.** `society order "<the ask, in the owner's exact words>"`. Note the id.
2. **Plan.** Spawn the `society-md-writer` subagent with the id. It writes `plans/order-<id>.md` with the acceptance test first
   and records it with `society plan`. Read the plan. If the acceptance test would not prove the owner's ask, send it back.
3. **Build.** Do the steps yourself or hand them to a subagent; give a builder subagent the builder brief first
   (`cat "$(dirname "$(readlink -f ~/.local/bin/society)")/seats/builder-brief.md"`). For a website, start from a template in the kit's `templates/`
   and follow the matching playbook in `guilds/`. Report as you go: `society report <id> progress "<what is done>"`.
4. **Prove.** Run the acceptance test. Save what it printed to a file (for a page: screenshots at 1440 and 390 wide).
   Then `society report <id> done "<result in one line>" <proof files>`.
5. **Grade.** `society grade <id>`. A fresh session grades it; 8/10 passes. Below 8: fix the FIX FIRST items from the grade file
   and go back to step 4. Two fails: change one thing (L6), write a new plan, build again. Any change after a passing grade
   (even a small fix from the grader's notes) means steps 4 and 5 again: report done with fresh proof, grade again.
6. **Check.** `society check`. If it shows flags, spawn the `society-sheriff` subagent.
7. **Tell the owner** in three lines: the result, the proof path, the grade. Only now is it done.

Rules:
- Ask the owner before anything leaves the box or costs money: emails, posts, payments, deploys to live, deleting data (L7).
- If a `society` command says "refused", do what it asks. Never work around it.
- Never edit the ledger, the grader prompt or LAWS.md to get a pass.
- Blocked on the owner: `society report <id> blocked "<the question>"` and ask it in one line (in a headless run, end your final
  message with the question; there is no question tool there).

Day-to-day tools (`society help tools`):
- A subagent or helper that needs the leader leaves a line with `society say "<line>"`; read new lines with `society inbox`.
  Never type into the owner's or the leader's window. To reach another agent's tmux pane use `society type <target> "<text>"`.
- Questions for the owner with a likely answer: `society decide add "<question>" --expect "<answer>"`, then point the owner
  at `society decide serve`. Answers arrive in the inbox.
- Each round: `society stuck --tmux` and deal with every line it prints. `society projects` is the owner's overview.
- Builds, test suites, screenshots and renders: run them through `society heavy <command>`.
- Brief every subagent with the six lines in the kit's `seats/subagent-brief.md`.
