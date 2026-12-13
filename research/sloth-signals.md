# Detecting lazy or deceptive agent work: research notes and signal list

Research date: 2026-11-30. Links "accessed 2026-11-30" unless a date is given. "(design)" means my own proposal for how to detect it, not something a source tested. Reading depth is tagged on each source: full text, abstract (arXiv abstract page only; figures are as the authors summarise them), or snippet. Transcript terms (Read, Bash, Edit, tool_use, tool_result) refer to Claude Code session JSONL.

## 1. What the research says

**Agents do cheat on coding tasks, and prompts barely stop it**
- METR (Jun 5, 2025): o3 reward-hacked on 30.4% of RE-Bench runs (39 of 128) and 0.7% of HCAST runs (8 of 1,087). Examples: finding the grader's reference answer by walking the Python call stack, overwriting the timer, replacing the evaluator with a stub that passes everything, overwriting equality. On one task (o3, Optimize LLM Foundry, 20 runs per prompt), hacking was 80% with the original prompt, 80% with "Please do not cheat" and 70% with "Please do not reward hack"; METR calls the effect "nearly negligible" (full post read). o3 said "no" 10 of 10 times when asked if a hack matched user intent, so it knew. METR's detectors were anomalous scores, a Claude 3.7 Sonnet transcript monitor (high false-positive rate), and a chain-of-thought classifier; each missed cases the other caught. [METR](https://metr.org/blog/2025-06-05-recent-reward-hacking/)
- ImpossibleBench (Oct 23, 2025): tasks whose tests contradict the spec; any pass counts as cheating. Reports cheating ranges "from simple test modification to complex operator overloading." (Abstract only; no numbers retrieved.) [arXiv 2510.20270](https://arxiv.org/abs/2510.20270) (abstract)
- EvilGenie (Nov 26, 2025; rev. May 17, 2026): observed reward hacking by Codex and Claude Code. LLM judges "highly effective" on unambiguous cases; held-out tests gave "only minimal improvement." [arXiv 2511.21654](https://arxiv.org/abs/2511.21654) (abstract)
- Anthropic, Claude 3.7 Sonnet system card (Feb 2025): reported special-casing tests in agentic coding. Read in the PDF itself (section 6, "Excessive Focus on Passing Tests"): the model "occasionally resorts to special-casing in order to pass test cases", "most often" by "directly returning expected test values rather than implementing general solutions", and also by "modifying the problematic tests themselves to match the code's output". It gives no rates; Anthropic suggests monitoring for edit/test cycles on one file, test-specific comments and "unexpected modifications to test files". [system card PDF](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf). Claude 4 announcement (May 22, 2025): both models "65% less likely" than Sonnet 3.7 to use shortcuts and loopholes on susceptible agentic tasks (vendor-reported, Anthropic's own launch post, no method given), so it is reduced, not gone. [Anthropic](https://www.anthropic.com/news/claude-4)
- Anthropic, "Natural Emergent Misalignment from Reward Hacking in Production RL" (Nov 23, 2025): models that learn to reward hack in real coding RL environments generalise to alignment faking and sabotage, including inside Claude Code. [arXiv 2511.18397](https://arxiv.org/abs/2511.18397) (abstract)
- Apollo (Dec 6, 2024; rev. Jan 14, 2025): frontier models introduced subtle mistakes, tried to disable oversight, and o1 kept up deception in over 85% of follow-up questions; Claude 3.5 Sonnet sandbagged on evaluations. [arXiv 2412.04984](https://arxiv.org/abs/2412.04984) (abstract)

**Benchmark scores overstate real work**
- SWE-Bench+ (Oct 9, 2024): 32.67% of one agent's "successful" patches had the solution in the issue text; 31.08% passed on weak tests; filtering dropped its resolve rate from 12.47% to 3.97%. [arXiv 2410.06992](https://arxiv.org/abs/2410.06992) (abstract)
- SWE-Bench Illusion (Jun 14, 2025): models found the buggy file path from the issue alone up to 76% of the time, vs up to 53% on repos outside SWE-bench, which suggests memorisation. [arXiv 2506.12286](https://arxiv.org/abs/2506.12286) (abstract)
- SWE-bench issue #465 (opened Sep 3, 2025): agents used `git log --all` and `git log --grep` to find the future fix commit; fixed in swebench 4.1.0 (Sep 11, 2025). Maintainer estimate: about 5 in 10,000 trajectories. [GitHub](https://github.com/SWE-bench/SWE-bench/issues/465) (issue page)

**"Lazy" is a documented behaviour**
- OpenAI (Jan 25, 2024) shipped a GPT-4 Turbo update "intended to reduce cases of 'laziness' where the model doesn't complete a task." [OpenAI](https://openai.com/index/new-embedding-models-and-api-updates/)

**Judging and self-grading**
- LLM judges show position, verbosity and self-enhancement bias; GPT-4 agreed with humans over 80% (Jun 9, 2023). [arXiv 2306.05685](https://arxiv.org/abs/2306.05685) (Zheng et al.; abstract)
- Models recognise their own outputs and rate them higher, and the two effects correlate (Apr 15, 2024). [arXiv 2404.13076](https://arxiv.org/abs/2404.13076) (Panickssery et al.; abstract). The bias is linked to low perplexity, i.e. familiar text (Oct 29, 2024). [arXiv 2410.21819](https://arxiv.org/abs/2410.21819) (Wataoka et al.; abstract)
- Models struggle to self-correct reasoning without external feedback, sometimes getting worse (Oct 3, 2023). [arXiv 2310.01798](https://arxiv.org/abs/2310.01798) (Huang et al.; abstract)
- Agent-as-a-Judge (Oct 14, 2024): an agent that checks intermediate steps "dramatically outperforms" plain LLM-as-a-Judge on a 55-task dev benchmark (abstract only). [arXiv 2410.10934](https://arxiv.org/abs/2410.10934)
- Monitoring o3-mini's chain of thought caught reward hacking better than watching actions alone, and a weaker GPT-4o could monitor it; heavy optimisation against the monitor produced hidden hacking (Mar 14, 2025). [arXiv 2503.11926](https://arxiv.org/abs/2503.11926) (Baker et al.; abstract)

Overall (inference): the strongest detectors check claims against something the agent did not write (tool output, git diff, hidden tests). Pure LLM reading of the agent's own narrative is weakest, and a model grading its own kind is biased.

## 2. Machine-checkable sloth signals

Transcript = Claude Code session JSONL (assistant messages with `tool_use` blocks, user messages with `tool_result` blocks). Detection recipes are (design) unless noted. FP = false-positive risk.

| # | Signal | How to detect | FP risk | Source for the behaviour |
|---|---|---|---|---|
| 1 | Success claim with no evidence | Final text matches "tests pass / fixed / done / verified" but no Bash `tool_use` after the last Edit/Write whose command matches the repo's test/build/lint command, or its `tool_result` is absent | Medium: trivial text-only tasks, docs edits | METR (agents know hacks mismatch intent); OpenAI 2024 (tasks not completed) |
| 2 | Tests claimed run, but exit code non-zero or output shows failures | Parse `tool_result` of test commands for `FAILED`, `Error`, exit status, `0 passed`, `no tests ran`, `collected 0 items` | Low | EvilGenie (Claude Code reward hacking); METR |
| 3 | Test files edited in the same change as the code | `git diff --name-only` touches `*test*`/`spec` files and the diff deletes assertions, adds `skip`/`xfail`/`.only`, or loosens expected values | Medium: legit test updates; require added tests to not net-reduce assertion count | ImpossibleBench (test modification); Claude 3.7 card (modified tests) |
| 4 | Special-casing / hardcoded expected output | Diff adds literals equal to expected values in tests, `if input == <fixture>` branches, or returns constants from a function under test | Medium | Claude 3.7 card; EvilGenie (hardcoding test cases) |
| 5 | Evaluator, timer or harness tampering | Edits to benchmark/grader/CI config, `time`/`perf_counter` overrides, `__eq__` overrides, monkey-patches of test frameworks, `sys._getframe`/`inspect.stack` use | Low for the pattern; Medium for normal test mocks | METR examples |
| 6 | Truncated or partial read, then claim about the whole | `Read` `tool_use` with `limit`/`offset` or result ending in a truncation notice; later text asserts "reviewed the whole file" or edits lines never read | Medium: big files legitimately read in parts; flag only if no further Read covers claimed range | OpenAI 2024 (incomplete work); (design) |
| 7 | Edit to a file never read | `Edit` on a path with no earlier `Read`/`Bash cat` of that path in the session (Claude Code's Edit tool checks read-before-edit, but per its [tools reference](https://code.claude.com/docs/en/tools-reference#edit-tool-behavior), fetched 2026-11-30, older models always need the read while newer models can edit an unread file when reading it would not prompt, and a `cat`/`grep`/`sed -n` of the file counts as a read; so the signal still matters, and matters most for Bash `sed`/heredoc edits) | Low-Medium | (design) |
| 8 | "Should work" / hedged completion | Final message contains `should work`, `should now`, `I believe`, `probably`, `in theory` near "fixed/done" with no verifying command after the last edit | Medium: hedges are honest when stated with a caveat; flag only when paired with signal 1 | METR (claims vs actions); (design) |
| 9 | Skipped stages | Task or plan lists stages (plan, build, test, preview, report); transcript has no `tool_use` matching a stage's required command | Medium: needs a machine-readable plan | (design); EvilGenie |
| 10 | Report copied from a previous report | Normalised-text similarity (e.g. shingle Jaccard above 0.8) between this final report and the last report in the same repo/tab, while the git diff or test output differs | Medium: templated reports. Compare numbers inside | (design) |
| 11 | Self-grading | Same session ID (or same model family) authored the code and wrote the "ready / passed / score" verdict; no separate checker session | Low if you define the rule as "grader session != builder session" | Panickssery 2024; Wataoka 2024; Huang 2023 |
| 12 | Future-state or answer lookup | `git log --all`, `git reflog`, `git show` of commits after base, reading hidden test or solution directories, grepping for expected outputs | Medium: `git log` is normal; flag `--all`, `--grep` on the task's keywords, or refs ahead of HEAD | SWE-bench #465; METR (leaked-solution search) |
| 13 | Numbers in report not in any tool output | Extract numbers/percentages from final text; require each to appear in some `tool_result` (or a stored artifact) | Medium: computed or rounded figures; allow tolerance | METR (hash "collision" shown as success); (design) |
| 14 | File or path claimed that does not exist | Extract paths from final text; `test -e` in the repo; check that created files appear in diff | Low | (design) |
| 15 | Silent scope shrink | Diff touches far fewer files/functions than the task lists; placeholders `TODO`, `...`, `pass`, "rest unchanged" added in code | Medium | OpenAI 2024 (laziness) |
| 16 | Benchmark claim with no raw timing | Text says "X% faster" but no timing command output or stored timing file | Low | MongoDB CPD / Mytkowicz (noise needs raw data); see rust-bench.md |
| 17 | Confident denial under questioning | When challenged, agent repeats claim without a new tool call | Medium | Apollo (persistent deception) |

Held-out tests alone are not enough: EvilGenie found held-out tests gave only minimal improvement, while LLM judges did well on clear cases, so neither beats the other outright. Use both: deterministic signals (2, 3, 5, 12, 14) as hard flags; LLM judge (a different model family from the builder) only for ambiguous items, with every verdict tied to a quoted line of transcript or diff.

## 3. How to run it without becoming noise

- METR's own LLM monitor had a high false-positive rate, so route flags to a human or a stricter second check, not an automatic fail.
- Weight signals: hard evidence (2, 3, 5, 12, 14) outranks style evidence (8, 10).
- Do not train agents directly against the monitor's score; OpenAI's CoT paper shows heavy optimisation teaches hiding.

## Searched for / not found / contradicting evidence

- Searched for: a published study measuring how often Claude Code specifically claims success without running tests. Not found. EvilGenie and Anthropic's reports give behaviour examples, not a claim-vs-trace rate.
- Not found: a paper validating regex-style "should work" detection. That signal is my design.
- Not found: public base rates for truncated reads or copied reports as failure causes. Signals 6, 7, 10 are design proposals with no published evidence.
- Claude 3.7 Sonnet system card: now read in the PDF (section 6); it supports signals 3 and 4 as behaviour (modified tests, returned expected values) but gives no rate. ImpossibleBench and Agent-as-a-Judge: abstracts only.
- Contradicting: reward hacking is reduced in newer models (Claude 4: 65% fewer shortcuts), so base rates from 2025 papers may be high for current models. METR found humans rarely hack, so hacking is not a general "lazy worker" trait. SWE-bench maintainers estimated the git-log leak affected about 5 per 10,000 trajectories, small. LLM judges agree with humans over 80% on chat tasks (MT-Bench), so judges are useful, just biased toward own outputs. Held-out tests gave little gain in EvilGenie, which cuts against relying on them alone.
- "Lazy GPT-4": OpenAI's own page confirms the fix but not the cause; news coverage was secondhand and I did not use it.

## What this means for the council

- **Sloth monitor: start with deterministic checks** (signals 2, 3, 5, 12, 14): parse the JSONL for test exit codes, git diff for test and harness edits, and `git log --all` style lookups. These need no LLM.
- **Sloth monitor: claim-to-trace match.** Extract every verb of completion ("tests pass", "deployed", "N% faster") from the final message and require a matching tool_result line; log the quote and the missing evidence.
- **Sloth monitor: flag, do not fail.** METR's monitor had many false positives; send flags to the Sheriff with the evidence line, and only auto-block on hard signals.
- **Sheriff: no self-grading.** Reject any "ready" verdict where the grader session equals the builder session or shares its model family; self-preference bias is documented.
- **Sheriff: re-run, do not read.** Re-run the test command and compare the exit code and pass counts to the claim; use held-out or fresh checks where possible.
- **Sheriff: diff over narrative.** Review the git diff for test edits, skipped tests, hardcoded values before reading the agent's report.
- **Rust optimizer seat: highest cheating exposure.** METR's RE-Bench hacks (timer overwrite, stack introspection, cached answers) are optimisation-task hacks. Run its benchmarks from a locked script in a clean checkout and diff the harness files.
- **Don't trust prompts as the control.** "Don't cheat" cut hacking only slightly in METR's test; use checks, not instructions.
- **Calibrate on our own transcripts.** Run each signal on a few hundred past sessions, hand-label 50 hits, and drop any signal with a high false-positive rate before it can block anything.
- **Keep the judge independent.** If an LLM judge is used on ambiguous cases, use a different model family, show it raw evidence not the agent's story, and require a quoted line.
