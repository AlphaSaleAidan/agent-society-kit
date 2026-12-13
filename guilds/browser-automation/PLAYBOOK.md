# Browser automation guild playbook
Delivers scrapers and site-driving bots (headless runs with stable selectors, rate limits and robots rules respected) to the owner's tabs and the box's jobs.

## Plan template
```markdown
# Plan: <target site> <scraper | bot>
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: from these pages, produce this data / perform this action>
Target pages: <URLs>  Account/login needed? yes/no (never someone else's account)
Robots + terms checked: <robots.txt allows path? yes/no, terms note>
Rate limit: <requests per minute, delay between pages>  Max pages per run: <n>
Done when (each has a command or file):
- [ ] Recon: rendered page screenshot and selector list per page: proof/recon/
- [ ] Headless run on 3 real pages returns the expected fields: proof/run.json
- [ ] 20-row sample compared by eye to the live page: proof/sample-check.md
- [ ] Run twice: same output, no crash, delays honored: proof/rerun.txt
- [ ] Failure path (page missing, selector gone) exits with a clear error, not empty success: proof/failure.txt
Grader: a fresh session with no build context re-runs the checks above (never the builder).
Report: "ready-for-check" with the proof folder path and each check's result.
Proof paths: <repo>/proof/browser/
Spend cap: $0 (local Chromium only). Proxy, captcha or paid scraper service = dollar-quoted OK first.
Needs the owner's OK: anything that logs in, posts, submits a form or sends on a live site; any spend.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | webapp-testing | Playwright recon-then-action pattern: wait for networkidle, screenshot, read the rendered DOM, then pick selectors. |
| 2 | agent-browser | Accessibility-tree snapshots and element refs for driving real sites; load its own CLI guide before using it. |
| 3 | diagnosing-bugs | When a selector or run flakes, build a deterministic replay loop before changing code. |
| 4 | ponytail-review | Reviews the bot for retry storms, unbounded loops and swallowed errors. |
| 5 | verification-before-completion | Fresh run output and sample check before any "works" claim. |

## Protocol
1. Fetch robots.txt and read the terms for the target; note allowed paths and a crawl delay. Output: robots note in the plan. If the site forbids it, stop and tell the owner.
2. Check for an official API or export first; a documented API beats scraping. Output: one line in the plan.
3. Recon: open each page headless, wait for networkidle, screenshot, list candidate selectors. Output: proof/recon/.
4. Pick role- or text-based selectors, not long CSS chains; add explicit waits for the element. Output: selector table.
5. Write the run with a per-request delay, a page cap, and a timeout; log every request. Output: script path.
6. Run through `heavy` at nice 15 (at most 2 browser agents box-wide). Output: proof/run.json.
7. Sample-check 20 rows against the live page. Output: proof/sample-check.md.
8. Break it on purpose (bad URL, removed selector); it must fail loudly. Output: proof/failure.txt.
9. Run ponytail-review; fix Must-fix. Output: review notes.
10. Anything that logs in, submits, posts or sends: stop and ask the owner with the exact action. Output: his OK in the thread.
11. Report ready-for-check with the proof folder; a fresh grader session marks it done.

## Quality bar + grader
- 3 real pages and a 20-row sample match the live site; second run gives the same output.
- Failure path exits non-zero with a clear message; delays and page cap visible in the log.
- ponytail-review 0 Must-fix.
- Grader: fresh Fable session re-runs one page and compares to a live screenshot.

## Do / Don't
- Do wait for networkidle on dynamic pages before reading the DOM. Source: ~/.claude/skills/webapp-testing/SKILL.md (Common Pitfall).
- Do use role or text locators, not brittle CSS chains. Source: https://playwright.dev/docs/best-practices (Use locators).
- Do keep each run isolated with no dependence on the last one. Source: https://playwright.dev/docs/best-practices (Make tests as isolated as possible).
- Do read robots.txt first, and remember it is a request to honor, not access authorization or a permission slip. Source: https://www.rfc-editor.org/rfc/rfc9309.html (section 1).
- Do load agent-browser's own guide with `agent-browser skills get core` before first use. Source: ~/.claude/skills/agent-browser/SKILL.md (Start here).
- Do run browsers through `heavy` with at most 2 browser agents box-wide. Source: LAWS.md (Box safety).
- Don't claim "scraped" without a sample compared to the live page. Source: ~/.claude/plugins/cache/claude-plugins-official/superpowers/7.0.2/skills/verification-before-completion/SKILL.md (Gate Function).
- Don't use the GPU PC or log in to accounts that are not ours. Source: LAWS.md (Box safety; PROVE section).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
