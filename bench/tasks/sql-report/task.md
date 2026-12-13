guild: data (hard)
`shop.db` is SQLite (customers, orders, items; money in cents). Write `report.sql`: six SELECT statements, in this order, each ending with `;`
and each preceded by a comment line `-- Q<n>`. Only orders with status `paid` count as revenue.
Q1 revenue in dollars per city (columns city, revenue; 2 decimals; highest first).
Q2 the 5 customers with the highest lifetime paid revenue (name, revenue_cents), ties broken by name ascending.
Q3 monthly paid revenue for 2026 with a running total (month as 'YYYY-MM', revenue_cents, running_cents), month ascending.
Q4 customers with no paid orders at all, including ones with no orders (name), name ascending.
Q5 for each customer with 2+ paid orders, the median gap in days between consecutive paid orders (name, median_gap_days as a real), name ascending.
Q6 the share of each SKU in paid units per city (city, sku, share rounded to 3 decimals), city then sku ascending; shares within a city sum to 1.
