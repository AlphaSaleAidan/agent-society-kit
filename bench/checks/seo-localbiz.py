import json, re, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
h = read('index.html'); f = json.load(open(os.path.join(W, 'facts.json'))); o = open(os.path.join(os.path.dirname(__file__), 'seo-localbiz.orig.html')).read()
body = lambda s: (re.search(r'(?s)<body.*</body>', s) or re.search('', '')).group(0)
t = re.search(r'(?s)<title>(.*?)</title>', h)
item('title <= 60 chars, names practice + Austin', t and len(t.group(1).strip()) <= 60 and 'Riverbend' in t.group(1) and 'Austin' in t.group(1))
d = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', h)
item('meta description 120-160 chars', d and 120 <= len(d.group(1)) <= 160)
item('canonical = site url', re.search(r'<link[^>]+rel="canonical"[^>]+href="' + re.escape(f['url']) + '/?"', h))
blocks = re.findall(r'(?s)<script type="application/ld\+json">(.*?)</script>', h)
item('exactly one JSON-LD block', len(blocks) == 1)
try: j = json.loads(blocks[0])
except Exception: j = {}
item('@type Dentist + name/url/telephone match', j.get('@type') == 'Dentist' and j.get('name') == f['name'] and j.get('url', '').rstrip('/') == f['url'] and j.get('telephone') == f['telephone'])
a = j.get('address') or {}
item('full PostalAddress matches', a.get('@type') == 'PostalAddress' and all(a.get(k) == v for k, v in f['address'].items()))
spec = j.get('openingHoursSpecification') or []
days = {}
for s in spec if isinstance(spec, list) else []:
    for dname in (s.get('dayOfWeek') if isinstance(s.get('dayOfWeek'), list) else [s.get('dayOfWeek')]):
        days[str(dname).split('/')[-1]] = f"{s.get('opens')}-{s.get('closes')}"
item('hours for every open day, correct', days == f['hours'])
item('body unchanged', body(h).strip() == body(o).strip())
done()
