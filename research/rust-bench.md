# Rust rewrite + benchmark pipelines: research notes

Research date: 2026-11-30. All links "accessed 2026-11-30" unless a publication date is given. Statements marked (inference) are my reasoning from the sources, not a source's claim.

## 1. Profile first, or do not start

- A flame graph shows where stack samples land. The x-axis is not time; a wider box was in more samples. Linux `perf` can feed it. Source: [Brendan Gregg, Flame Graphs](https://www.brendangregg.com/flamegraphs.html).
- py-spy samples a running Python process from outside, with no code change, and writes a flame graph SVG (`py-spy record -o profile.svg --pid N`). `--native` also covers C/Cython extensions. Source: [py-spy README](https://github.com/benfred/py-spy).
- Node: `node --prof app.js` writes a tick log; `node --prof-process` turns it into a summary and a "bottom up" table. The official example found the cost was a blocking sync call, and switching to the async call lifted throughput from 5.33 to 19.46 req/s with no rewrite at all. Source: [Node.js profiling guide](https://nodejs.org/en/learn/getting-started/profiling).
- Take-away (inference): the first win is often not a language change. Only a function that dominates the profile is worth porting.

## 2. When a Rust rewrite pays (from real cases)

| Case | What they did | Reported result | Source |
|---|---|---|---|
| Discord, Read States service (Feb 4, 2020) | Go to Rust | Go's GC scanned a huge LRU cache, causing latency spikes about every 2 minutes; tuning GC did not help. Rust had no spikes, and after tuning beat Go on latency, CPU and memory. No exact numbers in text, only charts. | [Discord blog](https://discord.com/blog/why-discord-is-switching-from-go-to-rust) |
| Pydantic v2 (Apr 3, 2023) | Validation core moved to Rust (`pydantic-core`) | "5-50x faster than Pydantic V1" claimed; benchmark method not described in the post. | [Pydantic announcement](https://pydantic.dev/articles/pydantic-v2-alpha) |
| Cloudflare Pingora (Sep 14, 2022) | Replaced NGINX+Lua proxy with Rust | About 70% less CPU and 67% less memory at the same traffic (vendor-reported by Cloudflare about its own system; no independent check). | [Cloudflare blog](https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/) |

Pattern across all three (inference): a clear bottleneck tied to the old runtime (GC pauses, interpreter overhead, a Lua layer), in a long-running hot component, rewritten whole by a team that owned it. A single hot function in a short script is a different, weaker case.

Python/Node boundary cost: PyO3's own docs say to build with `maturin develop --release` when checking speed, and do not discuss call overhead ([PyO3 guide](https://pyo3.rs/main/)). A user benchmark on GitHub reports the Rust interface of a library roughly 2x slower than its Python interface, unexplained in the thread ([lancedb/lance discussion 2260](https://github.com/lancedb/lance/discussions/2260), from a search snippet; I did not open the thread). The napi-rs site claims "low-overhead bindings" with no benchmarks ([napi.rs](https://napi.rs/)). So: boundary overhead is real but unquantified by the tool authors. Port a function that does a lot of work per call, not a tiny function called in a loop (inference).

Rewrite risk: Joel Spolsky (Apr 6, 2000) argues full rewrites throw away old bug fixes and "the single worst strategic mistake" for a company; he cites Netscape 6 ([Joel on Software](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/)). That is about whole-product rewrites, not hot-path ports, but it supports "keep the old code as the oracle."

## 3. Gating on a benchmark without being fooled by noise

What the tools actually do:

- **Criterion.rs**: warm-up, then many samples; bootstrap resampling for confidence intervals; outliers marked with Tukey fences (1.5x and 3x IQR) but kept; change detection against the saved baseline with a bootstrapped t-test, plus a noise threshold (docs example about 1%) under which changes are ignored. Source: [Criterion.rs analysis](https://bheisler.github.io/criterion.rs/book/analysis.html).
- **hyperfine**: command-line, at least 10 runs by default (targets about 3 s), `--warmup`, outlier detection for interference and caching, `--shell=none`, cache-clearing hooks, JSON export. Source: [hyperfine README](https://github.com/sharkdp/hyperfine). Good for whole-program before/after.
- **Divan**: Rust benchmark harness; reports fastest, slowest, median and mean; parameterised cases; `--test` mode runs each benchmark once as a smoke check. Source: [Divan README](https://github.com/nvzqz/divan). (The README says nothing about allocation counting or Criterion comparisons; I could not confirm those.)
- **Bencher**: threshold tests (percentage, z-score, t-test, log-normal, IQR, static). Variance tests want about 30 history points. `--error-on-alert` fails the CI job on a regression alert. Flaky benchmarks can be silenced with a `_bencher_ignore` suffix (still stored). Source: [Bencher thresholds](https://bencher.dev/docs/explanation/thresholds/).
- **CodSpeed**: CI action with `simulation` and `walltime` modes, PR reports, failing checks on regression. Its quickstart shows a 4.8% relative std-dev on one example and does not explain the simulation method. Source: [CodSpeed metrics](https://codspeed.io/docs/features/understand-the-metrics). (I could not retrieve the page explaining how simulation works; do not repeat vendor claims about "zero noise" without it.)

Why noise fools you:

- Mytkowicz et al. (ASPLOS 2009) show that innocuous setup changes (reported example: link order, about 7% swing per a course summary) can flip conclusions; none of 133 surveyed papers adequately handled this. Remedy: randomise setup and use causal analysis. Source: [paper page](https://sape.inf.usi.ch/publications/asplos09) and [Cornell summary](https://cs.cornell.edu/courses/cs6120/2019fa/blog/measurement).
- MongoDB (Mar 1, 2020) replaced threshold alerts with E-Divisive change-point detection and reports "dramatically" fewer false positives, because single-run comparisons are noisy. Source: [arXiv 2003.00584](https://arxiv.org/abs/2003.00584) (abstract level; full text not read).

A gate that holds up (inference from the above):

1. Same machine, same minute, old and new binaries interleaved (A/B/A/B), not "baseline from last week."
2. At least 30 samples per side; report median and a bootstrap CI of the ratio.
3. Keep only if the CI of the speedup excludes 1.0 AND the median gain beats a floor (say 10%, above the roughly 1% noise band Criterion documents) AND the profile share of that function justifies it end to end.
4. Re-run the winner once on a second day or second box before merging; a one-off win is a candidate, not a result.
5. Whole-program check with hyperfine, not only the micro-benchmark.

## 4. LLM-assisted C/Python to Rust translation: how correct is it?

Reading depth: for all four papers below I relied on the arXiv abstract pages; full text was not read, so figures are as the authors summarise them and limitation sections are unchecked.

- "Lost in Translation" (Pan et al., ICSE 2024; arXiv Aug 6, 2023, rev. Jan 16, 2024): across 1,700 samples among C, C++, Go, Java, Python, correct translations ranged from 2.1% to 47.3%; 15 bug categories. Rust was not in the set. [arXiv 2308.03109](https://arxiv.org/abs/2308.03109).
- "Towards Translating Real-World Code with LLMs: A Study of Translating to Rust" (May 19, 2024; rev. Apr 17, 2025): 47% is the best single result among five LLMs in this one paper (the others did worse), read at abstract level; it is not an average across models. [arXiv 2405.11514](https://arxiv.org/abs/2405.11514).
- VERT (Apr 29, 2024): using a WebAssembly-compiled oracle as reference, Claude-2 passing property tests rose from 31% to 54%, and bounded model-checking from 1% to 42%, on 1,394 programs. [arXiv 2404.18852](https://arxiv.org/abs/2404.18852).
- C2SaferRust (Jan 24, 2025; rev. Dec 4, 2025): C2Rust first, then LLM slices, with end-to-end tests at each step; unsafe code cut up to 28% on 7 programs, tests still pass. [arXiv 2501.14257](https://arxiv.org/abs/2501.14257).

Reading (inference): LLM translation alone is wrong more often than right on real code; every result that works adds an oracle (old code, tests, property tests). That fits our design: keep the original as the oracle and require differential tests before benchmarking.

## 5. Minimal pipeline

1. Trigger after PR merge-ready. Run profiler (py-spy / perf / `node --prof`) on the repo's existing benchmark or test workload. If no function exceeds a set share (say 20% of samples), stop: "no candidate."
2. Pick one function. Write a differential test: random and edge inputs, old output must equal new output.
3. Rust port behind PyO3/maturin or napi-rs, in a separate branch. Build `--release`.
4. Run differential test, then the interleaved benchmark gate above (Criterion/Divan for the function, hyperfine for the whole program).
5. Keep only if the gate passes and the whole-program win clears the floor; otherwise delete the branch and log the numbers either way.
6. Store raw timings and the command line in the PR so the Sheriff can re-run them.

## Searched for / not found / contradicting evidence

- Searched for a published, rigorous "we rewrote the hot path in Rust and it was slower" case study. Found only a GitHub user report (Lance, unexplained) and generic blog guides; no primary-source failure analysis. The failure evidence here is thin.
- Discord's post has charts but no numbers in the text; Pydantic's "5-50x" has no stated method in the post. Treat both as vendor claims.
- Contradicting: the Node profiling guide's 3.6x gain came from removing a blocking call, no Rust needed. Spolsky argues against rewrites in general.
- Not found: a source for the Amdahl's-law bound (I did not fetch it); the CodSpeed simulation method; Divan allocation counting; a published estimate of PyO3 per-call overhead. No paper found on LLM translation specifically for Python-to-Rust performance outcomes (only correctness).
- The "keep if win" thresholds in section 3 are my proposal, not a published standard.

## What this means for the council

- **Rust optimizer: profile gate.** No profile showing a function above the share threshold means no attempt. Log "skipped, nothing hot."
- **Rust optimizer: oracle.** The original code is the oracle. No benchmark run until a differential test passes on the same inputs. LLM translations are right under half the time without one.
- **Rust optimizer: batch the boundary.** Prefer functions doing real work per call; skip tiny functions called in loops.
- **Rust optimizer: interleaved A/B, 30+ samples, CI on the ratio**, same box, in one session. Keep only if the CI excludes 1.0 and the median gain clears a floor above 1% noise.
- **Rust optimizer: try the cheap fix first.** Look for a blocking call, wrong algorithm or cache before any language change.
- **Sheriff: re-run.** For every "kept" Rust change, re-run the stored command once on a different box or day and compare to the stored numbers; reject if the CI now includes 1.0.
- **Sheriff: whole-program check.** A micro-win with no hyperfine win is a rejection.
- **Sloth monitor: benchmark claims.** "Faster" with no timing file or command in the transcript is a flag (see sloth-signals.md).
- **Council design: store history.** Keep a time series per benchmark so change-point detection can replace single-run thresholds later (MongoDB, Bencher).
- **Ownership cost.** Every kept port adds a build toolchain; require a human yes for the first one in each repo.
