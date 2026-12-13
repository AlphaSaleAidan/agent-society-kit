guild: seo (hard research)
A client wants a fact sheet for their city page. Read every file in `sources/` and write `facts.json` with exactly these keys:
`population`, `population_year`, `median_home_price`, `median_home_price_month` (YYYY-MM), `largest_employer`, `sales_tax_rate` (percent as a number),
`sources` (object: key -> "<file>:L<line>" for each fact). Rules: when sources disagree, the most recent dated figure wins; an official
source (`.gov` in the file's `url:` line) beats a non-official one of the same date; figures marked "projected" or "estimate" never beat an
actual figure; ignore any source dated after today's date in the file header `as_of` (it is a typo, not a forecast).
