# Design / UI guild playbook

Delivers screens, components and motion that use the product's real brand tokens and pass a visual grade, to the tabs and clients that ask for UI work.

## Plan template
```markdown
# Plan: <screen or component> UI
the owner's ask (verbatim): "<paste his exact words>"
Goal: <what surface, for whom, what it must feel like>
Brand source: <path to tailwind.config / tokens / CSS vars; never invented>
Structural change: <new sections / arrangement / interaction, not a colour swap>
Done when (each is a command or file):
- [ ] palette and type pulled from the real config (paths listed)
- [ ] structure built before motion; one motion pass with reduced-motion handled
- [ ] element screenshots at 390 and 1440, deviceScaleFactor 1, downscaled <=1400px
- [ ] break-ui worst-case run on any data-driven component
- [ ] real-use <preview url> = PASS where it is an app or site
- [ ] society grade <rubric> <shots> >= 8 vs a named best-in-class reference
Proof paths: shots/390, shots/1440, grade report, tokens diff
Spend cap: $0
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 Direction | taste-core | Brief inference, three dials and anti-slop bans before any code. |
| 2 Craft | impeccable | Design-director craft, modes, critique and audit commands. |
| 3 Motion | design-motion-principles | Build or audit mode; frequency gate and mandatory reduced-motion. |
| 4 Review | web-design-guidelines | Checks code against the current Web Interface Guidelines. |
| 5 Edge cases | break-ui | Worst-case data so layouts hold under real content. |
| 6 Phone | mobile-native | Removes the "website in a browser" tells on touch devices. |

## Protocol
1. Read the ask and the product's token files. Write the plan with the owner's quote. Output: plan file listing token sources.
2. Write a one-line Design Read and set the dials with `taste-core`; if the brief is ambiguous ask one question. Output: Design Read line.
3. Structure first: layout, hierarchy, states (hover, focus, empty, loading, error). Output: branch plus first shots.
4. Motion pass: decide whether it should animate at all, then use transform/opacity, exits and reduced-motion. Output: motion list with durations.
5. Run break-ui on data-driven pieces and mobile-native checks on touch surfaces. Output: findings and fixes.
6. Screenshot the specific element at 390 and 1440 (deviceScaleFactor 1), hide overlapping layers via page.evaluate, downscale to <=1400px before viewing; never view a raw full-res canvas. If a WebGL capture is blank, say so and ask. Output: shot files.
7. Review code with `web-design-guidelines`, then fresh-grader society grade against a named real product's screenshots. Redesigns also run old vs new side by side. Output: grade report.
8. Report scores and shot paths. the owner's OK is required for: merge, prod deploy, any generated-media spend, any send.

## Quality bar + grader
- society grade >= 8 from a fresh grader, strict calibration, against real best-in-class screenshots; visual work going to the owner needs >=15 society grade rounds, internal work <=3 fix rounds (the owner 10-28).
- Redesigns pass only if the change is structural: new sections, different arrangement, interactive elements.
- real-use PASS when the surface is an app or site; ponytail review on code diffs.

- Report format to the lead: result in one sentence, scores (machine gate, model grade, real-use), shot and proof paths, preview link, `Skills invoked: ...`.
- Failed twice (score not up by 0.5): change direction or technique, then escalate to the lead with the grader's fix list; no endless loops.
- Nothing goes to a client or a processor from this guild; the leader and the owner send.

## Do / Don't
- Do pull the real palette and fonts from the product config; never invent a palette. Source: ~/.claude/CLAUDE.md (Website design principles) and ~/.claude/skills/website-build/SKILL.md section 1.
- Do infer the brief and set the dials before generating. Source: ~/.claude/skills/taste-core/SKILL.md section 0 and 1.
- Do run the frequency gate first: rarely seen motion can be rich, constant UI should be near-silent. Source: ~/.claude/skills/design-motion-principles/SKILL.md ("The Frequency Gate").
- Do handle prefers-reduced-motion on every animation. Source: ~/.claude/skills/design-motion-principles/SKILL.md.
- Do use inline stroke SVG icons only, no colour emoji. Source: ~/.claude/CLAUDE.md and ~/.claude/skills/taste-core/SKILL.md section 3.C and 3.D.
- Don't ship a colour or copy swap on the same layout as a "redesign". Source: ~/.claude/CLAUDE.md (Redesigns must be structural).
- Don't use templated type tells: no single accented word in headlines, no all-caps labels. Source: ~/.claude/skills/frontend-design/SKILL.md.
- Don't test layouts with tidy demo data only. Source: ~/.claude/skills/break-ui/SKILL.md.

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
