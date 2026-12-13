import re, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
b = read('brief.md'); src = {f: open(os.path.join(W, 'sources', f)).read().splitlines() for f in os.listdir(os.path.join(W, 'sources'))}
secs = re.split(r'(?m)^##\s', b)[1:]
item('brief.md with 4 ## sections', len(secs) == 4)
cites = re.findall(r'\[([\w-]+\.md):L(\d+)\]', b)
item('at least 8 cites', len(cites) >= 8)
item('every cite points at a real line', cites and all(f in src and 1 <= int(n) <= len(src[f]) for f, n in cites))
s = dict(zip(range(1, 5), [x.lower() for x in secs] + [''] * 4))
item('Q1 cheapest for 12 seats = Cobalt $168 (Acme $216, Bolt $199)', 'cobalt' in s[1] and '168' in s[1])
item('Q2 native SMS = Acme + Cobalt, not Bolt', 'acme' in s[2] and 'cobalt' in s[2] and re.search(r'bolt[^.\n]*(not native|add-on|partner|no native|not)', s[2]) and not re.search(r'bolt[^.\n]*(includes|has) native', s[2]))
item('Q3 shortest term = Bolt month-to-month', 'bolt' in s[3] and 'month-to-month' in s[3])
item('Q4 names all three risks', all(k in s[4] for k in ('export', 'eu', 'email')))
item('<= 250 words', len(re.sub(r'\[[^\]]+\]', '', b).split()) <= 250)
done()
