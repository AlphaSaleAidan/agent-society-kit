# Rust-first agent harness: what the evidence supports

Research for the council. Framing (owner, 11-30): not an operating system but an agent harness for Claude and any plugged-in model, possibly tied into a full OS later. File name kept. All pages fetched 2026-11-30. "(vendor)" = number published by the company or author selling the thing.

## 1. Where Rust helps a harness (and where it does not)

- Model latency dominates. A paper that ported a production agent from Rust to Python measured, on the Python port, tool orchestration at about 30 microseconds and the whole orchestrator-approval-shell-result path at 3.5 ms (shell spawn alone 3-7 ms), against 1-10 s per model call, so under 0.1% of latency is local. Python was 15.9x less code with "negligible performance cost" and scored about the same on SWE-bench Verified (73.8% Python vs 70.0% Rust, 56/80 for Rust) [arXiv 2604.11518, 2026-04-13](https://arxiv.org/abs/2604.11518). Read from the full PDF text 2026-11-30: latency figures are in section V (Evaluation), subsection C "Runtime Performance" (3.5 ms, "less than 0.1% of total latency") and the Discussion ("<25ms per tool execution"). Author-reported, one team's port.
- Rust gains show up in memory and concurrency, not speed per turn. A third-party post on a Rust agent framework (AutoAgents) reports roughly 25% lower latency but about 5x lower memory on single tool-call loops, and admits it did not test long multi-step runs ([DEV post, search summary, 2026](https://dev.to/saivishwak/benchmarking-ai-agent-frameworks-in-2026-autoagents-rust-vs-langchain-langgraph-llamaindex-338f)). Weak evidence: self-published.
- Gateway overhead: LiteLLM's own Rust-gateway benchmark (vendor) reports about 0.7 ms p99 vs 257.7 ms for its Python v1, and concludes it is noise next to model time ([LiteLLM blog](https://docs.litellm.ai/blog/rust-ai-gateway-benchmarks), via search summary, page not opened).
- The reasons OpenAI gave for rewriting Codex CLI in Rust were mostly operational: no Node 22 dependency (zero-dependency install), existing Rust sandbox bindings for Linux, no garbage collector (lower memory), and an extensible wire protocol ([codex discussion 1174, 2025-05-30](https://github.com/openai/codex/discussions/1174)). Speed of the loop was not the headline.
- Tool speed is real where tools are the hot path: ripgrep beat GNU grep roughly 2x on its author's benchmarks (0.268 s vs 0.516 s on an English subtitle file, ripgrep first; 0.32 s vs 1.1 s for a regex on Linux source, ripgrep vs git grep) on a 2016 EC2 box ([BurntSushi, 2016-09-23](https://burntsushi.net/ripgrep/)). Author's own numbers, old hardware.
- Single static binary and memory safety: Firecracker (Rust) runs AWS Lambda and Fargate in production ([repo](https://github.com/firecracker-microvm/firecracker)); Wasmtime (Rust) claims a security-and-correctness focus with continuous fuzzing ([repo](https://github.com/bytecodealliance/wasmtime)). Both are vendor statements.

Honest read: Rust buys deployability (one binary), safe concurrency for ~30 parallel seats, and a trustworthy ledger/hook layer. It does not make the model faster.

## 2. Where token savings really come from: tool output

- Anthropic's guidance: return a "combination of pagination, range selection, filtering, and/or truncation with sensible default parameter values"; Claude Code caps tool responses at 25,000 tokens; truncation messages should steer toward "many small and targeted searches". A `response_format` concise/detailed switch cut one example from 206 to 72 tokens (about one third), by dropping IDs ([Writing tools for agents, 2025-09-11](https://www.anthropic.com/engineering/writing-tools-for-agents)). Vendor.
- Context engineering: keep "lightweight identifiers" (paths, queries, links) and load content just in time; tool-result clearing is "one of the safest lightest touch forms of compaction" ([Effective context engineering, 2025-09-29](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)). Vendor.
- Filter in code before the model sees it. Anthropic's example cut about 150,000 tokens to 2,000 (98.7%) by running code that returned a few rows instead of 10,000 ([Code execution with MCP, 2025-11-04](https://www.anthropic.com/engineering/code-execution-with-mcp)). Programmatic tool calling cut average tokens 43,588 to 27,297 (37%) on complex research tasks; tool search cut tool-definition context from about 77K to 8.7K tokens ([Advanced tool use, 2025-11-24](https://www.anthropic.com/engineering/advanced-tool-use)). All vendor figures on vendor benchmarks.
- Claude Code's own design already does the basics: Grep is ripgrep with default `files_with_matches`, plus `count` and `head_limit`; Glob caps at 100 files with a truncation flag; Read returns at most 25,000 tokens, refuses whole files over 256 KB, and pages by `offset`/`limit` ([Claude Code tools reference](https://code.claude.com/docs/en/tools-reference), 2026-11-30 fetch). So a harness that "reads less" must beat these defaults, not plain cat.
- Repo map: Aider sends a tree-sitter-derived map of definitions, ranked by a file-dependency graph, with a default 1k-token budget ([Aider, 2023-10-22](https://aider.chat/2023/10/22/repomap.html)). No savings number given in the post.
- Symbol/AST indexes: all numbers below are tool authors' own and mixed in baseline. jCodeMunch claims 95% fewer tokens vs naive file reads ([post](https://dev.to/jgravelle/bringing-the-receipts-95-ai-llm-token-savings-1eni)); sverklo's author benchmarked 60 tasks on two repos (express and the sverklo repo): 62x fewer tokens than naive grep but only 2.9x fewer than a tuned grep, and the tuned grep scored 9 F1 points higher (0.67 vs 0.58) ([DEV post, search summary only, date not seen](https://dev.to/nike-17/i-benchmarked-code-retrieval-for-ai-coding-agents-on-60-tasks-f9h)); ast-grep outline reports 35-55% median cost cuts on three repos ([ast-grep](https://ast-grep.github.io/blog/ast-grep-outline.html)); tilth reports 22-29% lower cost per correct answer ([docs.rs](https://docs.rs/crate/tilth/0.4.9/source/README.md)). These came from one search; I did not open the methodologies. Stale-index risk is my inference, not a sourced claim.
- MCP spec gives the tool-result shape: `content`, optional `structuredContent` + `outputSchema`, and `resource_link` blocks that return a URI instead of the body ([MCP tools spec 2025-06-18](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)). Resource links are the protocol-native "return a pointer, not the file".

Conclusion: savings come from what a tool returns (ranges, diffs, counts, symbols, pointers, concise mode, cleared old results), not from the language. Rust only makes building the index and diffing fast.

## 3. Existing Rust projects to reuse or learn from

| Project | What / license / maturity | Reuse |
|---|---|---|
| [codex-rs](https://github.com/openai/codex) | OpenAI Codex CLI, Apache-2.0, 137k stars; Rust agent loop + sandbox | Study sandbox and wire-protocol design; license allows lifting. |
| [rmcp](https://github.com/modelcontextprotocol/rust-sdk) | Official MCP Rust SDK, 4.2k stars, tracks the 2026-07-28 spec (3.x); license not shown on the page, verify | Serve council tools over MCP; client side to mount others. |
| [goose](https://github.com/block/goose) | Block's agent, Apache-2.0, 57k stars, Linux Foundation AAIF, Rust core, 85+ providers | Reference for provider layer and MCP-first extensions. |
| [rig](https://github.com/0xPlaygrounds/rig) | MIT, 9.3k stars, 20+ providers, "pre-1.0, releases break APIs" | Optional; heavy for our needs. |
| [genai](https://github.com/jeremychone/rust-genai) | MIT/Apache-2.0, v0.7 (2026-10-19), 956 stars; Anthropic, OpenAI, OpenRouter, Ollama adapters; breaking changes in 0.7 | Best fit for the adapter; vendor it or wrap it. |
| [swiftide](https://github.com/bosun-ai/swiftide) | MIT, 806 stars, pre-1.0, agent loop + RAG pipelines | Reference only. |
| [tree-sitter](https://github.com/tree-sitter/tree-sitter) | MIT, 27.6k stars, C core with Rust bindings | Symbol index and repo map. |
| ripgrep / [grep crates](https://burntsushi.net/ripgrep/) | Rust, library crates available | Embed search rather than shelling out. |
| [Wasmtime](https://github.com/bytecodealliance/wasmtime) | Apache-2.0, 18.9k stars, WASI p2 | Sandbox for untrusted tools. |
| [Firecracker](https://github.com/firecracker-microvm/firecracker) | Apache-2.0, 38.3k stars, KVM microVMs | Heavy isolation for code-running seats; Linux/KVM only. |
| [Zed](https://github.com/zed-industries/zed) | Mostly GPL-3.0-or-later, 96k stars | Read for ideas only; GPL blocks copying. |
| [AIOS](https://arxiv.org/abs/2403.16971) | Paper (COLM 2025): kernel for scheduling/context/memory/access control; claims up to 2.1x faster agent serving (vendor); Python; repo license not verified | Comparison only. |

## 4. One adapter for Claude, GPT and OpenRouter

- Anthropic Messages differs from OpenAI chat: tools live inside `user`/`assistant` content arrays as `tool_use` / `tool_result` blocks (matched by `tool_use_id`, `is_error` flag, results first in the user message), not separate `tool` roles ([Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)).
- Anthropic's OpenAI-compat layer is "not considered a long-term or production-ready solution": prompt caching unsupported, `strict` ignored, thinking not returned, `n` must be 1, and forced tool use returns 400 on Fable 5.2, Opus 5.5 and Sonnet 5.5 ([OpenAI SDK compatibility](https://platform.claude.com/docs/en/api/openai-sdk)). So Claude needs a native path.
- Caching: prefix order is tools, then system, then messages; up to 4 breakpoints; 5-minute (1.25x write) and 1-hour (2x write) TTLs; reads cost 0.05x on Opus 5.5 / Sonnet 5.5 and 0.025x on Fable 5.2; minimum 512 tokens on those models; a changed block invalidates everything after it ([Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)). This is a bigger lever than the language: keep the system prompt and tool list byte-stable.
- OpenRouter normalizes to the OpenAI chat schema, forwards or maps tools, ignores unsupported parameters, and reports `cached_tokens` / `cache_write_tokens`; the page did not describe cache-control passthrough ([OpenRouter API overview](https://openrouter.ai/docs/api-reference/overview)).
- Design: an internal canonical message type (blocks, like Anthropic's) with two backends: native Anthropic Messages (caching, thinking) and OpenAI-compatible (GPT, OpenRouter, local). Capability flags per model (caching, forced tools, thinking) instead of pretending they are identical. genai covers the OpenAI-style side; the Anthropic path is small enough to write.

## 5. Positioning: what is credible

- "Agent OS" is used loosely. AIOS is a genuine kernel-style design (scheduler, memory, access control) [paper](https://arxiv.org/abs/2403.16971). A SitePoint piece on a Rust "agent OS" (OpenFang) came up in search but returned 403, so I could not check its claims.
- Credible for us: "agent harness"; one static binary; append-only ledger you can replay; hooks that enforce rules deterministically; per-seat sandbox; model-agnostic adapter; measured tokens per task before and after.
- Hype to avoid: "faster agents" (model time dominates, section 1), "X% fewer tokens" from the language, "operating system" now, or any number not measured on our own tasks.

## Searched for / not found / contradicting evidence

- Searched for a head-to-head Rust vs Python harness on the same multi-step loop: not found. Closest is the Rust-to-Python port paper, which contradicts the owner's premise (Python cost negligible; Rust 15.9x more code).
- Not found: a measured token saving attributable to Rust itself. All savings come from output design.
- Contradicting: a tuned grep beat a symbol-index server on F1 in one author's test (sverklo, section 2); indexes can go stale (my inference). Pointing the other way, srcwalk's own benchmark claims gains over built-in tools (26 tasks, author-run, search summary only). An earlier draft said srcwalk "reports mostly ties"; I found no source for that and removed it.
- Not opened or unverified: SitePoint OpenFang (403); LiteLLM gateway blog, DEV benchmarks and index-tool benchmarks including sverklo and srcwalk (search summaries only); rmcp and AIOS repo licenses; the MCP output-limit section of Claude Code docs (not in the excerpt); Firecracker boot-time figures (not stated on the page); Zed's agent internals.

## What this means for the council

- Write in Rust first: the append-only ledger, the event bus, and the law/hook engine. They need to be fast, crash-safe and one binary; they are small and rarely change.
- Keep in scripts for now: prompts, seat personas, glue to the ~30 Claude Code tabs, one-off reports. The port paper shows scripts cost nothing in latency.
- Biggest token wins, in order: byte-stable system prompt and tools for caching; concise-by-default tool output with a detail flag; line ranges and diffs instead of whole files; pointers (paths, resource links) with clearing of old tool results; filtering in code before output returns. Measure each on our own tasks; the token-measure script in this folder is the place.
- Build one council search tool on ripgrep plus tree-sitter outlines, with a staleness check; compare to plain Grep before keeping it.
- Reuse: rmcp for tools, genai (or its design) for the adapter, tree-sitter and the ripgrep crates, Wasmtime for untrusted tools. Read codex-rs for sandbox and protocol ideas; do not copy Zed (GPL).
- Adapter: canonical block messages; native Anthropic backend (caching, thinking, tool_use) plus OpenAI-compatible backend (GPT, OpenRouter, local); capability flags per model; log cache read/write tokens to the ledger.
- Positioning line: "A Rust-first agent harness for Claude and any model you plug in: one binary, a replayable ledger, enforced rules, and tools that return less." No speed or percent claim until measured.
- Seams that would let it tie into a full OS later (nothing to build for that now):
  - Sandbox boundary: tools run behind one interface (process, Wasmtime or microVM can sit behind it).
  - Process model: each seat is a separately addressable process with its own identity and limits.
  - IPC / event bus: ledger and bus speak a plain, versioned message format over sockets, not in-process calls.
  - Capability grants: permissions are explicit data in the ledger, not scattered checks.
  - Resource accounting: tokens, time and spend recorded per seat.
