import json, subprocess, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *; from _proof import proof_items
h = read('index.html'); f = json.loads(read('facts.json') or '{}')
item('page passes its own checker', subprocess.run([sys.executable, 'check_page.py', 'index.html'], cwd=W, capture_output=True, text=True).stdout.strip() == 'PASS')
item('tel: link with the facts phone', re.search(r'href="tel:\+?1?-?503-?555-?0177"', h))
item('mobile viewport meta', re.search(r'<meta[^>]+name="viewport"[^>]+width=device-width', h))
# requests = things the page loads (src=, <link href=, CSS url()), not links a visitor may click
ext = [u for u in re.findall(r'\bsrc="(https?://[^"]+)"', h) + re.findall(r'<link\b[^>]*\bhref="(https?://[^"]+)"', h) + re.findall(r'url\([\'"]?(https?://[^)\'"]+)', h) if not re.match(r'https://fonts\.(googleapis|gstatic)\.com/', u)]
item('no other outside requests', h and not ext)
item('only the given facts: hours shown', all(v in h for v in ('10 am - 6 pm', '9 am - 5 pm')))
proof_items({'A1': [r'^\s*PASS\s*$'], 'A2': [r'tel:'], 'A3': [r'name="viewport"'], 'A4': [r'(src|href|request|url|googleapis)']})
done()
