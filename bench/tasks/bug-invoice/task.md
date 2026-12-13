guild: web-app (bug fix)
`invoice.py` computes invoice totals. Customers report wrong totals when a discount code and tax both apply, and line items
with quantity 0 still show up. Fix the bugs in `invoice.py` with the smallest change. Do not change function names or signatures.
Rules: discount applies to the subtotal before tax; tax is applied after discount; money is rounded half-up to cents only at the end;
quantity-0 lines are dropped from `lines()`. `test_invoice.py` shows the expected use (more tests are run after you finish).
