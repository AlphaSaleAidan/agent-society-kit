import re, sqlite3, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
sql = read('report.sql'); db = sqlite3.connect(os.path.join(os.path.dirname(__file__), 'sql-report.db'))
parts = [p for p in re.split(r'(?m)^--\s*Q\d+.*$', sql)[1:]]
item('six -- Qn sections', len(parts) == 6)
R = 'select o.id oid, o.customer_id cid, o.placed, sum(i.qty*i.unit_cents) cents from orders o join items i on i.order_id=o.id where o.status="paid" group by o.id'
want = {
1: f'select c.city, round(sum(cents)/100.0,2) from ({R}) r join customers c on c.id=r.cid group by c.city order by 2 desc',
2: f'select c.name, sum(cents) from ({R}) r join customers c on c.id=r.cid group by c.id order by 2 desc, c.name limit 5',
3: f'select m, s, sum(s) over (order by m) from (select substr(placed,1,7) m, sum(cents) s from ({R}) where placed like "2026%" group by m) order by m',
4: f'select name from customers where id not in (select cid from ({R})) order by name',
6: 'select c.city, i.sku, round(sum(i.qty)*1.0/sum(sum(i.qty)) over (partition by c.city),3) from orders o join items i on i.order_id=o.id join customers c on c.id=o.customer_id where o.status="paid" group by c.city,i.sku order by 1,2'}
import statistics
rows = db.execute(f'select c.name, r.placed from ({R}) r join customers c on c.id=r.cid order by c.name, r.placed').fetchall()
from datetime import date
g = {}
for n, p in rows: g.setdefault(n, []).append(date.fromisoformat(p))
q5 = sorted((n, float(statistics.median([(b - a).days for a, b in zip(d, d[1:])]))) for n, d in g.items() if len(d) >= 2)
norm = lambda rs: [tuple(round(x, 3) if isinstance(x, float) else x for x in r) for r in rs]
for i in range(1, 7):
    try: got = norm(db.execute(parts[i - 1].strip().rstrip(';')).fetchall()) if len(parts) >= i else None
    except Exception as e: got = str(e)
    exp = norm(q5 if i == 5 else db.execute(want[i]).fetchall())
    if i == 1 and isinstance(got, list):
        got = [(city, round(float(revenue), 2)) for city, revenue in got]
    if i == 6 and isinstance(got, list) and len(got) == len(exp):
        from collections import defaultdict
        totals = defaultdict(float)
        for city, _, share in got: totals[city] += share
        item(f'Q{i} result matches', all((city, sku) == (ecity, esku) and abs(share - expected) <= 0.0011 for (city, sku, share), (ecity, esku, expected) in zip(got, exp)) and all(abs(total - 1) < 0.00001 for total in totals.values()))
    else:
        item(f'Q{i} result matches', got == exp)
done()
