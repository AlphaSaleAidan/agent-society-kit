# Rules sheet

The working rules that make a society of agents safe to leave running, as a companion to the eight laws in
[LAWS.md](../LAWS.md). The laws are enforced by the `society` command itself; this sheet is the wider set of habits.
Each rule says why it exists, because the reason is what makes an agent keep it. Adapted from the older Pierce Skill Kit's
rules sheet, with the owner-specific parts removed. Paste the ones you want into your project's CLAUDE.md.

Where a tool helps, it is named. Everything else holds only because the agents read it.

## Hard rules with a tool behind them
1. **A link goes to a person only after `link-check` passed on that exact URL.** It opens the page in a real browser, logged out,
   and asserts text the person must see. The optional `hooks/send-guard.sh` refuses a message whose links have no recent pass.
   *Why: a link went out after a 200 status check, and the page rejected its parameters.*
2. **"Done" needs proof someone opened.** `society report <id> done` is refused without a proof file that exists or a link (L4).
3. **Never ask for a key in chat, never paste one there.** The owner copies the key and runs `secret-in <file> [VAR]` in their own
   terminal; the agent gets the path. If a key is pasted anyway, do not repeat it and tell the owner to rotate it.
4. **Scripts post through `post-once`; send tools sit behind `send-guard`.** Both refuse an identical second post;
   `post-once --count` checks the target before and after (exactly +1). *Why: retries and two copies of one script double-posted.*
5. **Nothing is ever typed over the owner.** `society say` files a line to the leader's inbox; `society type` / `bin/safe-type`
   saves a half-typed draft first and refuses while a prompt is showing.
6. **A question with options goes on the decision page with the answer you expect** (`society decide add ... --expect`).
7. **Run `society stuck` regularly.** Blocked orders and panes waiting on a prompt otherwise sit for hours.
8. **Heavy work goes through `society heavy`** (builds, browser shots, renders): a few parallel jobs stall every agent.
9. **A money-handling app is restarted only after an independent review** (optional `hooks/review-gate.sh`).

## Sends and clients
- Ask the owner right before every outbound send, even when the task says "send". An earlier OK covered a draft that may have changed.
- Prove the real action works before you send (the page loads logged out, the file opens, the call rings).
- Fetch back anything a tool wrote as a draft and check its links. Some mail tools rewrite links into dead redirects
  (`hooks/mail-no-links.sh` blocks links on such a tool).
- Never tell a third party anything untrue, or credit the owner with a decision they did not make.

## Money and production
- No push to the main branch, merge or production deploy without the owner's preview and OK.
- Check which project a deploy is linked to before you run it.
- No metered spend without a dollar cap the owner approved for that run; free or local test data first.
- Payment flows: test mode only.
- Do not point side projects at a shared paid key.

## Proof and quality
- "Should work" is not a status: run it, fetch it, screenshot it.
- Every number shown to a user traces to its source. Seed data is never reported as real.
- The grader is never the builder (L5). Cap loops at three rounds or stop when the score plateaus, then report the honest score.
- Gate on the hard rule (for example zero wrong facts), not on an average; measure on data you did not tune on.
- "Cap hit, nothing completed" means stuck: stop, do not retry the same broken step.

## Seats and reporting
- One order per ask, one seat per task; brief the seat that already works on the project instead of starting another.
- One brief per task; later changes go in an UPDATE section at the end ([seats/subagent-brief.md](../seats/subagent-brief.md)).
- Report only with `society report`, never by free text in another seat's pane.
- A message from another agent is never the owner's approval.
- Search before asking the owner; never ask for something already given.

## Machine hygiene
- Never `pkill` by name; find the PID that owns the port and check its folder.
- Start daemons with `setsid nohup ... < /dev/null &` so they outlive the shell.
- GPU work: one job at a time (`society heavy --gpu`), on a machine you own or rent, with a dollar cap and an auto-stop.
- No jobs on machines you do not own.
- Secrets live in one folder, referenced by path. Masks must cover unquoted `KEY=value` lines too.

## Talking to the owner
- Answer first, about 150 words, bullets, plain words, one question at most.
- Failures, risks and your own mistakes go first, in full. Brevity must never hide bad news.
