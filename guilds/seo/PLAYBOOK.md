# SEO guild playbook
Delivers audits, briefs, schema fixes and rank/speed checks for a site the owner owns or a client site the owner names, as files he can open and a plan he can approve.

## Plan template
```markdown
# Plan: <site> SEO <audit | brief | fix>
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: what is better on which URL, measured how>
Scope: <URLs / sitemap section>  Out of scope: <anything not named>
Reference to beat: <top 3 live ranking pages for the target keyword, URLs>
Rollback: <how to revert the change, e.g. git revert of the branch commit>
Owner of the live site / who deploys: <name>
Done when (each has a command or file):
- [ ] Audit file lists every finding with severity + URL: proof/audit.md
- [ ] Each fixed page re-run through seo-page: 0 Critical, proof/page-<slug>.md
- [ ] Schema validates: proof/schema-<slug>.json + validator output
- [ ] Baseline taken BEFORE edits and compared AFTER: proof/drift-compare.md shows no unintended change
- [ ] curl -sI <url> = 200 and canonical self-referencing: proof/curl.txt
Proof paths: <repo>/proof/seo/
Spend cap: $0 (free Google APIs + crawl only). Any paid data tool = ask the owner with a dollar figure first.
Needs the owner's OK: prod deploy, any email/outreach, any paid tool.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | seo-drift | Take the "known good" baseline of title, canonical, schema, CWV before touching anything (`/seo drift baseline <url>`). |
| 2 | seo-technical | Crawlability, indexability, security, JS rendering, AI-crawler rules; the audit's backbone. |
| 3 | seo-content-brief | Competitive brief per page: SERP gaps, per-section word counts, intent; improve mode for existing pages. |
| 4 | seo-schema | Detect, validate and write JSON-LD; knows which types are deprecated or retired. |
| 5 | seo-google | Real field data (CrUX, PageSpeed, Search Console) for the rank/CWV check; free tiers. |
| 6 | seo | Umbrella router (`/seo audit`, `/seo page`) when the job is a full-site audit; also the final drift compare. |

## Protocol
1. Write the plan from the template; paste the owner's words. Output: `plan.md`.
2. Baseline the target URLs with seo-drift. Output: stored baseline + `proof/drift-baseline.md`.
3. Run `/seo audit <url>` (or seo-technical + seo-page per URL). Output: `proof/audit.md`, findings ranked Critical/Warning/Info.
4. Pick intent per page, then write one brief per page to change. Output: `proof/brief-<slug>.md`.
5. Draft the on-page edits and JSON-LD on a branch, never main. Output: a diff and `proof/schema-<slug>.json`.
6. Check credentials tier first, then pull field data (CWV, indexation). Output: `proof/cwv.md` with numbers and the tier used.
7. Re-run seo-page and `/seo drift compare`. Output: `proof/page-<slug>.md`, `proof/drift-compare.md`.
8. Preview link to the owner. Prod deploy, merge or any client send waits for his OK for that specific action.
9. Fresh grader reviews (see below). Output: `proof/grade.md`.

## Quality bar + grader
- Written content (briefs, page copy): regression gate, a fresh grader scores >= 8/10 against the top 3 live ranking pages for the target keyword, and the new copy must beat the old version without getting longer.
- Code (templates, schema injection): ponytail review plus one runnable check per change (e.g. a script that fails if the canonical or JSON-LD goes missing).
- Site changes: drift compare shows only intended changes; no new Critical in seo-technical.
- Grader: a fresh subagent that never saw the build, given the brief and the owner's quote, not the builder's claims.
- Report: the fresh grader's file plus the drift compare go to the owner together; worst finding first.

## Do / Don't
- Do take a drift baseline before any edit and compare after. Source: ~/.claude/skills/seo-drift/SKILL.md ("Capture baselines, detect regressions").
- Do state the Google API credential tier before running commands; free key = pagespeed/crux only, GSC needs OAuth or a service account. Source: ~/.claude/skills/seo-google/SKILL.md (Credential Tiers).
- Don't recommend HowTo schema (deprecated) or FAQPage for rich results (retired May 2026); keep existing FAQPage as an AI-citation signal. Source: ~/.claude/skills/seo-schema/SKILL.md (Schema Type Status).
- Do put time-sensitive JSON-LD (Product, Offer) in the server-rendered HTML, not injected by JS. Source: ~/.claude/skills/seo-schema/SKILL.md (JSON-LD and JavaScript rendering).
- Don't block Googlebot when blocking AI trainers; `Google-Extended` does not affect Search or AI Overviews. Source: ~/.claude/skills/seo-technical/SKILL.md (AI Crawler Management).
- Do check page basics: one H1, title 50-60 chars, meta description 150-160, canonical present. Source: ~/.claude/skills/seo-page/SKILL.md (On-Page SEO).
- Do prefer improving an existing page over a rewrite, and filter non-competitors (Wikipedia, Reddit, directories) out of the SERP comparison. Source: ~/.claude/skills/seo-content-brief/SKILL.md (Improve mode, Analyse SERPs).
- Don't ship, merge, deploy or email without the owner's OK for that action; no metered spend without a dollar-quoted OK. Source: LAWS.md (Branches and shipping, Spend).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
