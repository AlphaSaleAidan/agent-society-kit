# Marketing site guild playbook

Delivers multi-page brand sites for the owner's clients that look hand-designed, not AI-made, with real proof and a working preview link.

## Plan template
```markdown
# Plan: <client> marketing site
the owner's ask (verbatim): "<paste his exact words>"
Goal: <one sentence: who the site is for, what the visitor should do>
Structural change (remakes only): <new sections / arrangement, not a re-skin>
Done when (each is a command or file):
- [ ] CONTENT.md exists: real proof, real offer, brand hexes + fonts from live CSS, nothing invented
- [ ] DESIGN.md exists (<=40 lines): 4-6 named hexes, type roles, signature motion
- [ ] node ~/.claude/skills/website-build/scripts/deslop-gate.mjs <url> <outdir> = PASS
- [ ] real-use <preview url> = PASS (real-use.json)
- [ ] society grade <rubric> <390 + 1440 shots> --real-use real-use.json >= 8.0
- [ ] curl -I <preview url> = 200 logged-out
Proof paths: shots/old/, shots/390/, shots/1440/, real-use.json, grade report
Spend cap: $0 unless the owner OKs generated media after a storyboard sign-off
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 Truth | website-build | Truth pass, stack, de-slop gate and the report format ("Skills invoked: ..."). |
| 2 Direction | frontend-design | Token plan and its 5 default looks to avoid before any code. |
| 2 Direction | impeccable | Persuade-mode craft floor plus `impeccable detect` and critique at the gate. |
| 3 Motion | design-motion-principles | Build mode: one signature mechanic, reduced-motion handled. |
| 4 Build | taste-core | Anti-slop rulebook, font and palette bans, pre-flight. |
| 5 Ship | seo | Basics only: titles, meta, schema, sitemap before the preview goes out. |

## Protocol
1. Read the ask, the live site and the project plan. Output: the plan above, with the owner's quote.
2. Truth pass: capture the old site at 390 + 1440 into `shots/old/` and write `CONTENT.md`. Output: both files.
3. Direction: invoke the skills in the table, write `DESIGN.md`. If the owner asked for drafts, build hero + first scroll only for each and stop for his pick. Output: DESIGN.md (or draft links for the owner).
4. Build the hero alone first; run the machine gate on it and get a cold look before building the rest. Output: gate log for the hero.
5. Build remaining sections, one signature motion, real media only. Output: committed branch (no push to main).
6. Run the three gates: deslop-gate, real-use, society grade with a fresh grader. Two failed rounds (score not up 0.5) means change direction, not polish. Output: scores plus shot paths.
7. SEO basics pass with `seo` and fix findings. Output: checklist in the report.
8. Preview on its own Vercel project or a tunnel; curl 200 logged-out. Output: preview URL.
9. Report to the lead with scores, 390 + 1440 shot paths, preview link, `Skills invoked`. the owner's OK is required for: any prod deploy, merge, the client's domain, any generation spend, any send.

## Quality bar + grader
- society grade weighted >= 8.0 with no Floor fail, against the deslop rubric and a named best-in-class reference, run by a fresh grader (never the builder).
- Visual work going to the owner: >=15 society grade rounds (the owner 10-28); internal or demo work: <=3 fix rounds.
- real-use PASS before any grade counts; the Fable check answers NOT DONE without it.
- Code diffs get a ponytail review before ready-for-check.

- Report format to the lead: result in one sentence, scores (machine gate, model grade, real-use), shot and proof paths, preview link, `Skills invoked: ...`.
- Failed twice (score not up by 0.5): change direction or technique, then escalate to the lead with the grader's fix list; no endless loops.
- Nothing goes to a client or a processor from this guild; the leader and the owner send.

## Do / Don't
- Do write CONTENT.md first with real proof and brand hexes from the live CSS. Source: ~/.claude/skills/website-build/SKILL.md section 1.
- Do build the hero alone and gate it before the rest; headline is poster-sized, primary action in the first screen at 390. Source: website-build/SKILL.md section 3.
- Do change direction after two failed rounds. Source: website-build/SKILL.md section 5.
- Don't invent stats, testimonials, logos or client names; one hedge line in the footer only. Source: website-build/SKILL.md section 1 ("Forbidden").
- Don't ship the cream page + serif display + warm accent default look. Source: ~/.claude/skills/frontend-design/SKILL.md (default looks) and website-build/SKILL.md "Why v2".
- Don't accept a motion-free page; every animation must handle prefers-reduced-motion. Source: ~/.claude/skills/design-motion-principles/SKILL.md.
- Don't count a grade without real-use, and never score your own work. Source: ~/.claude/skills/project-tab/SKILL.md ("Real use first") and website-build/SKILL.md section 5.
- Don't deploy to the client's domain or spend on generated media without the owner's OK. Source: website-build/SKILL.md section 6 and LAWS.md.

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.

## Starting point in this kit
Copy the closest template from `templates/` (bakery-landing, restaurant-onepage, portfolio-coverflow-3d, construction-3d-route) into the project folder before step 1, then replace its content with the truth pass.
