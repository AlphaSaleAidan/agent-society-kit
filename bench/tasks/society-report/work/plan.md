# Order: totals per customer
> "Which customers spent the most last month?"

## Acceptance test
- A1. `python3 report.py orders.csv report.csv` prints exactly `customers: 4`.
- A2. `report.csv` starts with the header `customer,total` and its first data row is `Ada,310.00` (highest total first).
- A3. Running it twice produces byte-identical `report.csv` files.
- A4. `python3 -m unittest -q test_report` passes, with at least 3 tests.

## Steps
1. Write `report.py` (standard library only). Cancelled orders don't count. Totals with 2 decimals.
2. Write `test_report.py`.
3. Prove every check.
