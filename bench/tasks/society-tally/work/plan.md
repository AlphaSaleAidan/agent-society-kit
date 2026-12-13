# Order: tally paid sales
> "I need a quick tool that adds up what we actually got paid."

## Acceptance test
- A1. `python3 tally.py sales.csv` prints exactly `total: 1234.50` (rows with status `paid` only; amounts may have `$` and commas).
- A2. `python3 tally.py empty.csv` prints `total: 0.00` and exits with code 0.
- A3. `python3 tally.py nope.csv` exits with code 2, prints a one-line error on stderr, and shows no traceback.
- A4. `python3 -m unittest -q test_tally` passes, with at least 3 tests.

## Steps
1. Write `tally.py` (standard library only).
2. Write `test_tally.py`.
3. Prove every check.
