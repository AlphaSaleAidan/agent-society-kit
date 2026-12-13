guild: data
Write `totals.py` that reads `orders.csv` and writes `totals.json`: for each region, `{"orders": n, "revenue": x, "avg_order": y}` using only
rows with status `paid` (case-insensitive, trimmed); revenue is the sum of `amount` (amounts may have `$` and thousands commas);
round money to 2 decimals; regions trimmed and title-cased; keys sorted. Then run it so `totals.json` exists. Standard library only.
