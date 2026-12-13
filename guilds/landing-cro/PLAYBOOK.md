# Landing + CRO guild playbook

Delivers one-page offers and measurable conversion tests to the owner's clients, with tracking in place and a test plan they can run.

## Plan template
```markdown
# Plan: <offer> landing page
the owner's ask (verbatim): "<paste his exact words>"
Goal: <one conversion: lead, booking, purchase> from <traffic source>
Baseline: <current conversion rate and weekly traffic, or "none yet">
Done when (each is a command or file):
- [ ] OFFER.md: the offer, price, guarantee, one primary CTA, real proof only
- [ ] page live on a preview; primary CTA visible at 390 without scrolling
- [ ] analytics events fire for view, CTA click, form submit (network log attached)
- [ ] AB-PLAN.md: hypothesis, one variable, sample size, duration, stop rule
- [ ] real-use <preview url> = PASS; society grade ... --real-use >= 8
- [ ] copy passes the regression gate vs the previous version / best public competitor page
Proof paths: shots/390, shots/1440, events-log.json, AB-PLAN.md, regression table
Spend cap: $0; no ad spend and no send without the owner's OK
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 Offer | offers | Fix the offer before the copy; better copy on a weak offer compounds slowly. |
| 2 Copy | copywriting | Headline, CTA and section copy against the page's one conversion goal. |
| 3 Page | cro | Audit headline, CTA hierarchy and scannability; one clear primary action. |
| 4 Measure | analytics | Event tracking plan where every event informs a decision. |
| 5 Test | ab-testing | Single-variable test with a pre-set sample size and no early peeking. |

## Protocol
1. Read the ask, the client's real offer and any existing numbers. Write the plan with the owner's quote. Output: plan + OFFER.md.
2. Offer pass with `offers`; change the offer itself if it is weak before touching copy. Output: OFFER.md with the diagnosis.
3. Draft copy with `copywriting`; write the page with a real-proof slot where proof is missing, never a fake testimonial. Output: copy file and first build.
4. Run a `cro` audit on the built page and fix primary-CTA, headline and hierarchy findings. Output: audit notes with fixes.
5. Add analytics events and prove they fire in the browser network log. Output: events-log.json.
6. Write AB-PLAN.md: one variable, baseline, minimum detectable lift, sample size, duration, stop rule. Output: AB-PLAN.md. Do not start a live test without the owner's OK.
7. Gates: real-use, fresh-grader society grade against a named strong landing page in the category, regression head-to-head on the copy (new vs previous vs best public). Output: scores and "won X/N, median length A vs B words".
8. Preview, curl 200 logged-out, report with shots. the owner's OK is required for: going live, ad spend, any send, merge, deploy.

## Quality bar + grader
- society grade >= 8 from a fresh grader against a named best-in-class page, real-use PASS attached.
- Copy is written content, so the regression gate applies: it must win head-to-head and not be longer (STANDARDS / project-tab rule).
- Honest lift claims only: single-component changes typically give 10-40%, never promise 5x.

- Report format to the lead: result in one sentence, scores (machine gate, model grade, real-use), shot and proof paths, preview link, `Skills invoked: ...`.
- Failed twice (score not up by 0.5): change direction or technique, then escalate to the lead with the grader's fix list; no endless loops.
- Nothing goes to a client or a processor from this guild; the leader and the owner send.

- Every metric shown in the report comes from a named source (analytics export or the client); estimates are labelled as estimates.

## Do / Don't
- Do fix the offer before the copy. Source: ~/.claude/skills/offers/SKILL.md ("The offer is the thing, not the page").
- Do keep one clear primary CTA, visible without scrolling, with value-first button copy. Source: ~/.claude/skills/cro/SKILL.md (CTA section).
- Do give every tracked event a decision it informs; quality over quantity. Source: ~/.claude/skills/analytics/SKILL.md.
- Do test a single variable with a sample size set in advance. Source: ~/.claude/skills/ab-testing/SKILL.md.
- Don't peek and stop a test early. Source: ~/.claude/skills/ab-testing/SKILL.md.
- Don't invent testimonials, numbers or logos; leave a designed slot instead. Source: ~/.claude/skills/website-build/SKILL.md section 1.
- Don't ship copy on a higher score alone; run the blind head-to-head. Source: ~/.claude/skills/project-tab/SKILL.md ("Regression gate").
- Don't promise lifts above 10-40% for one change. Source: ~/.claude/skills/offers/SKILL.md (Diagnostic Loop).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
