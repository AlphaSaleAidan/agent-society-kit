"""Shared by every check: item(name, ok) records one acceptance item; done() prints the JSON result and exits 0 only if all pass."""
import json, os, re, sys
W = sys.argv[1]
ITEMS = []
def item(name, ok):
    ITEMS.append({'item': name, 'ok': bool(ok)})
def read(p):
    p = os.path.join(W, p)
    return open(p, errors='replace').read() if os.path.isfile(p) else ''
def done():
    n = sum(i['ok'] for i in ITEMS)
    print(json.dumps({'pass': n == len(ITEMS), 'score': round(n / len(ITEMS), 3), 'items': ITEMS}))
    sys.exit(0 if n == len(ITEMS) else 1)
def text_of(html):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', re.sub(r'(?s)<(script|style)\b.*?</\1>', ' ', html)))
EMOJI = re.compile('[\U0001F300-\U0001FAFF☀-➿]')
