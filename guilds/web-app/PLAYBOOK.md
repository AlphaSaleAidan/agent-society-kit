# Web app guild playbook

Delivers apps with login, data and dashboards that survive real use, for the owner's clients and his own products.

## Plan template
```markdown
# Plan: <app> web app
the owner's ask (verbatim): "<paste his exact words>"
Goal: <who logs in, what they do, what data they see>
Done when (each is a command or file):
- [ ] data model + migrations committed; RLS enabled on every exposed table
- [ ] auth works: sign up, log in, log out, wrong-password, expired session
- [ ] every screen renders with real-shaped data (seed file from the real source shape)
- [ ] break-ui worst-case toggle run on each list/table/card; findings fixed
- [ ] real-use <preview url> --auth <state.json> = PASS (every control clicked)
- [ ] society grade ... --real-use real-use.json >= 8
- [ ] diff passes ponytail review: Diff: git:<repo>:<base>..<head>
Proof paths: real-use.json, shots/390, shots/1440, test output, migration list
Spend cap: $0 unless the owner OKs a paid service
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 Data + auth | supabase | Schema, auth, RLS and the "verify with a test query" rule. |
| 2 Build | vercel-react-best-practices | Waterfall and bundle rules for React/Next code. |
| 2 Build | shadcn | Token-based component source (bg-background etc.), no ad-hoc hex. |
| 3 Edge cases | break-ui | Worst-case data toggle to find overflow and empty-state breaks. |
| 4 Phone | mobile-native | 100dvh, 16px inputs, tap and safe-area fixes for phone use. |
| 5 Test | webapp-testing | Playwright scripts to drive every screen and control. |

## Protocol
1. Read the ask and any existing data. Write the plan with the owner's quote. Output: plan file.
2. Data model first: tables, constraints, RLS policies matching the real access model. Output: migration files plus a test query result per policy.
3. Auth next, then screens one at a time, with seed data copied from the real source shape (never lorem ipsum, never "test"). Output: branch and a shot per screen.
4. Run break-ui on every list, table and card; fix what breaks in the component. Output: findings list with fixes.
5. Check 390 and 1440, tap targets, input zoom, dvh. Output: shots at both sizes.
6. Write Playwright tests for login, the main create/edit/delete flow and one empty state. Output: test run log, all passing.
7. Run `real-use <preview> --auth <state.json>` through `heavy`; fix every crash, console error, dead button, stale or empty data. Writes only on a preview with its own data. Output: real-use.json PASS.
8. Fresh-grader society grade with `--real-use`, then ponytail review of the diff. Output: scores.
9. Report. the owner's OK is required for: merge, prod deploy, prod database changes, any paid service, any send.

## Quality bar + grader
- society grade >= 8 from a fresh grader against a named best-in-class app in the same category (screenshots), `--real-use` attached.
- real-use PASS first; it clicks every control and fails on crashes, console/network errors and dead links.
- ponytail review for code: smallest correct change, tests for new logic, no must-fix.
- Regression gate does not apply unless the app generates written answers; then run the blind head-to-head.

- Report format to the lead: result in one sentence, scores (machine gate, model grade, real-use), shot and proof paths, preview link, `Skills invoked: ...`.
- Failed twice (score not up by 0.5): change direction or technique, then escalate to the lead with the grader's fix list; no endless loops.
- Nothing goes to a client or a processor from this guild; the leader and the owner send.

## Do / Don't
- Do enable RLS on every table in an exposed schema and write policies from the real access model. Source: ~/.claude/skills/supabase/SKILL.md.
- Do verify each fix with a test query; a fix without verification is incomplete. Source: ~/.claude/skills/supabase/SKILL.md ("Verify your work").
- Do remove request waterfalls and trim bundles first; they are the CRITICAL categories. Source: ~/.claude/skills/vercel-react-best-practices/SKILL.md.
- Do build surfaces from tokens (bg-background, text-foreground, border-border), not hex. Source: ~/.claude/plugins/cache/claude-plugins-official/vercel/0.50.0/skills/shadcn/SKILL.md.
- Do use plausible or schema-backed worst-case data, changed at the fixture boundary. Source: ~/.claude/skills/break-ui/SKILL.md (Hard Rules).
- Don't set user-scalable=no; fix input font size to 16px instead. Source: ~/.claude/skills/mobile-native/SKILL.md.
- Don't inspect a dynamic page before networkidle. Source: ~/.claude/skills/webapp-testing/SKILL.md.
- Don't count a 7.5 grade as done without real-use. Source: ~/.claude/skills/project-tab/SKILL.md ("Real use first", HQ crash example).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
