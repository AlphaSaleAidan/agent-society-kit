# Safe auto-merge to production: queues, canaries, rollback

Research for the council design. Accessed 2026-11-30. Dates are "last updated" stamps printed on the page where available, otherwise "accessed 2026-11-30".

## 1. Merge queues: keep main green

- **GitHub merge queue.** Tests each PR against the latest base branch plus every PR ahead of it, then merges first-in-first-out only if required checks pass. Failed PRs are dropped and the rest rebuilt. Workflows must listen to the `merge_group` event or the required check is never reported and the merge fails. Settings: build concurrency (1 to 100), status-check timeout, merge method, and "only merge non-failing pull requests". Source: [Managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue), accessed 2026-11-30.
- **GitHub auto-merge.** Merges once all required reviews and checks pass; it "doesn't merge early". It is switched off if someone without write access pushes to the branch. Only required checks count; the page says nothing about non-required ones. Source: [Automatically merging a PR](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/automatically-merging-a-pull-request), accessed 2026-11-30.
- **Mergify.** Speculative parallel checks, batching to cut CI cost, priority rules, pause during a CI outage, freeze windows, scopes. Source: [Mergify merge queue docs](https://docs.mergify.com/merge-queue/), accessed 2026-11-30.
- **bors.** Runs the test suite on the merge commit and pushes to the base branch only if it passes. The public bors-ng instance is being phased out in favour of GitHub Merge Queues. Source: [bors docs](https://bors.tech/documentation/), accessed 2026-11-30.
- Common idea: a PR that passed alone can still break main once combined with earlier merges, so test the combination.
- Graphite's merge queue: not read (not fetched this session).

## 2. Vercel mechanics (our hosting)

- **Instant Rollback.** Re-points production domains to an earlier production deployment, no rebuild, usually seconds. Caveats from the docs: env vars are not rolled back (config can go stale); external APIs, databases and CMSes are not rolled back; only deployments that previously served production are eligible; after a rollback Vercel turns off auto-assignment of production domains, so later pushes to main will NOT go live until someone promotes a deployment; one rollback or promotion job per project at a time (a second gets 409; a job older than 3 minutes counts as stale). REST endpoint: `POST /v1/projects/{id}/rollback/{deploymentId}`. Hobby plan can roll back only to the previous deployment. Source: [Instant Rollback](https://vercel.com/docs/instant-rollback), updated 2026-07-07.
- **Staged production deploy.** Turn off auto-assign of production domains; a push to main creates a "Staged" deployment that only goes live on promote, without rebuild. Source: [Promoting deployments](https://vercel.com/docs/deployments/promoting-a-deployment), updated 2026-06-26.
- **Rolling Releases (canary).** Pro and Enterprise (Pro: one project). Sends a configured fraction (e.g. 5%) of visitors to the new build, with Vercel's own metrics comparing canary and current. Docs describe advancing and aborting as button, CLI or API actions; they describe no built-in automatic abort on bad metrics. External observability must be tagged with the deployment ID to tell canary from base. Vercel "highly recommends" Skew Protection so each user's API calls match their page version. Anyone can force the canary with `?vcrrForceCanary=true`. Source: [Rolling Releases](https://vercel.com/docs/rolling-releases), updated 2026-09-15.
- **Deployment Protection** controls who can open preview and production URLs (Vercel Auth, password, trusted IPs). It is access control, not a quality gate. A protection-bypass secret lets automation (CI, e2e tests) through. Source: [Deployment Protection](https://vercel.com/docs/deployment-protection), updated 2026-09-15.

## 3. How a canary is judged

- **Google SRE Workbook, ch. 16.** Pick a handful of metrics (no more than about a dozen), ranked by how well they show user-visible problems; start from SLIs. For web frontends, HTTP error codes and latency are strong; CPU is noisy. Exclude 4xx (often user error) and cover with black-box checks. Compare canary against a control population running the old version at the same time, not before versus after (time-of-day effects). Also check absolute SLOs, since both groups can degrade together. Thresholds: no fixed numbers; too strict gives false alarms, too loose lets bad canaries through. Start small and look at the clearest signals first (crashes, failed requests). If canary error rate is far from control, pause and roll back or escalate. Source: [Canarying Releases](https://sre.google/workbook/canarying-releases/), 2018.
- **Argo Rollouts.** An AnalysisRun measures metrics against `successCondition` and `failureCondition`; `failureLimit` is how many failed measurements are tolerated (default 0). Results: Successful, Failed, Inconclusive. Failed means automatic abort, canary weight back to zero. Inconclusive pauses for a human. Source: [Analysis](https://argo-rollouts.readthedocs.io/en/stable/features/analysis/), accessed 2026-11-30.
- **Flagger.** Loops at an interval (default 60s), shifts traffic in steps, runs metric checks and webhooks (conformance and load tests). When failed checks reach `threshold`, it rolls back automatically. Source: [How it works](https://docs.flagger.app/usage/how-it-works), accessed 2026-11-30.
- **LaunchDarkly guarded rollouts.** Serves a new flag variation in steps while watching chosen metrics. A regression is a statistically significant negative impact (sequential testing). Can pause, notify, or roll back automatically if enabled; if a step does not collect the minimum number of contexts, it rolls back. Source: [Guarded rollouts](https://launchdarkly.com/docs/home/releases/guarded-rollouts), accessed 2026-11-30.
- Argo and Flagger need Kubernetes; they are the pattern to copy, not tools we can drop onto Vercel.

## 4. Release engineering and failure rates

- Google SRE book: almost all changes require code review; approvals and deploys are gated; canaries start "a few jobs" in production after system tests; rollout pace matches risk; and "configuration changes are a potential source of instability". Source: [Release Engineering](https://sre.google/sre-book/release-engineering/), accessed 2026-11-30 (page shows no date).
- DORA defines change fail rate as the share of deployments needing immediate intervention after release (rollback or hotfix), plus failed-deployment recovery time. No benchmark values on the page. Source: [DORA metrics](https://dora.dev/guides/dora-metrics/), updated 2026-01-05.
- DORA: small batches matter more with generative AI; AI is "an amplifier" of existing strengths and weaknesses. Sources: [small batches](https://dora.dev/capabilities/working-in-small-batches/), 2025-12-08; [2025 report](https://dora.dev/research/2025/dora-report/), 2025.
- Google reviewer guide: small changes are "easier to roll back" ([small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html), accessed 2026-11-30).

## 5. What must pass before an unattended merge (synthesis)

Each item below is supported by the sources above; the combination is my proposal.
1. All required checks green on the merge-queue commit (merge_group), not just the PR branch.
2. Approval tied to the head SHA; void on any new push (Copilot behaviour, [docs](https://docs.github.com/en/copilot/concepts/agents/code-review)).
3. Preview deployment built and smoke tests run against it, using the protection-bypass secret.
4. A named rollback target (the current production deployment ID) recorded before promote.
5. Production deploy staged, not auto-assigned, so the merger controls promote.

## 6. How rollback gets triggered automatically

Vercel docs show rollback and rolling-release abort as API calls, not as an automatic feature, so the council must supply the judge:
- A watcher polls canary versus base on a small set of signals for a fixed window (error rate, p95 latency, a synthetic "real use" journey), per the SRE Workbook method: concurrent control, absolute SLO check, a handful of metrics.
- On breach (Argo-style `failureLimit`), it calls the rollback endpoint, then opens an incident note. Inconclusive (too little traffic) pauses and goes to the digest, as Argo does.
- Low-traffic client sites will often have too little traffic to judge a 5% canary statistically (our reasoning, not a measured fact about our sites; the SRE Workbook only says a canary stopped after "just a handful of queries" gives no useful signal and gives no minimum number). LaunchDarkly rolls back when sample minimums are not met. Synthetic probes must carry the weight.
- After rollback Vercel stops auto-assigning, which doubles as a freeze: the merge queue should pause (Mergify has pause) until a human or the fix PR promotes.

## 7. What should never auto-merge

Evidence is indirect, mostly the limits of rollback itself: rollback does not undo database or external API changes, env vars, or sent messages ([Instant Rollback](https://vercel.com/docs/instant-rollback)); config changes are a known instability source ([SRE book](https://sre.google/sre-book/release-engineering/)). So: database migrations, payment and charge routing, anything that sends email or messages, auth and permissions, secrets and env changes, infra and CI config, branch protection, and the reviewer and merger's own config.

## Searched for / not found / contradicting evidence

- Searched: Graphite merge queue docs, Vercel built-in automatic abort on metrics. Not read / not found; Vercel docs show manual or API abort only.
- Not found: a primary source quantifying change failure rate for AI-authored changes, or one proving auto-merge-without-human lowers or raises failures. DORA gives definitions but no benchmark values on the pages read.
- Not found: a vendor or paper giving a threshold for canary error-rate deltas; the SRE Workbook explicitly gives no numbers.
- Not found: a primary source on safe database-migration practice (expand and contract). I cite only the rollback limits.
- Possible contradiction: GitHub's "only merge non-failing pull requests" off setting allows a group to pass if the last PR passes, which the docs call adding risk. Keep it on.
- Not found: a source on minimum traffic for a statistically valid canary; the "low traffic" claims in section 6 and the council section are our reasoning.
- Skew Protection is recommended but its details were not read.
- Argo, Flagger and LaunchDarkly docs carry no date; accessed 2026-11-30.

## What this means for the council

1. **Merger seat merges only through the merge queue** (GitHub merge queue) with `merge_group` workflows; required checks include tests, types, build, lint, secret scan, reviewer status, preview smoke tests.
2. **Never merge on a stale approval.** Merger verifies approval SHA equals head SHA and that the reviewer's round cap was not exceeded.
3. **Stage production, do not auto-assign.** Merger records the current production deployment ID as the rollback target, promotes the new one, and watches.
4. **Canary judge is ours.** Metrics: 5xx rate, p95 latency, one or two synthetic user journeys (real-use tests), compared with the old deployment at the same time, plus absolute thresholds. Use Rolling Releases where the plan allows; otherwise promote then probe for 10 to 15 minutes. The window length and thresholds are my proposal; the sources give none.
5. **Automatic rollback by API** on breach: call the rollback endpoint, pause the queue, post to the digest. Test the rollback path weekly on a dummy project; it is useless if untried.
6. **Rollback is not a cure for data changes.** Anything touching a database, sends, charges or env vars is not eligible for auto-merge.
7. **Risk tiers.** Tier 0 (docs, copy, tests): checks plus reviewer, merge. Tier 1 (client-site UI and logic, under 100 lines, no data, auth or payments): plus preview smoke test, canary probe, auto-rollback. Tier 2 (internal tools with writes, dependency bumps, iOS server side): plus second seat, flag-guarded or a quiet-hours window, daily cap on merges. Tier 3 (payments, sends, legal text, auth, secrets, migrations, infra, CI, branch protection, reviewer or merger config): no auto-merge; second-seat check, daily caps, digest, human decision.
8. **Rate-limit the pipeline.** One production promotion at a time per project (Vercel enforces one job at a time), and a daily cap per project; three auto-rollbacks in a day freezes that project's auto-merge until a human clears it.
9. **Track DORA's two numbers** (change fail rate, time to recover from a failed deploy) per project in the daily digest; if change fail rate climbs, tighten tiers rather than loosen review.
10. **Low-traffic caveat.** Our reasoning, to be checked against real traffic numbers: client sites probably will not have enough traffic for statistical canaries; rely on synthetic probes and keep the Tier 1 line small.
