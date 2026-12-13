# Required decomposition steps

The runner loads the rows below into the planning prompt and validates each required step before dispatch. The edge-case inventory comes first. For SQL, validate the draft queries before copying them into the final report.

| Tasks | ID | Output | Check |
|---|---|---|---|
| bug-hunt,bug-invoice,cli-dedupe,cron-next,data-totals,rate-limit,reconcile,semver-range | edge-cases | List the hidden edge cases before coding (write edge-cases.md), using the public task requirements. | Read edge-cases.md and verify each boundary or failure mode has a concrete input and expected outcome. |
| sources-conflict,research-brief | citations | Update the requested deliverable so cites point at exact source lines. | For every cite, open the referenced source line and verify it contains the claim or the inputs for the stated calculation. Reject missing or unrelated lines. |
| sql-report | query-review | Write draft.sql with six candidate queries. Run each query and compare to the stated question before writing the file report.sql. | Execute each draft query on shop.db, independently derive expected results from its stated question, and compare columns, values, sorting and per-city share sums. Verify report.sql does not exist yet. |
| site-pricing | plan-cta | Update pricing.html to provide one CTA per plan card. | Inspect every plan article and count its links and buttons. Require exactly one and verify its accessible text is Choose followed by the plan name. |
