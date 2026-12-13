# CLI / script guild playbook
Delivers command-line tools and box scripts (one usage line, a self-check, an install path) to the owner's tabs and the box's cron or hooks.

## Plan template
```markdown
# Plan: <tool name> script
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: this command, given X, produces Y>
Existing tool checked (command -v, ~/.local/bin): <none found | name>
Usage line: <name> <args>  | exit codes: 0 ok, 1 failed, 2 bad usage
Writes anything live (DB, files outside scratch, a service)? yes/no. If yes: dry-run is the default, APPLY=1 to write.
Done when (each has a command or file):
- [ ] <name> --help prints usage and exits 0: proof/help.txt
- [ ] Self-check passes (assert or test file), and fails when the logic is broken on purpose: proof/selfcheck.txt
- [ ] Run once on real input; stdout is the result, errors go to stderr: proof/run.txt
- [ ] Bad input gives a one-line error and exit 2: proof/badinput.txt
- [ ] Installed at the stated path and found by `command -v <name>`: proof/install.txt
Grader: a fresh session with no build context re-runs the checks above (never the builder).
Report: "ready-for-check" with the proof folder path and each check's result.
Proof paths: <repo or ~/.local/bin>/proof/<name>/
Spend cap: $0. Any paid API call in the script = dollar-quoted OK from the owner first.
Needs the owner's OK: writes to prod, installing a cron/daemon, anything that sends or spends.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | ponytail | Smallest script that fully solves it: stdlib first, no new dependency for a few lines. |
| 2 | tdd | Red-then-green self-check at the command boundary (input in, stdout and exit code out). |
| 3 | diagnosing-bugs | When the script misbehaves, build a red-capable loop (CLI call on a fixture, diff against known good) before theorizing. |
| 4 | ponytail-review | Reads callers and the real flow; flags races, swallowed errors, dead code. |
| 5 | verification-before-completion | No "done" without the fresh run output and exit code. |

## Protocol
1. Write the usage line and exit codes first; check nothing on the box already does it (`command -v`, grep ~/.local/bin). Output: usage line in the plan.
2. Pick the language by the nearest existing script; stdlib before dependencies. Output: file path.
3. Write the self-check first: fixture input, expected output, exit code. Watch it fail. Output: red log.
4. Implement the minimum; stdout carries the result, stderr carries messages and errors. Output: green log.
5. If it writes to a live DB or service: dry-run by default, print exactly what would change, write only with APPLY=1. Output: dry-run output reviewed by the lead.
6. Handle bad input at the boundary with a one-line error and exit 2; no secrets in args, logs or output (read from your secrets folder by path). Output: proof/badinput.txt.
7. Run once end to end on real input under `nice` (or `heavy` if it is heavy). Output: proof/run.txt.
8. Install (symlink or copy to the stated path); daemons start with `setsid nohup ... < /dev/null &`, never pkill by name. Output: proof/install.txt.
9. Run ponytail-review; fix Must-fix. Output: review notes.
10. Report ready-for-check with the proof folder; a fresh grader session marks it done.

## Quality bar + grader
- Self-check fails when the logic is broken on purpose (shown once), passes otherwise.
- Real run output attached; exit codes correct; ponytail-review 0 Must-fix.
- No writes to prod without a reviewed dry-run.
- Grader: fresh Fable session re-runs the usage line and the self-check from proof/.

## Do / Don't
- Do send results to stdout and messages or errors to stderr so pipes work. Source: https://clig.dev/ (Output section).
- Do keep the change to the smallest working diff and leave one runnable check. Source: LAWS.md (While you code; Proving it works).
- Do make any script that writes to a live service dry-run by default with an explicit APPLY=1. Source: LAWS.md (Prod-write scripts).
- Do build a failing command first when debugging, then minimise it. Source: ~/.claude/skills/diagnosing-bugs/SKILL.md (Phases 1-2).
- Do use `trash`, never `rm` with variables or globs. Source: LAWS.md (Deleting files).
- Don't add a dependency, wrapper or option nobody asked for. Source: ~/.claude/plugins/marketplaces/ponytail/skills/ponytail/SKILL.md.
- Don't claim success without running the command in this turn. Source: ~/.claude/plugins/cache/claude-plugins-official/superpowers/7.0.2/skills/verification-before-completion/SKILL.md (Gate Function).
- Don't run heavy jobs outside `heavy`/nice or pkill by name. Source: LAWS.md (Box safety).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
