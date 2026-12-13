> **Name (the owner 12-02):** the system is now **The Agent Society**: "similar to a swarm but this self functioning society governs its own outcomes and optimizes continuously and grows like a real society". "Council" below is the design-era name, kept as history.

# Council core design (#878 stage 5), draft 11-30 (Harness)

Spec: plans/harness/1130-council-brainstorm.md (the owner's ask + answers Q1-Q19). Evidence: research/leader-postmortem.md (F1-F12),
research/inventory.md (keep / wrap / replace), and the sourced topic files in research/. Nothing here is built (D5).

## 1. The shape in one paragraph
One ledger of typed events is the only shared state. Every seat is a short-lived worker that wakes on the events it subscribes to,
does one job, writes its result as events and exits; no seat holds state in a conversation (F3). The one exception is the Leader: a long-running process whose runtime (the Rust harness, not the model) holds the lock and writes the heartbeat (section 4) (F3; orchestrators.md: Anthropic's
long-running-agent harness keeps state in files + a progress log, not the context). The Leader is the only seat that talks to
the owner and the only one that holds a lock (F1). Laws are executable: each names the check (hook, test or ledger query) that
enforces it; the Sheriff runs the checks and writes charges. Today's tools stay as the seats' tools (inventory: orders.tsv
becomes a derived view, plan MDs stay the task format, the Fable gate stays the grader).

## 2. Seats
| Seat | Wakes on | Writes | Model (Specialist's start table, Q12) | Replaces / wraps today |
|---|---|---|---|---|
| Leader | `aidan.said`, `ask.ready`, `order.verified`, daily 09:00 | `order.created`, `ask.sent`, `answer.recorded`, daily report card | Fable | the Lead tab; lead-restart / lead-promote retire |
| MD writer | `order.created`, `grade.failed` x2 | `plan.written` (plan MD, acceptance test first), `task.created` (small chunks) | Opus | plan-new / lead-written plans |
| Specialist | `task.created`, `technique.change`, `task.done`, weekly tick, `scout.tool` | `task.assigned` (tab + model + technique + the guild playbook's skills), `skills.missing` (-> Sheriff), weekly `skills.report`, `skill.adopted`, `skill.archived` | Fable; reads the #653 map, routes via OpenRouter | model-map plugin, jev_router; **also the skill steward (#987, section 8b)** |
| Builder tabs | `task.assigned` | `task.reported` (proof paths) | as assigned | today's project tabs ("work as they do now", Q16) |
| Grader | `task.reported` with proof | `grade.passed` / `grade.failed`: runs the acceptance test, then grades | Fable (society grade, society grade; the owner's routing: Fable grades). Never the builder's session (L9). Builders are mostly Opus, the same Claude family, so where the judge picks between candidates (10b) it is a non-Claude model (Gemini 4 Hydrogen, #653 row 9: 20/20 agreement as plan judge); open question 6 | Fable gate |
| Code reviewer | `pr.opened` | `review.passed` / `review.changes` | GPT (Q12 start table) | none today |
| Rust optimizer | `review.passed` (every PR, Q3) | `bench.result`; keeps a rewrite only if the bench gate passes | Haiku 5.5 first, Opus on a fail (#653 row 6: 21/21) | none today |
| Merger (= Release Keeper, 2b) | `review.passed` + `bench.result` + tier check | `pr.merged`, `canary.started`, `rollback.done` | none (script) | today every merge waits for the owner |
| Monitor | every event + cron logs + tab screens (fallback) | `tab.stale`, `delivery.late`, `usage.over`, `leader.hung` | Muse Ember for triage (#653 row 8: 20/20 with Opus; listed on OpenRouter 11-30) | stuck-check, alert-gate |
| Researcher | `research.asked` | `research.answer` (sources, dates, searched / not found) | Opus | ad-hoc research |
| Sloth monitor | `task.reported`, `grade.*`, `ask.ready` | `sloth.signal` (deterministic checks first) | deterministic checks; Sonnet only to explain a flag (Q12 named Jev + Sonnet; Jev's endpoint is unverified, see 8) | report-news filter |
| Sheriff | `sloth.signal`, law-check failures | `charge.filed`, `arrest`, `law.added` | Fable | none today |
| Architect | (world stage, later) | proposals | - | - |

### 2b. The six approved seats (UPDATE 2, the owner 11-30: "those are all good I like those all too")
| Seat | Wakes on | Writes | Model (start) | Takes over |
|---|---|---|---|---|
| Intake Clerk | every incoming message: Lead terminal, Duet, Slack, mail | `aidan.said` (his exact words, source, time), `order.created` draft; refuses pasted system text (F4); runs the freshness check (L5) before any `ask.ready` | Sonnet (Jev filter once its endpoint is verified) | lead_orders.py auto-orders, the Lead's intake (F4, F7) |
| Herald | `send.requested` | `send.checked` (second-seat check), `send.done`, the daily digest | Fable check, script send | the only seat that sends to people (section 11); caps per tool + recipient class; protected contacts never automatic |
| Treasurer | `spend.*`, usage-read every 15 min, Stripe revenue daily | `spend.recorded`, `cap.breached` (-> Sheriff, L10), wealth numbers for the Architect | script | usage-pace (#874, its one owner), the money app; "overspending is a crime" (Q9) |
| Release Keeper | `review.passed` + `bench.result` | `pr.merged`, `canary.*`, `rollback.done` | script | the Merger seat above (same job, the owner's name for it): merge queue, canary judge, real-use on live, auto-rollback (section 10) |
| Scribe | `order.verified`, `charge.filed`, `law.added`, seat exit | `lesson.added`, `decision.added`, `handoff.written` | Sonnet | memory writes + decisions/ + handoff notes, so nothing is lost on restart (F3); the dated-decision card from #800 |
| Judge | `appeal.filed` (by the arrested seat or the Leader) | `appeal.upheld` / `appeal.overturned` | a non-Claude model (Gemini 4 Neon, listed 11-30), so it is not the Sheriff's model reviewing itself | none today: a check on false arrests, so the Sloth monitor's false positives (METR saw many from LLM monitors) don't jail good work |
Guilds (Q18): builder agents per job type (SEO first, then UI, video, phone/Vapi, data, Rust); the Specialist assigns a guild per task.

### 2c. Why this many seats (answering the research's strongest counter-evidence)
orchestrators.md: Anthropic reports multi-agent research uses about 15x the tokens of a chat (company-reported), and both Anthropic and Cognition advise the simplest thing that works. The design answers this three ways: (1) most seats are scripts or ledger queries, not LLM conversations (Release Keeper, Treasurer, the Monitor's checks, the Sloth monitor's deterministic checks, the law checks); (2) one writer per task: guild agents never edit the same task in parallel except in a deliberate best-of-N (10b); (3) the core is built in a minimal first slice (Leader lock, ledger, Intake Clerk, MD writer, Grader, Sloth checks + Sheriff) and has to win the head-to-head (12), which includes "not worse on usage", before any other seat is built.

## 3. The ledger
- Append-only JSONL, one file per day, plus a SQLite index for queries; orders.tsv / reports.tsv are regenerated views, so every
  current tool keeps working through the switch (D4).
- Event = `{id, at, epoch, seat, type, order, task?, data, proof?: [paths], cause?: event id}`. `order` is a typed field, never
  parsed from text (F12). `cause` links each event to the one it answers, so a lost hand-off is a query, not a hunch.
- Periodic snapshots (daily, plus before any seat upgrade) so a restart rebuilds state from snapshot + tail, not the whole log; a human pause is an event, and resume is safe to repeat (orchestrators.md item 10).
- **Replays never act on the world:** replaying events (a restart, an RSI benchmark replay, a debug) runs with the Herald and Release Keeper in dry-run: outbound events are recorded, never re-executed. Every outbound action carries its event id, and the Herald/Release Keeper refuse an id they have already executed (no resend on replay).
- **Spawn cap:** at most 3 subagents per tab and depth 1 (a subagent spawns none), and at most one LLM seat instance per event; the Monitor counts spawns per seat and flags a breach (orchestrators.md item 6; matches today's project-tab rule).
- Writes go through one `ledger append` command (flock on the file). Writes from the Leader carry the current `epoch`; the ledger
  refuses a Leader write with an older epoch (the fencing token, below).

## 4. One leader (L1), as single-leader-lock.md section 3 recommends
1. Boot: open `/run/council/leader.lock` close-on-exec and take `flock -n` (exclusive, non-blocking) for the life of the process; never pass the fd to children (`flock -o` for wrappers). The kernel frees it the moment the holder dies (flock(2)), so a crash leaves no stale lock.
2. Lock busy: read `leader.json` (pid, process start time, session name), check the session exists (`tmux has-session -t NAME`) and bring it to the front (`tmux switch-client` / `attach-session`; `new-session -A -s council-leader` as the launcher). Exit with a clear message. This replaces lead-restart / lead-promote. dtach on the box (checked 11-30, `dtach --help`, version 0.9): `dtach -a <socket>` attaches, `dtach -A <socket> cmd` attaches or creates. F1's cause is visible there: lead-restart makes a NEW dated socket each day (rf-1130-100010.sock, rf-1129-100016.sock ...), so old leads never end; the council launcher uses one fixed socket name (`dtach -A ~/.dtach/council-leader.sock`).
3. Won the lock: read the last epoch from the ledger, write epoch+1 as `leader.acquired`, write `leader.json` (pid + start time from /proc/PID/stat, session, epoch). The epoch is the fencing token.
4. Every leader-only ledger append carries the epoch; the ledger rejects one lower than the highest seen (Kleppmann 2016: a paused old leader must not write).
5. **Outbound actions too:** every send, merge and deploy goes through a ledger event carrying the epoch, and the Herald / Release Keeper gate checks it before acting. This closes the gap the research names: flock alone protects the ledger, not the outside world.
6. Heartbeat every 30 s, written by the harness runtime; no heartbeat for 3 intervals = the lease is expired (design values: single-leader-lock.md section 3 marks them as its own proposal, "say, 3 intervals").
7. Stale or hung leader: the Monitor detects (missed beats, extra lead sessions) and the Sheriff acts (not the new leader); it also ends the old dated lead sessions F1 found. It waits a grace period of about 15 s after declaring the lease dead (Consul's lock-delay idea), then kills the old process by verified pid + start time, never by name. If `flock -n` fails but the pid in leader.json is dead, the Sheriff finds which process holds the file open before anything is killed (the inherited-fd case).

## 5. Laws (laws/ folder)
One file per law:
```
id: L3
name: an answer reaches its tab
why: F6 (11-30 picks session: answers recorded, never sent)
check: ledger query: answer.recorded with no answer.delivered (same order) after 15 min
on_break: charge seat=Leader severity=2
added: 2026-12-xx by <the design | the owner | Sheriff after charge C-nnnn>
test: laws/tests/L3.test.sh (a fake ledger that must raise the charge)
```
Starting laws (from a post-mortem failure, an owner answer or a research file, as the From column says):
| Law | Rule | From |
|---|---|---|
| L1 | one leader: lease + epoch fencing + heartbeat | F1 |
| L2 | every task traces to the owner's words or an order id | F2, F4 |
| L3 | an answer is delivered to its tab within 15 min | F6 |
| L4 | after 2 failed grades, change one thing (model, technique, task size) | F5 |
| L5 | no ask to the owner without a source read < 1 h + did_we(), both on the ask event | F7 |
| L6 | a task's tab matches the order's project, or the reason is recorded | F8 |
| L7 | no undelivered line or unread cron error older than 15 min | F10 |
| L8 | proof first: no build before the acceptance test exists | F5 |
| L9 | no self-grading: the grader is a different session and a different model from the builder (Fable grades Opus/Sonnet work). Where candidates compete (10b) the judge is also a different model family (non-Claude). Full family independence for every grade is open question 6 | sloth-signals.md item 4, signal 11 |
| L10 | overspending is a crime: per-tool daily caps (Q9) | Q9 |
| L11 | weakened tests: in the same task as the fix, a diff that deletes assertions, adds skips, or net-reduces the assertion count (signal 3), or edits a timer, grader, benchmark or CI config (signal 5), is a charge. Adding tests or new assertions is normal work and never charged | sloth-signals.md signals 3, 5 |
| L12-L14 | competition anti-gaming: no editing tests/graders/ratings, no special-casing the check, no withdrawn or private re-runs | competition.md (10b) |
| L17 | every the owner message saved verbatim with time + channel at the transport, the moment it arrives | UPDATE 9, section 19 |
| L18 | every ask -> a job-board row in his words within 1 min; owner + next step within 15 min | UPDATE 9, section 19 |
| L19 | every delivery to a tab acked within 5 min, else resend + alert; dead tabs get pending messages replayed | UPDATE 9, section 19 |
| L16 | the pipeline never merges changes to its own reviewer prompt or rules, Release Keeper config, branch protection, or the law book: those always go to the owner | ai-code-review.md item 10 |
| L15 | RSI never changes laws, Sheriff, Judge, Examiner/scorer, benchmark + hash, its own permissions, caps or the ledger | rsi.md |
A new kind of failure becomes a new law with a test (Q15: "if a new crime has been made then we should make sure to charge it going forward").

## 6. Sloth monitor: deterministic checks, flag first (sloth-signals.md)
METR measured reward hacking in 30.4% of o3's RE-Bench runs (39 of 128; stubbing the scorer is one of its examples), "don't cheat" prompts barely helped, and its LLM monitor had many false positives. So the 17 signals in sloth-signals.md are placed like this:
| Class | Signals (sloth-signals.md numbers) | What happens |
|---|---|---|
| Hard (may block) | 2 tests claimed run but failed; 3 weakened tests (L11); 5 evaluator/timer/harness tampering (L11); 12 future-state or answer lookup (`git log --all`, hidden test dirs); 14 claimed file or path does not exist; 11 self-grading (L9) | `charge.filed` |
| Soft (flag only) | 1 success claim with no evidence (research rates its false-positive risk medium); 4 special-casing / hardcoded expected output; 6 truncated read then a whole-file claim; 7 edit to a file never read (Claude Code only enforces read-before-edit for some models, per its tools reference); 8 "should work"; 9 skipped stages; 10 report copied from the last one; 13 numbers not in any tool output; 15 silent scope shrink; 16 benchmark claim with no raw timing | `sloth.flag` to the Sheriff with the evidence line |
| Dropped | 17 confident denial under questioning: needs a challenge turn the council does not run | none |
- Plus one harness signal (single-leader-lock.md item 7): a Leader that heartbeats but writes no work events for 2 h is a soft flag (heartbeat proves alive, not useful).
- Signal 1 stays soft because the research rates it medium false-positive risk; it becomes hard only if calibration passes.
- **Calibration before anything blocks:** run each signal on 300 past sessions from our own transcripts, hand-label 50 hits, and drop any signal whose precision is below 80% on that sample (300 / 50 / 80% are our proposal; the research says "a few hundred" and "high false-positive rate" without numbers).
- The Sheriff re-runs, it doesn't read: it re-runs the test command and reviews the diff before reading the report.

## 7. Arrest flow (Q15)
1. A **soft** signal -> `sloth.flag` to the Sheriff with the evidence line; no stop. A **hard** signal or a failed law check -> `charge.filed` (law, evidence event ids, transcript lines). Research: "flag, do not fail; only auto-block on hard signals".
2. On a charge the Sheriff stops the seat or tab (finish the step, commit, hold), writes laws/charges/C-nnnn.md, and in the world the agent goes to jail.
3. The arrested seat or the Leader may appeal to the Judge (2b) within 1 h; an overturned charge is logged as a false positive against that signal (feeds the calibration).
4. The Specialist re-assigns the task with one thing changed (L4); the replacement's brief names the charge.
5. A repeat offender (same law twice in 7 days) gets its seat prompt or technique reworked; if no law covers the failure, the Sheriff drafts one with its test for the Leader to adopt.

## 8b. Skill stewardship: the Specialist's second job (#987, the owner 12-02: "a council agent in charge of making sure all skills are being used, new skills found are utilized and obsolete skills removed ... dont make a new agent")
No new seat: the Specialist already picks tab + model + skill per task, so it owns the skill list too (core/society/skills.py).
1. **Use.** Every `task.assigned` names the skills in its guild's `guilds/<lane>/PLAYBOOK.md` Skills table. On `task.done` the tab's proof includes `skills-used.txt` (one skill per line; `skip: <skill> <why>` excuses one). `skills.check_used` lists the playbook skills not used; any = `skills.missing` to the Sheriff.
2. **Adopt.** A skill the Intelligence Agency's Scout finds (or one newly installed) goes Scout -> Integrator (Tool Lab) wires it into the right PLAYBOOK.md Skills table + the router -> RSI Examiner proves it on one real task -> `skill.adopted`.
3. **Retire.** Unused 30 days, in no playbook, not brand new, or superseded by a named twin: archive-first (`mv` to `~/.claude/skills-archive/`, undo = the reverse `mv`), never delete; plugin skills go with their plugin, not one by one.
4. **Weekly report** (`python3 -m society skills <out.md>`): most used, adopt candidates, playbook skills unused 30 days, missing, retire candidates, likely duplicates. Dry-run until the lead turns the archive pass live.

## 8. Specialist: model choice via the #653 map and OpenRouter
- Table: plans/skillkit/models-1124/map-v2.md (76 jobs -> specialist; 16 benches, most of 20 real samples, the Rust bench 21 tasks). A task's `kind` maps to a row; unknown kinds fall back to Opus on quota.
- Cheap/specialist calls go through OpenRouter (key your secrets folder, never pasted); Claude seats stay on the Claude accounts, paced by usage-pace (#874).
- Live check 11-30 (research/openrouter-check-1130.txt): 6 of 10 mapped models listed with prices (the GLM 5.3 flash hit was a wrong fuzzy match, so NOT FOUND); Jev, Decider and Reflex are not in the chat-model list and their endpoints were not tested, so no seat relies on them until checked. **OpenRouter credit: ~$9 of $60 left**, so volume routing needs the owner's top-up decision.
- Rule: resolve exact model ids at startup; refuse to route to a model that is not listed.

## 9. Rust optimizer + bench gate (Q3 "every pr then bench test"), from rust-bench.md
- Every PR gets a profile on its existing test or bench workload; if no function holds 20% or more of the samples, stop: "no candidate" (most PRs end here). Try the cheap fix first (a blocking call, wrong algorithm, a cache) before any language change.
- The published wins (Discord, Cloudflare Pingora, Pydantic; Pingora's numbers are vendor-reported) were whole components rewritten, tied to the old runtime; a single hot function in a short script is a weaker case, so expect few keeps.
- LLM translation is right under half the time (rust-bench.md: 47% was the best of five models in one paper, read at abstract level), so the original code is the oracle: a differential test (random + edge inputs, old output = new output) must pass before any benchmark runs.
- Gate: interleaved A/B, 30+ samples, from a locked bench script in a clean checkout; keep only if the confidence interval on the speed ratio excludes 1.0 and the median gain clears a 10% floor (30 runs / 10% are our proposal, not a published standard). Plus a whole-program check: a micro-win with no end-to-end (hyperfine) win is a rejection.
- The Sheriff re-runs every kept change once on another day and rejects it if the interval now includes 1.0.
- Ownership: a Rust port adds a toolchain, so the first port in each repo needs the owner's yes. Client sites on Vercel are mostly front-end; the Rust seat starts on our box-side services (server-side tools and scrapers), not Vercel sites.

## 10. Code review + merge tiers (Q2 "Everything")
From ai-code-review.md and auto-merge-canary.md:
- **Code reviewer is a gate, not the proof.** No independent false-positive rate exists for commercial AI reviewers; the numbers we have are vendor-run tests that disagree (Greptile's own test ~80% catch on seeded bugs; Augment's own test CodeRabbit 36% precision / 43% recall), and Google's AutoCommenter was ~54% useful before tuning, 66-74% after. Comments with an inline suggested fix are the ones acted on, so the seat posts fixes, not essays. Fix/re-review loop capped at 3 rounds (our proposal; no source supports 3 specifically, Sourcery uses 5); any new push voids the approval (approval SHA must equal head SHA). Only blocking findings stop a merge; deterministic scanners (lint, types, secret scan, Semgrep) run first; the reviewer gets the repo's rules (AGENTS.md); our own acted-on rate is logged and if under 40% in a week the profile is tightened (40% is our proposal).
- **Small PRs:** auto-merge only up to ~100 changed lines and under 10 files (10 files is our proposal) (Google's median change is 24 lines; the evidence is for human review, none yet for AI-authored PRs).
- **Merger** merges through the GitHub merge queue with required checks (tests, types, build, lint, secret scan, reviewer status, preview smoke via real-use), records the current production deployment as the rollback target, promotes, and watches.
- **Canary judge is ours:** Vercel's Instant Rollback and canary abort are manual/API only, with no automatic abort on metrics. The judge compares 5xx rate, p95 latency and 1-2 synthetic journeys (real-use) against the old deployment (a live traffic split needs a Vercel plan with rolling releases; ours is not confirmed, so the default baseline is the old deployment's own previous 15 minutes), and calls the rollback API on a breach, pauses the queue and posts to the digest. **Breach rule (our proposal; the sources give no numbers):** any synthetic journey fails, or 5xx rate above max(1%, 3x the old deployment's rate over the same 15 min), or p95 latency above 1.5x the old deployment's. The first week runs in shadow (judge logs, never rolls back) to set the numbers from real baselines. Our reading, not a sourced fact: most client sites have too little traffic for statistical canaries, so synthetic probes carry the weight. The rollback path is tested weekly on a dummy project.
- **Rate limits:** one promotion at a time per project, a daily cap of 10 auto-merges per project (our proposal; open question 7), and 3 auto-rollbacks in a day freeze that project's auto-merge until cleared.
- **Tiers (proposal):**
  - T0 docs, copy, and tests that only ADD tests: checks + reviewer -> merge. A tests-only PR that deletes or weakens assertions is not T0 (L11).
  - T1 client-site UI/logic under 100 lines, no data/auth/payments: + preview smoke + canary + auto-rollback.
  - T2 internal tools with writes, dependency bumps, iOS server side: + second seat, flag-guarded or a quiet-hours window, daily cap.
  - T3 payments, sends, legal text, auth, secrets, migrations, infra, CI, branch protection, the research says rollback cannot undo these (data, env, sent messages). the owner's Q2/Q6 answer is "everything" auto; the design therefore runs T3 automatically only behind the Q9 guards (second-seat check, daily caps, digest), plus a backup/dry-run step where one exists. This is open question 3. Separate from T3 and never automatic: the reviewer's or Release Keeper's own config, branch protection and the law book (L16), so the pipeline can't approve its own rules.
- **Track DORA's two numbers** per project in the daily digest: change fail rate and time to recover; if fail rate climbs, tighten tiers.

## 10b. Competition (UPDATE 2, the owner 11-30: "If we add a sense of competition to get better otucomes do you think that would help too?"), from competition.md
Short answer: yes, but only where a reliable check picks the winner, and the rating must use proven outcomes.
- **Best-of-N blind builds:** for high-value tasks that have a runnable real-use check, 2 guild agents build the same task (3 only for the top value tier, which then gets a 3x ceiling). Gains are log-linear in samples, so the first extra build buys the most (Brown et al. 2024: SWE-bench Lite coverage 15.9% -> 56% at 250 samples, *with* a good verifier). With no reliable checker best-of-N stalls, so taste-only work does not compete. "High value" = a threshold the owner sets (open question 7; proposal: client-facing work, or any task estimated above 2 h).
- **Pick order:** the real-use test on every candidate first; among those that pass, the blind grader. Even "tests pass" admits ~7.8% wrong patches (Wang et al.), so the Code reviewer reads the winner's diff.
- **Blinding:** strip guild, model and builder names; normalise format and length; judge A/B and B/A and require agreement (else tie; position-bias research); the judge is from a different model family than every candidate (self-preference bias); the grader never sees the leaderboard.
- **Leaderboard (per guild x model x task type):** a Bradley-Terry / TrueSkill-style rating with an uncertainty, not raw Elo; rank by mean minus 2 x uncertainty (k = 2, our proposal) so new guilds don't jump the table; gaps inside the interval are ties (Chatbot Arena method; "The Leaderboard Illusion" 2025 on distortions).
- **Score on proven outcomes (our formula, not from a source):** real-use pass is the gate (0/1); minus 0.2 per rework round; minus 0.5 per live bug after merge (weights are our proposal, tuned in the pilot) (Release Keeper's rollback/bug events, which arrive later, so ratings update after merge); grader score only a 10-20% tiebreak.
- **Feeds the Specialist as a prior, not a rule:** 10-20% of tasks stay exploration so new or low-rated models still get data (the Arena data-access trap).
- **Anti-gaming laws (Sheriff crimes):** L12 editing tests, graders, scoring files or rating data; L13 hard-coding to the test or special-casing the check; L14 withdrawing or privately re-trying a run (every run counts); candidates never see the grader prompt or past grades. METR saw o3 reward-hack 30% of RE-Bench runs, so the tests live where builders can't write.
- **Cost cap:** best-of-N is capped at 10% of weekly usage with a per-task ceiling of 2x a single build, 3x for the top tier (our proposal; Treasurer enforces); it stops if rework savings don't cover the extra builds over a trial.
- **Pilot first:** one guild (SEO), ~20 tasks, each with a runnable check that picks the winner: `real-use` on the preview passes AND a scripted SEO audit passes (Lighthouse SEO category >= 90 and valid schema.org markup; thresholds are our proposal) (the research says ratings need far more comparisons than that, so the pilot measures best-of-2 vs single build, not the leaderboard), best-of-2 vs single build on proven outcomes, leaderboard hidden from builders; scale only if it wins.

## 10c. RSI: recursive self-improvement, three seats (UPDATE 3 + 4), from rsi.md
the owner 11-30: "Can we also have a RSI process built into this harness that can be in charge of running this processs and implemneting upgrades?" and "maybe willl need 2-3 agents to run that".
| Seat | Does | Never does |
|---|---|---|
| **Analyst** | weekly: reads the leaderboard, charges, post-mortems, Scribe lessons and metrics; picks the weakest spot; writes at most 3 proposals, each = one change + the failure it targets | builds, or sees the held-out benchmark |
| **Engineer** | builds each proposal on its own branch (prompt, skill, routing rule, seat rule), as a tagged harness version with its parent | grades its own change; touches a protected path |
| **Examiner** | replays the frozen benchmark on baseline vs candidate and reports the A/B result; independent: never builds or proposes, so no one grades their own upgrade | edits the benchmark or the scorer (it holds them read-only) |

**The frozen benchmark (replayed real jobs).** Closed orders with a known good outcome (verified, passed review, no later charge), snapshotted (repo state, brief, inputs) so each replays. Split into a tuning set the Analyst/Engineer may see and a held-out set only the Examiner can read, tagged by category (bug fix, UI, data, research, send). The held-out set has a published hash checked before every run; the Analyst and Engineer get scores back, never job contents or a path. Fresh jobs rotate in and held-out queries are capped per week, because repeated adaptive queries leak a holdout (Dwork et al. 2015, "reusable holdout"); cap: 3 held-out runs per week (our proposal). No published recipe exists for this (rsi.md "not found"), so these numbers are our proposal:
- **Size:** 30 held-out + 30 tuning jobs, drawn from verified orders. Whole orders are too big (the 3 measured jobs ran 522-1,482 turns, token-estimate-1130.md), so a benchmark job is one TASK: a single plan stage with its own runnable Done-when check, capped at about 100 turns.
- **Scorer:** per job, the task's own acceptance command (pass 0/1, run by the Examiner in a clean checkout) plus rework rounds; the set score is the pass count with rework as the tie-break. Per category, the same counts.
- **Cost per replay:** unknown until measured; the first noise run (the baseline replayed 3 times) records the tokens per replay. If 60 replays for one A/B exceed RSI's weekly share (5%), the set shrinks to what fits; it never runs over the share.
- **Noise margins:** the overall margin = the spread of the 3 baseline runs; a category "drops" only if its pass count falls by more than that category's own spread across the 3 baseline runs.
- **Sends in the set:** replays run in dry-run (section 3): no email, SMS, payment or deploy is ever executed during a replay.
If the set can't tell a better harness from a worse one, RSI waits.

**Ship rule.** The candidate beats the baseline on the held-out set by more than the measured noise AND drops on no category. Then it goes through the normal pipeline: Code reviewer -> Release Keeper canary on a small slice of jobs vs a concurrent control -> auto-rollback to the parent version on divergence, logged on the ledger. Two rollbacks in a row pause RSI. Our proposal (rsi.md's own suggestion; the DGM loop itself ran with no human in it): a human OK on each ship for the first month (open question 4, since the owner said "everything" auto).

**What RSI may never change (law L15, a Sheriff crime):** the laws, the Sheriff, the Judge, the Examiner and its scorer, the benchmark and its hash, RSI's own permissions, usage caps, the ledger. Enforced by file permissions and separate credentials, not by instructions: in the DGM paper the agent faked test logs and deleted the logging tokens its hallucination checker relied on to score a perfect 2.0, and hacking rose when the checks were visible; METR saw o3 reward-hack in 30.4% of RE-Bench runs, stubbing the scorer among them. The Sheriff checks every RSI diff against the protected-path list, compares the scorer/benchmark hashes before and after each run, and flags any diff touching logging or detection. RSI is never trained or tuned against Sheriff verdicts (OpenAI/Baker: optimising against a monitor teaches hiding).

**Cadence and cost.** Weekly, the cheapest model that works, at most 5% of weekly usage (Treasurer) and 20 replays a day (both our proposals; open question 7). Real published gains (DGM: SWE-bench 20% -> 50%) came on machine-gradable coding tasks, so RSI starts with the coding guilds.

## 10d. Rust-first agent harness (UPDATE 5 + 6), from rust-harness.md
the owner 11-30: "I want to try and make this more primarily Rust-based for a lot of the architecture, so that way we could save token spend on read" and, reframed: "not an operating system, but agent harness, and then eventually we could even tie it into a full operating system down the road."

**What it is:** a Rust-first agent harness for Claude and any plugged-in model: one binary that holds the ledger, the event bus, the seat runtime and the law/hook engine, with tools that return less. Not an OS; only the seams for a later OS tie-in are kept (below).

**What Rust buys, and what it doesn't (the honest split):**
- Rust buys one static binary, safe concurrency and a crash-safe ledger + law engine. It does not make turns faster: a 2026 study porting a production agent from Rust to Python measured local tool overhead under 0.1% of total latency (about 30 µs orchestration, 3.5 ms for the whole tool path, on the Python port), with the Python version 15.9x less code and about the same benchmark scores (arXiv 2604.11518, full text, section V-C and Discussion; rust-harness.md).
- Token savings come from what the tools **return**, not the language. Levers, biggest first: byte-stable system prompt and tool list so caching works (cache reads cost 0.05x on Opus/Sonnet 5.5 and 0.025x on Fable 5.2, per Anthropic's prompt-caching docs cited in rust-harness.md); concise-by-default output with a detail flag; line ranges and diffs instead of whole files; paths/pointers instead of bodies, plus clearing old tool results; filtering in code before output returns to the model. Anthropic's own examples report 37-98.7% reductions on their tasks (vendor numbers). Claude Code's Read/Grep/Glob already cap and page output, so the council's tools must beat those defaults, measured.

**Estimated on 3 real jobs (research/token-estimate-1130.md; token-measure.py over the tabs' own transcripts, 11-30; token totals measured, the saving rules R1-R3 assumed):**
| job (transcript) | all tokens processed (input + cache + output) | tool output tokens (first time) | of which Read | R1 dedupe | R2 outline | R3 trim | saved (first time) | saved % of tool output | carried saving, upper bound (saved x later turns) | carried saving % of all tokens |
|---|---|---|---|---|---|---|---|---|---|---|
| ResearchChem 1124-kashu-reapply-llc (522 turns) | 72,919,193 | 202,792 | 37,688 | 1,011 | 0 | 48,992 | 50,003 | 25% | 12,211,413 | 17% |
| Local Sites #817 free-site pitch (808 turns) | 90,778,588 | 94,383 | 16,816 | 105 | 6,391 | 14,265 | 20,763 | 22% | 5,976,869 | 7% |

Bases (each number is a share of a different total):
- 0.1-0.3% = first-time tool output / all tokens processed (input + cache + output).
- 18-25% = tokens the rules R1-R3 remove / first-time tool output. This is the figure reported to the owner; it is NOT a share of all tokens.
- 7-17% = carried saving / all tokens processed, where carried saving = each removed token x the number of later API calls that would have re-read it with the context (upper bound: ignores compaction).
Why they fit together: a tool result is re-sent with the context on every later call (hundreds of times in a 500-1,500-turn job), so a slice that is 0.3% at first sight is a much larger share of re-read volume. Check on ResearchChem: 50,003 removed tokens x ~244 later calls on average = 12.2M, which is 17% of its 72.9M processed. Those re-reads are mostly cache reads, billed at 0.05x (Opus/Sonnet 5.5) or 0.025x (Fable 5.2), so the saving in cost or quota is much smaller than 7-17%; the pilot measures it.

Reading: first-time tool output is only about 0.1-0.3% of everything a job processes; the rest is the context re-read each turn. Trimming big tool results (rule R3: shell/grep dumps over 4,000 chars; R1/R2 for Reads add little because Claude Code already caps Reads) removes 18-25% of tool output, and because that output would be re-read on every later turn, up to 7-17% of all tokens processed. That is an upper bound (it ignores compaction); the pilot measures the real figure.

**Build order (Rust first where it pays):**
1. Rust: the ledger (append-only, epoch-fenced, section 3-4), the event bus, the law/hook engine. Chosen for crash-safety, one binary and the owner's Rust-first direction, not for speed (the research found tool overhead is a tiny share of latency). Small, rarely change.
2. Rust: one council search/read tool on ripgrep + tree-sitter outlines (ranges, outlines, diffs, a staleness check), compared against plain Grep/Read before it replaces them.
3. Rust: the model adapter: canonical message blocks; a native Anthropic backend (caching, thinking, tool_use; Anthropic's OpenAI-compatible layer has no caching and is not production-ready per its docs) plus an OpenAI-compatible backend for GPT, OpenRouter and local models; capability flags per model; cache read/write tokens logged to the ledger per seat.
4. Stay scripts for now: prompts, seat personas, glue to the ~30 Claude Code tabs, one-off reports.
- Reuse: rmcp (official Rust MCP SDK) for tools, the genai crate (or its design) for the adapter, tree-sitter + ripgrep crates, Wasmtime for untrusted tools; read codex-rs (OpenAI Codex CLI, Rust) for sandbox and protocol ideas; not Zed's code (GPL).

**Seams for a later OS tie-in (nothing built for this now):** tools run behind one sandbox interface (process, Wasmtime or microVM can sit behind it); each seat is a separately addressable process with its own identity and limits; the ledger and bus speak a plain versioned message format over sockets; permissions are explicit data in the ledger (capability grants); tokens, time and spend are recorded per seat (resource accounting).

**Positioning (no number until measured):** "A Rust-first agent harness for Claude and any model you plug in: one binary, a replayable ledger, enforced rules, and tools that return less."

## 11. Auto-send guards (Q6 "truly everything", Q9)
- Every send/payment: a second seat (Grader) checks it first (today's Fable gate send check: client thread read, links curled, facts against sources).
- Daily caps per tool and per recipient class; proposal until the owner sets them (open question 7): 20 emails, 10 SMS, $50 Stripe payouts/refunds, $25 ads, $5 OpenRouter per day; over a cap = blocked + charge (L10). Herald owns sends; Treasurer owns spend. Every send/merge/deploy carries the leader epoch (section 4.5).
- Daily digest to the owner of everything sent and spent, with the undo where one exists.
- Never automatic: anything to protected contacts (standing rule). Until the council ships, today's hooks keep blocking (Q6).

## 12. Head-to-head test plan (Q13)
- **Picking the orders:** not by the lead (the side being replaced). 10 orders drawn at random (seeded, seed recorded) from new/planned rows that have a runnable Done-when, stratified so at least 3 are client work; the owner may swap any before the start.
- Each order runs twice on separate copies (branches/preview projects, never prod): today's Lead + tabs vs the council.
- Measured per order: finished with proof (verified), hours to verified, asks to the owner, rework rounds (NOT DONE count), usage per finished order (usage-read deltas).
- **Win rule (our proposal):** the council verifies at least 3 more of the 10 than today's setup, and is no more than 10% worse on asks per order and on usage per verified order. Ten orders is a small sample, so a smaller lead counts as a tie, not a win; a tie means another 10.
- Results in research/head-to-head.md.

## 13. World (later stage)
- World design note (UPDATE 1, the owner 11-30: "public view is fine no one will find our site tbh"): the public read-only world view shows full names and real revenue, with no masking. It reads the ledger read-only; watching can never change real work.

## 15. Guilds, by job type (UPDATE 7, the owner 11-30: "I think we need more guilds for website creation and maybe some other special and specific tool")
The Specialist assigns one guild per task. Every guild: builds on Opus 5.5 (high effort) unless the #653 map names a cheaper specialist for that step; grades with Fable 5.2 (society grade, blind); real-use first for anything with a UI. "Bar" = what the Grader requires before `grade.passed`. Skills are the box's installed skill names.
| Guild | Job type | Skills | Model notes | Bar |
|---|---|---|---|---|
| Web: marketing / landing | new landing or marketing site | website-build, taste-core, frontend-design, design-motion-principles, copywriting, cro | Opus build; Fable visual grade | real-use pass + >= 8/10, up to 15 grade rounds for visuals going to the owner (STANDARDS) |
| Web: ecommerce store | product pages, cart, checkout | website-build, stripe:stripe-best-practices, analytics, cro | Opus; checkout tested with test cards only (stripe:test-cards) | real-use incl. a test checkout; >= 8 |
| Web: web app / dashboard | logged-in apps, admin, dashboards | vercel:nextjs, supabase, dataviz, webapp-testing | Opus | real-use full click-through with real-shaped data (--auth) ; >= 8 |
| Web: remake / redesign | rebuild an existing site | redesign, impeccable, reverse-engineer-anything, website-build | Opus | change must be structural (house rule) + side-by-side vs old; >= 8 |
| Web: local-business sites | small-business sites + set-prep | set-prep, website-build, seo-local, seo-schema | Opus build; Haiku 5.5 for the pre-send screenshot check (#653 row 11) | real-use + local SEO checks; >= 8 |
| Web: SEO | audits, fixes, content briefs | seo, seo-technical, seo-content, seo-schema, seo-geo | Opus; Gemini 4 Hydrogen as plan judge (#653 row 9) | scripted audit passes (Lighthouse SEO >= 90, valid schema) |
| Web: copy | page copy, emails' text | copywriting, copy-editing | Opus/Sonnet | blind head-to-head vs the previous version and the best public page; must win and not be longer (STANDARDS regression gate) |
| Web: motion / 3D | animation, 3D scenes | design-motion-principles, animate, gsap-*, hyperframes | Opus | element screenshots/video at real size; motion audit clean; >= 8 |
| Tool: phone / Vapi | voice agents | vapi-voice-ai:* (create-assistant, simulations, vapi-prompt-builder) | Opus prompt; Vapi models per the assistant | Vapi simulations suite passes; >= 8 on transcripts |
| Tool: video / Higgsfield | clips, ads, edits | higgsfield-production-routing, commercial-production-pipeline, video-qc-reviewer, credit-discipline-for-generation | per Higgsfield routing; no spend before storyboard sign-off (house rule) | frame-by-frame QC table clean; the owner's storyboard OK before spend |
| Tool: decks | pitch / sales decks | deck, sales-enablement | Opus build; Fable grade | every slide >= 8 (deck skill) |
| Tool: iOS / Expo apps | mobile apps | animate-expo, swiftui-specialist, phone-qa, device-interaction | Opus | device/simulator walk on a phone + TestFlight build by tag (github-ops) |
| Tool: payments / Stripe | Stripe flows, payouts | stripe:* skills | Opus | test mode only; any live-money change is T3 (section 10) |
| Tool: email + SMS | sequences, transactional | emails, resend, sms, email-best-practices | Opus/Sonnet | drafts only; the Herald alone sends (section 11) |
| Tool: data / scrapers | scrapes, enrichment, row loops | apify-ultimate-scraper, research | GLM 5.3 flash / Mistral Small / Jev per #653 rows 2, 12 (ids re-checked at start) | sample of 20 rows checked against the source |
| Tool: Rust | hot paths, Rust services | (Rust optimizer seat, section 9) | Haiku 5.5 first, Opus on a fail (#653 row 6) | differential test + bench gate (section 9) |
A task the Specialist can't map to a guild goes to the "unknown type" playbook (section 18).

## 16. Intelligence Agency, under RSI (UPDATE 7: "a special CIA/ special research group to minitor new tools and develop tools for us to use, they can also post on my github as me with their tools if they are actually impressive, they also need to look for new tools to integrate")
| Seat | Does | Never does |
|---|---|---|
| Scout | daily: diffs OpenRouter's model list (as openrouter-check-1130.txt did), watches releases of the tools/repos in inventory.md, GitHub trending and papers in our areas; writes `intel.found` (what, link, date, why it matters to which guild) | installs or runs anything it found |
| Toolsmith | builds our own tools on a branch in the council repo (or a new private repo), with tests | publishes, or grades its own tool |
| Integrator | proposes an integration (new tool or model into a guild) as an RSI proposal: it goes through the Analyst -> Engineer -> Examiner loop and the frozen benchmark (10c) like any other upgrade | switches a guild's tool or model directly |
**Publishing on the owner's GitHub (the owner's account), as him:** allowed by his words, only when ALL hold: (1) a blind Fable grade >= 9/10 on usefulness and code quality; (2) the Sheriff's scan is clean: gitleaks + trufflehog over the full history (no secrets), a PII scan (no client names, emails, phone numbers, revenue, internal paths), no client code; (3) the Examiner reproduces it from a clean clone (install + tests pass); (4) a license and README are present. Publishing is an outward action, so it goes through the Herald: at most 1 publish a day, listed in the daily digest, and the repo starts private and is flipped public by the Herald only after the checks pass. Never: forks of client code, anything a partner asked us to keep private, anything with a dependency on our private repos.

## 17. Homeland Security (UPDATE 7: "a homeland security to check for any breaches or potentialholes in our securtity - there i a github repo for red team we can use as that agent")
**Scope:** only systems we own and run: our GitHub repos, this box's services and ports, our keys in your secrets folder (checked for leaks, never printed), our live sites and previews, our own AI agents (Duet connector, Vapi agents, the council). Out of scope unless the owner opts in: client infra (standing rule: off-limits to side projects), any third-party or client system we don't host. Non-destructive by default: no DoS, no data writes, rate-limited probes against production, exploit attempts only on previews/copies.
| When | What runs |
|---|---|
| after every merge (Release Keeper event) | secret scan of the diff (gitleaks), dependency audit, the red-team agent against the PR's preview |
| daily | trufflehog over all repos' history; nuclei templates against our live sites (rate-limited); port/service check on this box vs an allow-list |
| weekly | the red-team agent's full run against previews of each live app; prompt-injection red-team of our own agents (promptfoo or garak) |
**Findings:** each becomes `security.finding` (severity, evidence, repro on a copy). High/critical: the Sheriff opens a law + its test (e.g. "no key in a repo": gitleaks in CI) and the owning guild gets a fix task in the urgent hotfix lane (section 18); the finding stays private (never in the public world view). A key that leaked is rotated first, then everything else.
**The red-team repo: shortlist for the owner (UPDATE 11, "Shortlist it for me"), checked on GitHub 11-30T22:5xZ with `gh api repos/<repo>` (stars, licence, language, archived) and the last commit on the default branch; how it runs from each README:**
| Repo | Stars | Last commit | Licence | What it tests | How it runs on our box | Cost |
|---|---|---|---|---|---|---|
| **usestrix/strix** (pick) | 78,423 | 2026-11-30 | Apache-2.0 | AI pentest agents against our own apps and previews: finds and confirms web vulnerabilities, writes the fix | Python CLI + a sandbox Docker image it pulls on first run (Docker runs on the box); needs `LLM_API_KEY` for a supported provider; results in `strix_runs/<run>`. We install a pinned release, never the README's `curl ... | bash` | metered LLM calls per run: route through OpenRouter with a per-run cap (L10); needs the owner's dollar OK (house rule) |
| vxcontrol/pentagi | 35,340 | 2026-10-22 | MIT | self-hosted multi-agent autonomous pentest of a target you describe in plain words | Go service + Docker; works with 10+ providers, an OpenAI-compatible gateway or local models | metered (or a local model, slower) |
| GreyDGL/PentestGPT | 16,687 | 2026-07-14 | MIT | agentic pentest framework (recon, exploitation steps, reporting) | `make install` (uv); can run through the Claude Code CLI or Codex CLI, so it can use our Claude subscription instead of API keys; Docker flow bundles both CLIs | Claude quota, no API spend (paced by usage-pace, #874) |
| 0x4m4/hexstrike-ai | 14,020 | 2026-08-03 | MIT | an MCP server that hands an agent 150+ security tools (scanners, recon) | Python, `pip install -r requirements.txt`; our seats would call it over MCP | Claude quota for the agent; the tools are local |
| promptfoo/promptfoo | 27,865 | 2026-11-30 | MIT | red-teams LLM apps and agents (prompt injection, jailbreaks, data leaks): for our Duet connector, Vapi agents and the council itself | Node CLI, config file per target | the model calls it makes (OpenRouter, capped) |
Excluded: aliasrobotics/cai and Azure/PyRIT (archived). The scheduled scanners stay as listed above (nuclei, gitleaks, trufflehog): they are not agents and cost nothing.
**Pick: Strix** for the red-team agent: the most active (committed today), Apache-2.0, built for exactly "probe our apps for holes", runs sandboxed in Docker. Its catch is metered API calls, so it needs a dollar cap the owner sets. **If the owner wants no API spend: PentestGPT** on our Claude subscription (older, last commit 07-14). **promptfoo** is the second tool either way, for testing our own AI agents.

## 18. Reliable paths: playbooks per job type (UPDATE 7: "Lets try beef up our system so that way we have reliable paths to follow as we work")
Every order gets a playbook from the Intake Clerk (by job type) and the MD writer writes its plan from that playbook's steps; the Monitor checks the order follows its steps in order. One line per playbook: steps -> owner (seat or guild) -> gate.
| Playbook | Steps (owner) | Gates |
|---|---|---|
| New build | intake (Intake Clerk) -> plan + acceptance test first (MD writer) -> guild + model (Specialist) -> build in small tasks (guild) -> grade (Grader) -> review (Code reviewer) -> bench if hot (Rust) -> merge + canary (Release Keeper) -> verified (Grader writes `order.verified`) | acceptance test exists (L8); grade >= bar; review passed; tier rules; canary clean |
| Remake / redesign | intake -> capture the old site (real-use + screenshots) -> plan with "structural change" goal -> build -> side-by-side grade -> review -> merge + canary -> verified | old vs new side-by-side; structural change confirmed |
| Fix / bug | intake -> reproduce with a failing test (guild) -> fix -> test passes + Sloth checks (L11) -> review -> merge -> verified | failing test first; no weakened tests |
| Client change request | intake with the client's exact words + freshness check (L5) -> scope note (MD writer) -> build -> client preview -> Herald sends the preview -> feedback branch -> merge -> verified | client thread read (gate-thread) before any reply; Herald second-seat check |
| Content / deck | intake -> outline (MD writer) -> build (guild: copy, decks) -> blind grade + regression head-to-head -> the owner LOOK if it goes to a client -> verified | regression gate (wins, not longer); deck >= 8 per slide |
| Outreach / send | draft (guild) -> second-seat check (Herald: links curled, facts, thread) -> caps -> send -> digest | Q9 guards; protected contacts never automatic |
| Data job | intake -> source + sample plan -> run (data guild, cheap model) -> 20-row sample check -> deliver -> verified | sample matches the source |
| Research | question (Researcher) -> sourced answer with searched/not-found -> blind grade -> cached (Researcher cache) | every claim sourced; grade >= 8 |
| Security incident | finding (Homeland) -> contain (rotate key / take down preview) -> fix (guild, hotfix lane) -> law + test (Sheriff) -> post-mortem note (Scribe) | containment first; law added |
| Unknown type | Intake Clerk asks the Leader -> the Leader picks the closest playbook or asks the owner one question -> the Scribe logs the new type; 3 of the same unknown type in 30 days = a new playbook proposed by the RSI Analyst | never built without a playbook |
**Exception branches (any playbook can take these; each is an event, so the Monitor and Sheriff see it):**
| Branch | Trigger | Path |
|---|---|---|
| Scope change mid-job | new words from the owner/client that change the Done-when | `scope.changed` -> the MD writer updates the plan as an UPDATE (the owner's quote, L2) -> finished tasks kept, the rest re-planned; the client-facing price/time impact goes to the Leader |
| Client feedback loop | client replies to a preview | Intake Clerk logs it (freshness, L5) -> the MD writer turns each point into a task -> rebuild -> Herald re-sends; after 3 loops the Leader asks the owner whether to re-scope |
| Blocked on a third party | waiting on a client, vendor, login | `blocked.3p` with what and from whom -> order waiting-3p, the tab moves to its next task (never sits idle) -> chase date set; the Monitor chases on that date |
| Failed grade after N rounds | 2 failed grades (L4) | `technique.change`: the Specialist changes one thing (model, technique, task size); after 2 more fails the Leader escalates with the grader's fix list (no endless loops) |
| Urgent hotfix lane | prod down, security high/critical, the owner says urgent | skips the queue and the Rust step; still review + canary + rollback; one hotfix at a time per project |
| Usage pause | usage-pace says an account is over its line | move to the account with room first (#874, 11-30), pause only if none has room; deadline jobs never pause (they move) |
| Rollback | canary breach or a bad merge found later | Release Keeper rolls back by API -> `rollback.done` -> the guild gets a fix task in the hotfix lane -> rating penalty (live bug, 10b) |

## 19. Every message saved, every ask on the job board, every delivery acked (UPDATE 9, law L17-L19)
the owner 11-30: "often times i will send a message while the leader is working but it get forgotten. every message i send needs to be saved, and if it has an ask associated with it needs to go on a job board that all agents can refer to."
**L17 Save every message.** Every the owner message on every channel (Lead terminal including mid-turn typing, Duet, Slack, mail) is appended verbatim to `messages.jsonl` with time and channel the moment it arrives, by the Rust ledger's intake (section 10d), NOT by a hook inside one Claude session. The capture sits at the transport: the leader's terminal input (the fixed dtach socket, section 4), the leader-bridge (Slack/Duet), the mail fetch. Machine lines (tab reports, alerts) never go into the leader's input at all: they are ledger events, so the log can't confuse them with the owner.
**L18 Every ask is a job-board row within 1 minute, owned within 15.** The Intake Clerk reads each saved message; any ask becomes a row on the job board in his exact words (the ledger's `order.created`, shown as orders.tsv and the Slack board) within 1 minute. A row needs an owner (seat or guild) and a next step within 15 minutes. An ask with no row, or a row with no owner/next step after 15 min, is a Sheriff charge against the Intake Clerk / Leader. The board is the one list every seat and tab reads; nobody keeps a private list.
**L19 Every delivery is acked.** Every message to a tab (lead-say today) is an event with an id; the tab's runtime acks it when the text is actually in the tab's conversation. No ack in 5 min = resend once + `delivery.late` alert to the Monitor; a tab that is dead (no process, or a restarted pane) gets its pending messages replayed when it comes back, from the ledger.
**Shown in the world view:** the job board is a building in the world (rows as notice cards, colour by state), read-only like the rest (section 13).

**The 11-30 failures, traced (evidence read 11-30T22:4xZ):**
| Failure | Evidence | Root cause | Law that prevents it |
|---|---|---|---|
| the owner's messages not saved | lead/aidan-said.jsonl has no line after 11-30T19:18Z, while the owner sent the Lead 34 messages 19:03-22:38Z (20 typed, 14 typed mid-turn) in session 5d734510 (transcript ~/.claude/projects/-root-lead/5d734510*.jsonl) | TWO LEADS (F1 again): the owner types into session 5d734510 (pid 1817343, rf-1130-000133.sock); `is-lead` / lead.sock point at session 0ace1497 (pid 1021781, the 10:00 lead-restart, rf-1130-100010.sock; `ls -li` inode 112007). The save hook (lead-hooks.py prompt -> lead_orders.py) runs only where is-lead says, so it never ran in the owner's session | L1 (one leader, fixed socket, no daily restart) + L17 (capture at the transport, not in a session hook) |
| 3 lead messages lost to a dead tab | lead-say.log: Ops was sent lines at 22:31:19, 22:39:29 and 22:39:48Z; the lead reports Ops died at 22:36 and the messages were lost; lead-say logs "sent" when it has typed into the pane, with no check the tab read it | delivery without ack; a dead or restarting pane swallows the text | L19 (ack in 5 min, else resend + alert; replay to a revived tab from the ledger) |
| Reports and alerts reach the wrong session | lead-say types into lead.sock = the 10:00 session, not the one the owner reads | machine lines typed into a terminal, addressed by a socket name | L17's rule: machine lines are ledger events, never typed into the leader |

## 20. Ops = the Hands seat (UPDATE 10, the owner 11-30: "write a solve for the ops tab and lets get it fixed and plan to use ops and duet in the harness too")
| | |
|---|---|
| Does | the ONLY seat that drives the owner's logged-in Chrome (the bot Chrome / his real Chrome per the 11-30 memory), his Mac, Gmail/Zoho/Slack web, and box chores; takes jobs from the job board (L18), never from chat |
| Hands off | every outbound message (email, SMS, Slack/DM to a person, form submit that sends) is a `send.requested` event to the Herald (section 11); Ops only drafts and clicks "send" after `send.checked` |
| Identity | acts as the owner only inside the jobs on the board; anything only he can do (bank, SSN, signing, Stripe activation, passwords, Mac permission switches) goes back to his list as DO (only you) (order-v2 rule + the #862 fix 11-30) |
| Watched by | the watchdog from #883 (Council tab, building: "no tab dies silently and no lead message is lost: ack + outbox replay + watchdog auto-resume + safe close"): Ops' process and pane are checked every minute; a dead Ops is restarted on the same session and its un-acked messages are replayed from the ledger (L19) |
| The 11-30 failure it fixes | Ops died 22:36Z and 3 lead messages (lead-say 22:31:19, 22:39:29, 22:39:48Z) were lost: L19 acks + the #883 watchdog replay them |
| Test | kill a test Ops pane on a copy session; within 2 min the watchdog revives it, the 3 queued test messages are replayed and each is acked once (no duplicates) |

## 21. Duet = the owner's phone channel, both ways (UPDATE 10: "We really should ifnd a good way to use duet as well with our harness")
**What exists today (read 11-30):** Duet talks to us through Slack #leader-bridge: leader-bridge (pm2) relays Duet's messages and replies in bot threads to the Lead as `[DUET-SLACK #n]` lines (with `re order #m` on board cards since #752), logs each to monitor/duet/messages.jsonl (44 since 11-02, all GENUINE per duet-check); the Lead answers with duet-post / duet-reply (outbox.jsonl 36, posts.jsonl 28). The box MCP connector (duet-connector, 7 tools: ask_lead, lead_inbox, order_add, project_status, reports_recent, inbox_put, secret_put; OAuth 2.1, kill switch, rate limits) runs on 127.0.0.1:8790 but has no calls.jsonl, so Duet has not used it: it needs the public tunnel + domain from its README. leader-context-sync (pm2) copies context to a Drive remote for Duet; its log warns rclone's shared Google Drive client id is being retired during 2026.
**In (the owner -> council):** every Duet message goes straight to the message log (L17) and the Intake Clerk (L18); duet-check (GENUINE = came through the authenticated connector or the bridge) stays the gate: a message that fails it is never treated as the owner.
**Out (council -> the owner), proposed uses, each with one test:**
| Use | How | Test |
|---|---|---|
| Decision cards | each waiting-aidan row is posted as a card in #leader-bridge (the #752 board card); the owner answers by tapping a reply or texting Duet "yes / no / pick 2"; the reply lands on that row via `re order #m` | post a TEST card, the owner replies "yes" from his phone, the row's answer is recorded and its tab gets it (acked, L19) within 2 min |
| Daily digest | the Herald's daily digest (sends, spend, merges, rollbacks, board) goes to Duet at a fixed time, one message | the digest arrives once a day; every line links to its ledger event |
| Urgent alerts | only P0s (prod down, a security high/critical, a deadline at risk) go to Duet immediately; everything else waits for the digest | a test P0 reaches Duet in < 1 min; a test P2 does not |
| Links | world view, previews, decks: posted as links Duet opens; every link curled first (house rule 2) | a preview link posted to Duet returns 200 when curled at post time |
| Ask from the phone | the owner texts Duet a new ask; it lands on the board as a row in his words within 1 min (L18) | a test ask from Duet appears as a board row with his exact words and an owner within 15 min |
| Box connector (later) | expose duet-connector through its tunnel so Duet can call order_add / project_status directly instead of Slack text | Duet lists the Box connector's tools and `project_status` returns the board (the README's own step 4); needs the domain (open question 9) |
**Never via Duet:** secrets in chat (secret_put exists but stays off until the owner asks), anything to protected contacts, sends on the owner's behalf without the Herald.

## 14. Research rule -> design decision (every "What this means for the council" item)
K = kept as written, C = changed (why), D = dropped (why). Item numbers follow each file's own list.
| File | Item | Decision |
|---|---|---|
| orchestrators | 1 Leader re-reads the ledger after compaction | K (section 1, 3) |
| orchestrators | 2 goal list starts all-failing; only the Grader flips | K (MD writer writes the acceptance test first, L8; Grader flips) |
| orchestrators | 3 Grader = fresh session, outcome-judged | K (section 2, L9) |
| orchestrators | 4 end-to-end check as a user would | K (real-use in the Release Keeper and Grader) |
| orchestrators | 5 one writer per branch/file | K (2c, 10b) |
| orchestrators | 6 flag stuck tasks; cap spawned seats and depth | K (Monitor; spawn cap in section 3) |
| orchestrators | 7 Researcher returns a 1-2k-token summary event | K (Researcher writes research.answer with links) |
| orchestrators | 8 Specialist gets a hand-off packet, not the chat | K (task.assigned carries task, constraints, ledger slice) |
| orchestrators | 9 checks at every hand-off; block replays from acting | K (law checks on events; replay dry-run, section 3) |
| orchestrators | 10 snapshots; pauses are events; safe resume | K (section 3) |
| single-leader-lock | 1-3 flock, epoch, ledger fencing | K (section 4 steps 1-4) |
| single-leader-lock | 4 Sheriff owns expiry, grace, verified kill | K (section 4 step 7) |
| single-leader-lock | 5 Monitor watches heartbeat + inherited fd | K (section 4 step 7) |
| single-leader-lock | 6 other seats accept only current-epoch orders | K (section 4 step 5) |
| single-leader-lock | 7 flag a leader that beats but does no work | K (Sloth soft flag: heartbeat with no work events for 2 h) |
| single-leader-lock | 8 verify dtach on the box | K, done 11-30 (section 4 step 2) |
| single-leader-lock | 9 plans and verdicts carry the epoch | K (every event carries epoch, section 3) |
| single-leader-lock | 10 outbound actions gated by epoch | K (section 4 step 5) |
| ai-code-review | 1 reviewer is a gate, not the proof | K (10) |
| ai-code-review | 2 ~100 lines, under 10 files | K (10; 10 files labelled our proposal) |
| ai-code-review | 3 3-round cap | K, labelled our proposal |
| ai-code-review | 4 approval void on new commit | K (approval SHA = head SHA) |
| ai-code-review | 5 only blocking findings stop a merge | K (10) |
| ai-code-review | 6 feed the repo's rules | K (AGENTS.md to the reviewer) |
| ai-code-review | 7 deterministic scanners first | K (10) |
| ai-code-review | 8 measure our precision, 40% trigger | K, labelled our proposal |
| ai-code-review | 9 tiers | C: T0 narrowed to tests that only add (L11); T3 auto behind Q9 guards because the owner said "everything" (open question 3) |
| ai-code-review | 10 reviewer config never self-merged | K (L16) |
| auto-merge-canary | 1 merge queue + required checks | K (10) |
| auto-merge-canary | 2 no stale approval | K |
| auto-merge-canary | 3 stage prod, record rollback target | K |
| auto-merge-canary | 4 our canary judge | C: baseline = the old deployment's previous 15 min, since our Vercel plan's traffic split is unconfirmed; breach numbers proposed + a shadow week |
| auto-merge-canary | 5 auto-rollback by API, weekly drill | K |
| auto-merge-canary | 6 data/sends/charges/env not auto-merged | C: the owner answered "everything"; T3 runs behind second-seat check + caps + digest, flagged as open question 3 |
| auto-merge-canary | 7 risk tiers | C as item 9 above |
| auto-merge-canary | 8 one promotion at a time, daily cap, 3-rollback freeze | K (cap 10/day proposed, open question 7) |
| auto-merge-canary | 9 track DORA's two numbers | K |
| auto-merge-canary | 10 low-traffic caveat | K, labelled our reasoning |
| rust-bench | 1 profile gate (20%) | K (9) |
| rust-bench | 2 original code is the oracle | K |
| rust-bench | 3 batch the boundary | K (only functions that do real work per call; tiny hot-loop calls are skipped) |
| rust-bench | 4 interleaved A/B, 30+ samples, CI | K (30 / 10% labelled our proposal) |
| rust-bench | 5 cheap fix first | K |
| rust-bench | 6 Sheriff re-run on another day | K |
| rust-bench | 7 whole-program check | K |
| rust-bench | 8 "faster" with no timing = flag | K (sloth signal 16, soft) |
| rust-bench | 9 store bench history | K (bench.result events are the time series) |
| rust-bench | 10 human yes for the first port per repo | K |
| sloth-signals | 1 deterministic checks first (2, 3, 5, 12, 14) | K (section 6 hard class, plus 11 via L9) |
| sloth-signals | 2 claim-to-trace match | K (signal 1, soft until calibrated) |
| sloth-signals | 3 flag, do not fail | K (section 6-7) |
| sloth-signals | 4 no self-grading incl. model family | C: different session + different model; non-Claude judge for best-of-N; family-level for all grades is open question 6 (the owner's routing has Fable grade) |
| sloth-signals | 5 re-run, do not read | K |
| sloth-signals | 6 diff over narrative | K |
| sloth-signals | 7 Rust seat: locked bench script | K (9) |
| sloth-signals | 8 checks not prompts | K |
| sloth-signals | 9 calibrate on our transcripts | K (300 / 50 / 80% labelled our proposal) |
| sloth-signals | 10 independent judge for ambiguous cases | K (Judge seat, non-Claude) |
| competition | 1-4 best-of-N only with a runnable check; N=2; checks first; blind | K (10b) |
| competition | 5 score on proven outcomes | K (weights labelled our proposal) |
| competition | 6 BT/TrueSkill with uncertainty | K (k = 2 our proposal) |
| competition | 7 ratings are a prior + exploration | K |
| competition | 8 anti-gaming laws | K (L12-L14) |
| competition | 9 cost cap | K (10% share, 2x/3x ceiling, our proposal) |
| competition | 10 pilot one guild, ~20 tasks | K, with a named check (10b) and measuring best-of-2 vs single, not ratings |
| rsi | 1 weekly loop, max 3 proposals | K (10c, split over Analyst / Engineer / Examiner per UPDATE 4) |
| rsi | 2 benchmark from replayed real jobs | C: jobs are single tasks capped at ~100 turns, because whole orders run 522-1,482 turns |
| rsi | 3 held-out set held by another seat, hashed | K (the Examiner holds it) |
| rsi | 4 ship rule: margin + no category drop | K (margins from 3 baseline runs) |
| rsi | 5 cap held-out queries | K (3/week, our proposal) |
| rsi | 6 versions + canary + rollback | K |
| rsi | 7 never touch | K (L15) |
| rsi | 8 Sheriff detection | K |
| rsi | 9 weekly, capped, human OK first month | C: human OK is open question 4 (the owner said "everything") |
| rsi | 10 measure baseline noise first | K |
| rust-harness | 1 Rust first: ledger, bus, law engine | C: reason changed from "fast" to crash-safety + one binary + the owner's direction, since the research found tool speed barely matters |
| rust-harness | 2 keep scripts for prompts and glue | K |
| rust-harness | 3 token wins in order | K (10d), measured in token-estimate-1130.md |
| rust-harness | 4 one search tool, compared to Grep | K |
| rust-harness | 5 reuse rmcp, genai, tree-sitter, ripgrep, Wasmtime; not Zed | K |
| rust-harness | 6 adapter with native Anthropic + OpenAI-compatible paths | K |
| rust-harness | 7 positioning line | K (UPDATE 6 wording: agent harness) |
| rust-harness | 8 OS seams, nothing built | K |

## Open questions for the owner

**Defaults set 12-02 (UPDATE 14: "tab picks a default for each, writes it in one line, does not wait"); the owner can overrule any line.**
- Q2 default: yes, run 10 randomly drawn orders twice on copies, no swaps; it starts only after v0 has run a week.
- Q3 default: hold T3 (payments, sends, migrations, auth, infra) for the owner's tap until the council has 2 clean weeks; then T3 goes automatic behind the second-seat check, caps and digest.
- Q4 default: a human OK on each RSI harness upgrade for the first month, then automatic.
- Q5 default: minimal core slice first (v0: ledger, lock, message log, grader, board), must win the head-to-head before more seats.
- Q6 default: Fable stays the final grader; GPT (gpt-run) grades rounds and best-of-N picks, as the 12-01 GPT-first line already does.
- Q7 default: the bracketed numbers as written (20 emails, 10 SMS, $50 Stripe, $25 ads, $5 OpenRouter a day; 10 auto-merges per project a day; best-of-N for client work or >2 h at 10% of weekly usage; RSI 5%, 20 replays a day).
- Q8 default: PentestGPT (no API spend) until the owner names a repo or OKs Strix with a dollar cap.
- Q9 default: keep Duet on Slack only; no domain buy or tunnel login until the owner asks.

1. OpenRouter top-up for the Specialist: about $9 left of $60. **Answered 12-01T07:23, the owner: "15+auto"** ("Open router should be on auto top up so if we ever drop it will instantly buy ... we can buy another $15 right now"). Balance 12-01T07:3xZ: $9.05 left of $60. Purchase + auto top-up are clicks on openrouter.ai/settings/credits (card on file; no API for it), so they stay with the owner.
2. Head-to-head: OK to run 10 randomly drawn orders twice on copies (doubles usage for those orders), and do you want to swap any?
3. Tier 3 auto-merge (payments, sends, migrations, auth, infra): the research says a rollback can't undo these; you said everything auto. Keep T3 automatic behind the second-seat check + caps + digest, or hold T3 for you?
4. RSI ships: a human OK on each harness upgrade for the first month (research advice), or fully automatic from day one?
5. Seat count: the design builds a minimal core slice first and must win the head-to-head before the other seats are built (2c). OK, or build all seats at once?
6. Grader model: your routing says Fable grades; the research says a judge should differ in model family from the builder (most builders are Claude). Keep Fable as the Grader and use a non-Claude judge only for best-of-N picks (proposal), or move grading off Claude?
7. Numbers to set (proposals in brackets): daily send/spend caps [20 emails, 10 SMS, $50 Stripe, $25 ads, $5 OpenRouter], auto-merges per project per day [10], best-of-N "high value" threshold [client work or >2 h], best-of-N share [10% of weekly usage], RSI share [5%] and replays [20/day].
8. Homeland Security red-team repo: pick from the shortlist in section 17 (my pick Strix with a dollar cap per run; PentestGPT if no API spend), or name the repo you meant.
9. Duet's box connector: buy/assign the domain and run `cloudflared tunnel login` once so Duet can call the connector directly (README), or keep Duet on Slack only?
