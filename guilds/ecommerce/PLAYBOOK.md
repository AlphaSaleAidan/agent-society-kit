# Ecommerce guild playbook

Delivers working online stores (catalog, product pages, cart, test-mode checkout, shipping, order email) to the owner's merchant clients.

## Plan template
```markdown
# Plan: <store> ecommerce build
the owner's ask (verbatim): "<paste his exact words>"
Goal: <what is sold, to whom, how it ships>
Done when (each is a command or file):
- [ ] catalog data file/table with real SKUs, prices, images from the client, nothing invented
- [ ] product pages carry Product + Offer JSON-LD that validates (seo-schema check)
- [ ] test-mode checkout end to end on a sandbox: cart -> pay with 4242 card -> order row -> webhook received
- [ ] order confirmation email fetched back and read (links curled 200)
- [ ] shipping label (if in scope) generated as PDF_4x6 and eyeballed
- [ ] real-use <preview url> = PASS; society grade ... --real-use >= 8
Proof paths: checkout run log, email fetch-back, label PDF, shots/390, shots/1440
Spend cap: $0 (Stripe sandbox only; no live charges; no label purchase without the owner's OK)
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 Build | website-build | Truth pass, design direction and de-slop gate for the storefront look. |
| 2 Payments | stripe-best-practices | Checkout Sessions, separate sandboxes, restricted keys, webhooks. |
| 3 SEO | seo-ecommerce | Product page optimization and product schema validation. |
| 3 SEO | seo-schema | Detect, validate and generate the JSON-LD for products and offers. |
| 4 Email | email-best-practices | Transactional order email: SPF/DKIM, accessibility, compliance. |
| 5 Test | webapp-testing | Playwright run of the full cart-to-confirmation flow. |

## Protocol
1. Read the ask and the client's real catalog. Write the plan above with the owner's quote. Output: plan file.
2. Catalog: load real products, prices, images; flag anything missing instead of inventing it. Output: catalog file + count check against the client's source.
3. Product and cart pages, built per the website-build direction step. Output: branch + shots at 390 and 1440.
4. Checkout: Stripe Checkout Sessions in a separate sandbox, restricted key, webhook handler verified by signature. Output: Playwright log of a test purchase.
5. Product schema and SEO pass. Output: schema validation result per product page.
6. Order email: send only to a test inbox the owner names, then fetch it back and curl every link. Output: fetched email text. A customer-facing send needs the owner's OK.
7. Shipping (if in scope): labels PDF_4x6, eyeballed before use; no purchase without the owner's OK. Output: PDF path.
8. Gates: real-use, society grade with a fresh grader, ponytail review of the diff. Output: scores + real-use.json.
9. Preview, curl 200 logged-out, report. the owner's OK is required for: going live, live payment keys, any charge-code or payment-routing change, merge, deploy, send, spend.

## Quality bar + grader
- society grade >= 8 on the 390 and 1440 shots against a named real store in the same category, fresh grader, with `--real-use` attached.
- real-use must exercise add to cart, quantity change, empty cart and checkout with real-shaped data.
- ponytail review (no must-fix) on the diff; `Diff: git:<repo>:<base>..<head>` in the plan.
- Test-mode checkout log is mandatory proof; "should work" is not a status.

- Report format to the lead: result in one sentence, scores (machine gate, model grade, real-use), shot and proof paths, preview link, `Skills invoked: ...`.
- Failed twice (score not up by 0.5): change direction or technique, then escalate to the lead with the grader's fix list; no endless loops.
- Nothing goes to a client or a processor from this guild; the leader and the owner send.

## Do / Don't
- Do use Checkout Sessions for one-time payments and a separate sandbox for development. Source: ~/.claude/plugins/cache/claude-plugins-official/stripe/0.11.17/skills/stripe-best-practices/SKILL.md.
- Do use restricted API keys (rk_) rather than secret keys, and never paste a key value anywhere. Source: same stripe-best-practices file ("API key default"); ~/.claude/CLAUDE.md rule 6.
- Do validate Product/Offer JSON-LD and avoid deprecated types. Source: ~/.claude/skills/seo-schema/SKILL.md.
- Do run the whole purchase flow in Playwright and wait for networkidle before inspecting. Source: ~/.claude/skills/webapp-testing/SKILL.md.
- Do fetch the order email back and curl its links before calling it done. Source: ~/.claude/CLAUDE.md rules 1, 2 and 7.
- Don't change payment routing or charge codes without the owner flipping or approving each one. Source: ~/.claude/CLAUDE.md rule 4.
- Don't invent products, prices, reviews or stock. Source: ~/.claude/skills/website-build/SKILL.md section 1.
- Don't count a grade without real-use. Source: ~/.claude/skills/project-tab/SKILL.md ("Real use first").

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
