# Data guild playbook
Delivers pipelines, cleaned datasets and numbers where every figure traces to a source row, to the owner or the tab that asked.

## Plan template
```markdown
# Plan: <dataset or report>
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: from these sources, this table / number, used for this decision>
Sources: <file or table, owner, last refresh, window covered>
Writes anything live (DB, sheet)? yes/no. If yes: dry-run default, APPLY=1 to write.
Done when (each has a command or file):
- [ ] Source note lists each source's refresh time and coverage window: proof/sources.md
- [ ] Pipeline runs from raw to output with one command: proof/run.txt
- [ ] 20 random output rows traced back to the source rows, all match: proof/sample-check.md
- [ ] Row counts reconcile (in, out, dropped with reason): proof/counts.md
- [ ] Every number in the deliverable cites file + row/query: proof/citations.md
- [ ] Re-run gives the same output: proof/rerun.diff empty
Grader: a fresh session with no build context re-runs the checks above (never the builder).
Report: "ready-for-check" with the proof folder path and each check's result.
Proof paths: <repo>/proof/data/
Spend cap: $0. Paid enrichment (Tracerfy, BatchData, LLM calls over rows) = dollar-quoted OK first; cheap model by default.
Needs the owner's OK: any prod write, any paid lookup, anything sent to a client.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | research | Primary-source reading of the data's meaning (schema docs, API docs) before touching rows, captured in one file. |
| 2 | data-consolidate | Worked pattern for joining sources: report each source's window first, refuse non-overlapping joins, classify every unmatched record. |
| 3 | tdd | A fixture of known rows with the expected output pins each transform. |
| 4 | ponytail-review | Catches per-row queries, silent drops and code that should be deleted. |
| 5 | verification-before-completion | Sample check and counts must be run and read before any "matches the source". |

## Protocol
1. Name the question the numbers answer and the decision they feed. Output: goal line in the plan.
2. List every source with owner, last refresh and the window it covers; refuse to join sources whose windows do not overlap. Output: proof/sources.md.
3. Read the schema docs (primary source) for field meanings and units. Output: notes file.
4. Look at 20 real rows from each source before writing code. Output: proof/rows-raw.md.
5. Write a fixture of 5-10 rows with expected output; make the transform tests fail, then pass. Output: red/green log.
6. Build the pipeline raw to output, one command, no hand edits in between; log rows in, out and dropped with a reason. Output: proof/run.txt, proof/counts.md.
7. Never pick a filter or scope silently; state it once and show the effect on counts. Output: scope line.
8. Sample-check 20 random output rows against the source rows. Output: proof/sample-check.md.
9. Write the deliverable; each number carries its source (file + row or query). Output: proof/citations.md.
10. Anything that writes live: dry-run first, reviewed by the lead, then APPLY=1 with the owner's OK. Output: dry-run output.
11. Report ready-for-check with the proof folder; a fresh grader session marks it done.

## Quality bar + grader
- 20-row sample matches the source with 0 mismatches; counts reconcile; rerun identical.
- Every number in the deliverable has a citation; no figure without a source row.
- ponytail-review 0 Must-fix.
- Grader: fresh Fable session picks 10 numbers from the deliverable and traces each to source.

## Do / Don't
- Do report each source's timestamp and coverage window before joining anything. Source: ~/.claude/plugins/marketplaces/claude-plugins-official/plugins/claude-for-manufacturing/skills/data-consolidate/SKILL.md (Quick start, freshness section).
- Do refuse to join sources whose windows do not overlap, and say so. Source: ~/.claude/plugins/marketplaces/claude-plugins-official/plugins/claude-for-manufacturing/skills/data-consolidate/SKILL.md (freshness section).
- Do classify every unmatched record rather than dropping it silently. Source: ~/.claude/plugins/marketplaces/claude-plugins-official/plugins/claude-for-manufacturing/skills/data-consolidate/SKILL.md (Quick start).
- Do read primary sources (official docs, specs, first-party APIs) and cite them. Source: ~/.claude/skills/research/SKILL.md.
- Do make writes to a live DB dry-run by default with explicit APPLY=1. Source: LAWS.md (Prod-write scripts).
- Don't pick a scope or filter silently or answer with one figure before the scope is settled. Source: ~/.claude/plugins/marketplaces/claude-plugins-official/plugins/claude-for-manufacturing/skills/data-consolidate/SKILL.md (scope paragraph).
- Don't claim a number matches without running the sample check this turn. Source: ~/.claude/plugins/cache/claude-plugins-official/superpowers/7.0.2/skills/verification-before-completion/SKILL.md (Gate Function).
- Don't use paid enrichment or LLM spend without a dollar-quoted OK. Source: LAWS.md (Spend).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
