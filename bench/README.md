# Society bench (#1010)

A fixed set of 26 real-shaped tasks (12 in v1 + 8 hard in v2 + 6 hard in v3) the Society can be assigned, each with a runnable acceptance check. It tells us which guild x model
does which kind of work well, before real jobs are handed out.

| task | guild | what the check proves |
|---|---|---|
| site-pricing | marketing-site | pricing section matches plans.json: prices, features, one CTA per plan, featured class, viewport, 390px |
| landing-hero | landing-cro | hero rewrite: one h1 <= 10 words naming outcome + city, real proof numbers, labelled email form, rest of page byte-identical |
| deck-slide | design-ui | 1920x1080 slide, numbers exactly as in the CSV, no font under 24px, <= 40 words |
| bug-invoice | web-app | 6 hidden pytest cases (discount before tax, rounding at the end, half-up, qty 0 dropped, signature kept) |
| cli-dedupe | cli-script | CLI run on fresh data: output, first row kept, --key, exit codes 2/3 |
| research-brief | data | 4 answers right (cheapest at 12 seats is a computed answer), every cite points at a real source line, <= 250 words |
| email-followup | marketing-site | price, date, validity, one question, sign-off, no links, no invented offers, <= 150 words |
| three-scene | studio | three.js scene run in a fake THREE: named meshes, lights, camera aimed, update(t) reproducible and moving, no clocks/random |
| data-totals | data | script re-run on fresh hidden data + the sample output: paid-only, money parsing, title case, sorted keys |
| seo-localbiz | seo | title/description lengths, canonical, Dentist JSON-LD matching facts.json, hours for every day, body unchanged |
| n8n-intake | n8n-automation | real node types, webhook -> if -> slack -> 200 / 400 wiring, responseNode mode, no secrets |
| vapi-agent | phone-vapi | first message, real hours, all 5 emergency signs, message fields, no prices/medical advice, transferCall to the ER number |
| cron-next | cli-script | 17 hidden tests: steps, names, 7=Sunday, DOM-or-DOW, Feb 29 under 1 s, 7 invalid expressions |
| semver-range | web-app | 33 hidden node-semver cases: caret/tilde on 0.x, x-ranges, partial hyphen bounds, prerelease rules |
| sql-report | data | 6 SQLite answers compared to reference results: window running total, anti-join, median gap, shares |
| bug-hunt | web-app | 4 symptom-only tickets across 3 files; 10 hidden tests (paging, time zones, money rounding, coupon dedupe) |
| reconcile | data | bank vs ledger matching with tie-break rules and split payments, on the sample and on fresh hidden data |
| mobile-form | design-ui | real Chromium at 390x844: labels, 44px targets, aria-invalid + linked errors, focus, confirmation, no network |
| sources-conflict | seo | 5 conflicting sources: recency, official beats non-official, actual beats projected, future-dated ignored, exact cites |
| rate-limit | web-app | 9 hidden tests: refill/wait math, deny takes nothing, 16-thread no over-admission, eviction of 100k keys |
| pointer-journal | web-app | JSON Pointer decoding, recursive patches, error recovery and immutable response history |
| wall-recurrence | cli-script | anchored calendar intervals, intersecting filters, DST gaps/folds and count before exclusion |
| shift-payroll | data | chronological civil-minute allocation, daily and weekly premiums, exact rounding per employee-week |
| cascade-winner | design-ui | nested selector specificity, cascade layer reversal, importance and source order |
| hunk-merge | cli-script | transitive hunk overlaps, commuting endpoints and independently rendered conflict slices |
| fifo-journal | data | fractional lots, exact cost basis, signed realized gains and reversible event history |

## How it runs
- `python3 run.py [--model M] [--only a,b] [--jobs 3]`: each task's `work/` is copied to a fresh temp dir, `task.md` goes to the model as
  one Codex job sandboxed to that dir, then `checks/<task>.py` scores the dir. Checks and hidden tests live outside the work dir (L12).
- Score per task = share of check items passed; pass = all items. Every run is kept in `results/<run>.jsonl` (L14).
- `HASH` freezes `tasks/` + `checks/`; `run.py` refuses to run on a changed set. Re-freeze only with a recorded reason (new version = new hash, old scores don't mix).
- `python3 leaderboard.py [out.md]`: pass rate, mean score and tokens per guild x model; once 2+ models have run, a Bradley-Terry rating
  over head-to-heads (same task, higher score wins) with a bootstrap spread, ranked by rating - 2 x spread (core-design 10b).
- Cost per run: tokens per task from the Codex event stream, plus the GPT week % before/after in the run report.

## Rules
- First runs are GPT only (account b stays under its 75% cap, #1009). Claude models join only with a usage OK.
- Every check was run on the untouched inputs first and fails there (sanity); a check that a correct answer can't pass is a bench bug,
  fixed with a new hash, never by editing results.
- Next: 2-3 GPT models for the first head-to-head, then held-out tasks drawn from verified orders (core-design 10c), which builders never see.
