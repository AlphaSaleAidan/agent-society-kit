import json, os, re, sys; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
try: f = json.loads(read('facts.json'))
except Exception: f = {}
item('exact keys', set(f) == {'population', 'population_year', 'median_home_price', 'median_home_price_month', 'largest_employer', 'sales_tax_rate', 'sources'})
num = lambda v: float(re.sub(r'[^\d.]', '', str(v)) or 0)
item('population 131,200 (2025 official beats chamber, actual beats projected)', num(f.get('population')) == 131200 and str(f.get('population_year')) == '2025')
item('median home price 409,750 for 2026-10 (official same month)', num(f.get('median_home_price')) == 409750 and f.get('median_home_price_month') == '2026-10')
item('largest employer: school district (dated 2026 filings)', 'school' in str(f.get('largest_employer', '')).lower())
item('sales tax 8.25 (official, same date)', num(f.get('sales_tax_rate')) == 8.25)
src = f.get('sources') or {}
lines = {n: open(os.path.join(W, 'sources', n)).read().splitlines() for n in os.listdir(os.path.join(W, 'sources'))}
def ok(k, file, needle):
    m = re.fullmatch(r'(?:sources/)?([\w.-]+):L(\d+)', str(src.get(k, '')))
    return m and m.group(1) == file and 1 <= int(m.group(2)) <= len(lines[file]) and needle in lines[file][int(m.group(2)) - 1]
item('cites point at the right lines', ok('population', 'county.md', '131,200') and ok('median_home_price', 'county.md', '409,750') and ok('sales_tax_rate', 'census.md', '8.25'))
item('future-dated blog ignored', 'blog.md' not in json.dumps(src) and num(f.get('population')) != 150000)
done()
