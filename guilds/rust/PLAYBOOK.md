# Rust guild playbook
Delivers hot-path rewrites in Rust, proven faster and still correct by a benchmark, to the Builder tabs for the PR.

## Plan template
```markdown
# Plan: Rust rewrite of <function / module>
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: this path is N times faster at the same output>
Target: <file, function, how it is called>  Boundary: <how callers reach the Rust version (CLI, FFI, service)>
Baseline: <old-version timing harness and command>
Done when (each has a command or file):
- [ ] Profile or timing shows this path is hot, before any rewrite: proof/baseline.txt
- [ ] Same-input tests run against old and new versions and outputs are identical: proof/diff.txt
- [ ] cargo test passes, run fresh: proof/cargo-test.txt
- [ ] Benchmark old vs new on the same input, 5+ runs each: proof/bench.txt
- [ ] New version is faster by the stated factor; if not, the report says so and the rewrite is not merged: proof/verdict.md
- [ ] cargo build --release exits 0, clippy clean: proof/build.txt
Grader: a fresh session with no build context re-runs the checks above (never the builder).
Report: "ready-for-check" with the proof folder path and each check's result.
Proof paths: <repo>/proof/rust/
Spend cap: $0.
Needs the owner's OK: merge, deploy, or replacing the old path in prod.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | diagnosing-bugs | Its perf branch: measure a baseline and bisect instead of guessing what is slow. |
| 2 | tdd | The old version's behavior becomes the test; red-green per function at the public boundary. |
| 3 | ponytail | Rewrite only the hot path, smallest working Rust, no new crates for a few lines. |
| 4 | code-review | Standards and spec review of the diff against the original behavior. |
| 5 | ponytail-review | Plain-English review: correctness first, then speed, then lean. |
| 6 | verification-before-completion | Benchmark and test outputs must be fresh and read before a "faster" claim. |

No Rust-specific skill exists in the live list; the Rust practices below come from the official Rust Book and the Rust Performance Book.

## Protocol
1. Profile or time the old path with real input and record the baseline. Output: proof/baseline.txt. Not hot = stop and report; no rewrite.
2. Write down the old version's observable behavior (inputs, outputs, errors) as tests. Output: test list.
3. Capture a set of real inputs and the old version's outputs as golden files. Output: proof/golden/.
4. Write the Rust version of the hot path only; keep the caller's interface the same. Output: crate path.
5. Run cargo test fresh; add a test for each error case with should_panic or a Result assertion. Output: proof/cargo-test.txt.
6. Diff new output against the golden files for every input. Output: proof/diff.txt must be empty.
7. Benchmark old vs new on the same input with a proper tool (Criterion, Divan or Hyperfine), release build, 5+ runs. Output: proof/bench.txt.
8. Write the verdict: faster by how much, same correctness. Slower or equal = say so and do not merge. Output: proof/verdict.md.
9. Run code-review and ponytail-review; fix Must-fix. Output: review notes.
10. Heavy builds and benchmarks run through `heavy` under nice, one at a time. Output: command lines in proof.
11. Report ready-for-check; a fresh grader session marks it done. Merge only on the owner's OK.

## Quality bar + grader
- Outputs identical to the old version on every golden input; cargo test green.
- Benchmark shows the claimed speedup on a release build; honest verdict if not.
- code-review and ponytail-review show 0 Must-fix.
- Grader: fresh Fable session re-runs the benchmark and the golden diff.

## Do / Don't
- Do measure a baseline before changing anything, then bisect; logs are usually the wrong tool for perf. Source: ~/.claude/skills/diagnosing-bugs/SKILL.md (Phase 4, Perf branch).
- Do benchmark with a real tool: Criterion, Divan or Hyperfine; the built-in bench needs nightly. Source: https://nnethercote.github.io/perf-book/benchmarking.html.
- Do test error cases as well as return values (should_panic or Result). Source: https://doc.rust-lang.org/book/ch11-01-writing-tests.html.
- Do test behavior through the public boundary, not internals. Source: ~/.claude/skills/tdd/SKILL.md (What a good test is; Anti-patterns).
- Do review with correctness first, then safety, load, tests, speed, lean. Source: ~/.claude/plugins/marketplaces/ponytail/skills/ponytail-review/SKILL.md (opening).
- Don't claim "faster" without fresh benchmark output. Source: ~/.claude/plugins/cache/claude-plugins-official/superpowers/7.0.2/skills/verification-before-completion/SKILL.md (Common Failures).
- Don't weaken or skip a test to make the new version pass. Source: ~/.claude/skills/diagnosing-bugs/SKILL.md (Phase 5).
- Don't run builds and benchmarks outside `heavy`/nice. Source: LAWS.md (Box safety).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
