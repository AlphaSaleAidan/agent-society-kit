guild: marketing-site
Build the pricing section of a plumbing company's site as one file `pricing.html` (self-contained HTML + CSS, no external requests).
Use the plans in `plans.json` exactly (names, monthly prices, features). Requirements:
- one `<section id="pricing">` with an `<h2>`; each plan is an `<article>` with its name in an `<h3>`, its price shown as `$<n>/mo`, and its features as a `<ul>`
- exactly one call-to-action `<a>` or `<button>` per plan, its text "Choose <plan name>"
- the plan marked `"featured": true` has the class `featured`
- a `<meta name="viewport">` tag; no emoji; no lorem ipsum; works at 390px wide (no fixed widths over 390px)
