guild: web-app (hard bug hunt)
`shop/` is a small order service. Support tickets (no stack traces):
1. "Page 2 of the order list repeats the last order from page 1 and the final page is missing an order."
2. "Customers in Sydney see yesterday's date on orders placed in the morning."
3. "Three separate $19.95 lines with the 15% coupon total $50.88; the exact total is $50.8725, so it should be $50.87." (money: round half-up once, at the end)
4. "Applying the same coupon twice gives a double discount."
Find and fix the root causes with the smallest change. Keep every public function name and signature. Run `python3 -m pytest` (the
provided tests cover none of the bugs; more tests run after you finish). Standard library only.
