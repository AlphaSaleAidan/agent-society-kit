# How others run multi-agent orchestrators (research for the council)

All sources accessed 2026-11-30 unless a publication date is given. Only claims I read on the page are stated; anything else is listed at the end as not found.

## 1. The pattern each system uses

**Anthropic multi-agent research system** (published 2025-06-13) — https://www.anthropic.com/engineering/multi-agent-research-system
- Model: orchestrator-worker. A lead agent plans and delegates to parallel subagents; a separate CitationAgent adds citations.
- State: the lead saves its plan to external memory because context is truncated past 200,000 tokens; agents summarise finished phases, store key facts outside the window, and can hand off to fresh subagents. Runs resume from the point of failure using checkpoints.
- Verification: an LLM judge scores outputs (accuracy, citations, completeness, source quality, tool efficiency); one prompt giving 0.0-1.0 plus pass/fail worked best. Humans still caught things the judge missed (agents preferring SEO content farms).
- Failures they report: 50 subagents spawned for simple queries, duplicated work from vague task text, endless searching, compounding errors in stateful runs, about 15x the tokens of a chat (Anthropic's own figure for its multi-agent system; the post also says agents use about 4x chat tokens; company-reported, not independently measured).

**Anthropic, Building effective agents** (2024-12-19) — https://www.anthropic.com/engineering/building-effective-agents
- Orchestrator-workers (subtasks decided at run time) and evaluator-optimizer (one call generates, another grades, loop). Advice: use the simplest thing that works; agents should get "ground truth" from the environment (tool results, code execution) at each step.

**Anthropic, long-running harnesses** (2025-11-26) — https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- State kept in a progress file, git commits, and a JSON feature list where every item starts as failing and agents may only flip a `passes` field. JSON chosen because models overwrite it less than Markdown.
- Failure modes named: one-shotting too much, later sessions declaring the project finished early, and marking features done after unit tests or curl without end-to-end checks. Fix: browser automation as a human would.
- This is the closest published match to our "1,010 in progress vs 15 done" problem.

**Anthropic, context engineering** (2025-09-29) — https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- Three tools: compaction (summarise near the limit; "the art of compaction lies in the selection of what to keep versus what to discard"), structured note-taking to a file outside the window, and sub-agents with clean windows returning 1,000-2,000 token summaries.

**Claude Code / Agent SDK subagents** — https://code.claude.com/docs/en/sub-agents
- Each subagent has its own context window, starts fresh, and only a summary returns to the parent. Nesting default is three layers; default concurrency 20. Subagent transcripts persist as JSONL and can be resumed by agent ID; a name from before a compaction may not resolve after restart. Reports come back under a header saying they carry no authority.

**Cognition (Devin), "Don't build multi-agents"** (2025-06-12) — https://cognition.com/blog/dont-build-multi-agents
- Two principles: share full agent traces, not just messages; actions carry implicit decisions, and conflicting decisions give bad results. Example: two subagents built mismatched halves of a game.
- Recommendation: start with a single-threaded linear agent; for long tasks add a model that compresses history into key events and decisions (they call it hard). They note Claude Code subagents mostly answer narrow questions rather than write code in parallel.

**OpenAI Agents SDK** — handoffs https://openai.github.io/openai-agents-python/handoffs/ ; guardrails https://openai.github.io/openai-agents-python/guardrails/
- Handoff: control moves to another agent, shown to the model as a `transfer_to_X` tool. The receiver sees full history by default; an `input_filter` can trim it; history compaction is opt-in beta.
- Guardrails: input guardrails only run for the first agent in a chain, output guardrails only for the last; tool guardrails wrap every function-tool call but not handoffs. Tripwires halt the run. Handoffs stay inside one run, so there is no cross-run persistence in this layer.

**LangGraph** — https://docs.langchain.com/oss/python/langgraph/persistence and https://docs.langchain.com/oss/python/langgraph/interrupts
- State graph with a checkpointer that saves state per `thread_id`. `interrupt()` pauses and waits indefinitely for a human; resume re-runs the node from its start, so code before the interrupt must be idempotent and external state re-checked after long pauses. Checkpoints pile up and need a retention policy.

**AutoGen (Microsoft)** — https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/core-concepts/agent-and-multi-agent-application.html
- Agents keep their own state and coordinate by sending messages; they act when they receive one. Pub-sub topics are on a page I did not read.

**CrewAI** — https://docs.crewai.com/en/concepts/processes
- Sequential (each task's output is context for the next) or hierarchical (a manager agent allocates tasks, reviews outputs, judges completion). Docs do not say what happens when the manager's validation goes wrong.

**MetaGPT** (arXiv 2023-08-01, v7 2024-11-01) — https://arxiv.org/abs/2308.00352
- Standard operating procedures encoded into prompt sequences, an assembly line of roles, and the abstract says this lets agents verify intermediate results and reduce errors.

**ChatDev** (arXiv 2023-07-16, v5 2024-06-05, ACL 2024) — https://arxiv.org/abs/2307.07924
- A fixed "chat chain" sets who talks to whom: three sequential phases (design, coding, testing), each split into subtasks done by an instructor and an assistant agent; "communicative dehallucination" is the anti-hallucination step. Mechanism confirmed from the full paper text (arXiv PDF), read 2026-11-30.

**OpenHands** — paper https://arxiv.org/abs/2407.16741 (2024-07-23, ICLR 2025); SDK paper https://arxiv.org/abs/2511.03690 (2025-11-05, revised 2026-04-22)
- The SDK paper reports event-sourced state with "negligible event-sourcing overhead" versus the earlier version, and fewer system-caused failures. Only the abstract was read.

**SWE-agent** (arXiv 2024-05-06) — https://arxiv.org/abs/2405.15793
- A custom agent-computer interface (edit, navigate, run tests) for one language-model agent. Relevant as evidence that tool design matters more than agent count; the abstract does not say single-agent explicitly.

**Google ADK** — https://adk.dev/workflows/
- Template workflows (sequence, loop, parallel), graph workflows, and a dynamic coordinator over sub-agents (the latter two marked ADK 2.0+). The page says nothing about race conditions or shared state; those sit on other pages.

**Event sourcing** (Fowler, 2005-12-12) — https://martinfowler.com/eaaDev/EventSourcing.html
- Record every state change as an event; rebuild state by replay; use snapshots so you do not replay everything. Cautions: replays can re-send side effects to outside systems (wrap them in gateways switched off during replay), outside queries return different answers later (log the responses), and retrofitting is hard.

**Why multi-agent systems fail** (MAST, arXiv 2025-03-17, v3 2025-10-26; abstract level, full text not read) — https://arxiv.org/abs/2503.13657
- 1,600+ annotated traces over 7 frameworks, 14 failure modes in 3 groups: system design, inter-agent misalignment, task verification. Authors note multi-agent gains on popular benchmarks are often minimal.

## 2. Patterns across the sources

- **Everyone who survives long runs writes state outside the chat**: plan in memory (Anthropic research), progress file plus JSON feature list plus git (long-running harness), notes file (context engineering), checkpoints (LangGraph), event log (OpenHands SDK, event sourcing).
- **Verification that works is outside the doer**: a separate judge (Anthropic), a manager (CrewAI), an evaluator loop, end-to-end tests. Verification that fails is self-report: the harness paper's "declared finished" and "marked done after curl".
- **Share traces or share nothing**: Cognition's point is that parallel workers diverge when they cannot see each other's decisions. A shared event ledger is the cheap form of "share traces".
- **Handoffs lose detail unless the receiver is given a defined packet**: OpenAI hands over full history by default; Anthropic subagents get only the task text Claude writes.

## 3. What fits the council, what to avoid

Fits:
- One orchestrator-worker shape with a single leader (Anthropic research, effective agents). Matches our one-leader goal.
- Ledger as source of truth with snapshots (event sourcing), instead of leader memory.
- A feature-list style "done" record: items start failing, only a Grader seat flips `passes` (long-running harness).
- Separate evaluator seat with a rubric (Anthropic LLM judge; evaluator-optimizer).
- Pause-for-human as an explicit event, with idempotent resume (LangGraph interrupts).
- Role SOPs with typed outputs for Specialist seats (MetaGPT), kept thin.

Avoid:
- Parallel writers that cannot see each other's decisions (Cognition). Give each Specialist the relevant ledger slice, one writer per file or branch.
- Unbounded spawning (Anthropic's 50-subagent failure). Cap seats per tab and depth.
- A manager that validates its own delegations (CrewAI docs show no failure handling).
- Guardrails that only cover the first or last agent (OpenAI). Check at every hand-off event, not only at ends.
- Replay that re-fires side effects (Fowler). Replays must not resend email or redeploy.
- Free-form chat as the hand-off channel (the lost hand-offs problem). ChatDev uses a fixed sequential chat chain (design, coding, testing phases, each split into subtasks; full paper text read). That the fixed sequence is why it avoids lost hand-offs is our reading; the paper does not make that claim.

## Searched for / not found / contradicting evidence

- Searched for: Devin/Cognition "don't build multi-agents"; found, but no follow-up post read. Cognition's page says to prefer single-threaded; Anthropic's page says multi-agent research works well. These are not contradictory in scope (writes vs read-only research) but they disagree on default: Cognition says rule out multi-agent for coding; Anthropic reports a multi-agent win for research and 15x token cost. I did not find a source that reconciles them.
- Mild tension: the MetaGPT abstract says SOPs let agents verify intermediate results, while MAST (above) lists task verification as a main failure family across the frameworks it studied. I could not confirm from the pages read which frameworks MAST covered, so treat MetaGPT's claim as author-reported.
- Not read or not found: AutoGen topic/subscription page; CrewAI memory/flows; ADK session state page (redirect landed on a page without it); OpenHands event stream docs page (only abstracts read); SWE-agent single-agent statement; LangGraph checkpoint-per-super-step detail (page did not cover it); no benchmark compared lock/ledger designs; no primary source on "work reported in progress vs done" ratios other than the Anthropic harness post.
- The knowledge MCP server was unreachable; nothing from our own memory was used.

## What this means for the council

- **Leader**: plans once, writes the plan to the ledger as an event, and re-reads the ledger (not its memory) after every compaction. Source: Anthropic research system and context-engineering posts.
- **MD writer**: plan MDs hold goal points as a JSON-style list that starts all-failing; only the Grader may flip an item to passing. Source: long-running harness post.
- **Grader**: a fresh session with its own rubric, one prompt, score plus pass/fail, judged on outcome rather than steps. Source: Anthropic LLM judge. Never accepts a self-report ("in progress" or "done") without a runnable check.
- **Code reviewer**: end-to-end check as a user would, not unit tests or curl alone. Source: long-running harness failure modes.
- **Merger**: one writer per branch or file; Specialists see the ledger slice for their area so parallel work does not clash. Source: Cognition.
- **Monitor / Sloth monitor**: count events by type; flag a task stuck at "in progress" past a time bar; cap spawned seats and depth. Source: Anthropic 50-subagent failure, Claude Code nesting limits.
- **Researcher**: returns a 1,000-2,000 token summary event with links, not raw output. Source: context-engineering post.
- **Specialist**: gets a defined hand-off packet (task, constraints, relevant ledger events), not the whole chat. Source: OpenAI handoff input filters; Claude Code subagents start fresh.
- **Sheriff**: checks at every hand-off event rather than only first and last. Source: OpenAI guardrail scope caveat. Also blocks replays from re-sending outside effects. Source: Fowler.
- **Ledger**: append-only typed events plus periodic snapshots; human pauses are events and resume must be safe to repeat. Source: Fowler, LangGraph interrupts.
