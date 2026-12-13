# Bench changes (every re-freeze needs a line)
- v1 e296b0956f8b (12-02T06:0x): first freeze, 12 tasks.
- v1.1 (12-02T06:3x): research-brief Q2 check wanted the word "not" next to Bolt; GPT's correct answer ("Bolt offers SMS only through a
  paid partner add-on") failed it. The check now accepts any wording that says Bolt's SMS is not native and fails one that says it is.
  Run 20261202T0610Z rescored on its saved outputs (model not re-run): results/*-rescored-*.jsonl.
- v2 (12-02T07:0x, lead #1010 "harder tasks, aim ~60-80% for the best model"): +8 hard tasks: cron-next, semver-range, sql-report,
  bug-hunt (multi-file, symptoms only), reconcile, mobile-form (Playwright at 390x844), sources-conflict, rate-limit. 20 tasks total.
  Every new check fails on the untouched inputs; sql-report's check passes a reference answer (1.0).
- v2.1 (12-02, #1010 audit): correct false negatives in five checks. Source citations may include the `sources/` path; an awning/canopy
  qualifies as a roof; CTA text may contain a decorative child; a visually hidden form counts as replaced; SQL Q1 may format dollars
  with `printf`, and Q6 may distribute a 0.001 rounding remainder to satisfy the required per-city total of 1. This also exposes
  a Luna Q6 false positive (Waco total 0.999) from the old check. The 20261202T0709Z
  model outputs are unchanged and rescored under the new hash. See audit-v2.md for each original failed item.
- v3 (#1025): pipeline mode. Re-froze the same 20 tasks and hidden checks at aaa635762f94.
  Use run.py --v3 for per-step workers, grades, retries and the whole-task check. --dry-plan
  exercises the stage gate with stubs and writes no scored result. The default runner remains v2.
  For real orders, use python3 bench/v3.py --job-dir <monitor>/jobs/<id> --brief <file>
  --work <dedicated-workspace> --model <model>, adding --rust for orders requiring conversion.
- v3 task set (#1025), 69b300f2d211: 26 tasks. Six additions exercise interacting calendar,
  money, merge and precedence rules to distinguish models that passed all 20 v2.1 tasks.
- v4 (agent-society kit, 12-13): +3 society tasks (society-tally, society-shop, society-report). Each is an order with a plan and an
  acceptance test; the check re-runs the work on fresh data AND checks what the society's Grader checks: a proof index in `proof/`
  naming a file for every acceptance check, and that file showing the check's evidence. Built from real grade failures
  ("Check 5 only half proven ... no console log in the proof files"; "the proof skips one plan check"). Earlier tasks score 1.0 on
  current Claude models, so these are what let the RSI Examiner tell a better builder brief from a worse one (measured: current
  brief 0.32, a brief that asks for per-check proof 0.97). Re-frozen; then society-shop counts only loaded resources as requests.
