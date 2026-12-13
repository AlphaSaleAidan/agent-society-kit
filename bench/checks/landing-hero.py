import re, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
h = read('index.html'); o = open(os.path.join(os.path.dirname(__file__), 'landing-hero.orig.html')).read()
m = re.search(r'(?s)<header class="hero">(.*?)</header>', h); hero = m.group(1) if m else ''
cut = lambda s: re.sub(r'(?s)<header class="hero">.*?</header>', '', s)
item('hero kept', m)
h1 = re.findall(r'(?s)<h1[^>]*>(.*?)</h1>', hero)
item('exactly one h1', len(h1) == 1)
w = text_of(h1[0]).split() if h1 else []
item('h1 <= 10 words', 0 < len(w) <= 10)
item('h1 names bills + Tucson', h1 and 'tucson' in h1[0].lower() and re.search(r'bill', h1[0], re.I))
p = text_of(' '.join(re.findall(r'(?s)<p[^>]*>(.*?)</p>', hero)))
item('proof line: 1,240 installs + 4.9 rating', re.search(r'1,?240', p) and '4.9' in p)
inp = re.search(r'<input[^>]*type="email"[^>]*>', hero)
iid = re.search(r'id="([^"]+)"', inp.group(0)).group(1) if inp and 'id="' in inp.group(0) else None
item('labelled required email input', inp and 'required' in inp.group(0) and iid and re.search(r'<label[^>]*for="' + re.escape(iid) + '"', hero))
btn = re.findall(r'(?s)<button[^>]*>(.*?)</button>', hero)
item('one submit button "Get my..."', len(btn) == 1 and text_of(btn[0]).strip().startswith('Get my'))
item('no other links in hero', '<a ' not in hero)
item('outside the hero unchanged', cut(h).strip() == cut(o).strip())
done()
