import json, re, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
s = read('workflow.json')
try: w = json.loads(s)
except Exception: w = {}
N = {n['name']: n for n in w.get('nodes', [])}; C = w.get('connections', {})
by = lambda t: [n for n in N.values() if n.get('type') == 'n8n-nodes-base.' + t]
item('valid workflow JSON with nodes + connections', N and isinstance(C, dict))
wh = by('webhook'); iff = by('if'); sl = by('slack'); rs = by('respondToWebhook')
item('one webhook POST /lead, responds via node', len(wh) == 1 and wh[0]['parameters'].get('path') == 'lead' and wh[0]['parameters'].get('httpMethod') == 'POST' and wh[0]['parameters'].get('responseMode') == 'responseNode')
item('If checks body.email', len(iff) == 1 and 'body.email' in json.dumps(iff[0]['parameters']))
item('Slack to #leads', len(sl) == 1 and 'leads' in json.dumps(sl[0]['parameters']))
item('two Respond nodes: 200 and 400 + error body', len(rs) == 2 and {str(r['parameters'].get('options', {}).get('responseCode', 200)) for r in rs} == {'200', '400'} and 'email required' in json.dumps([r['parameters'] for r in rs]))
nxt = lambda n, i=0: [c['node'] for c in ((C.get(n, {}).get('main') or [[]] * (i + 1))[i] if len(C.get(n, {}).get('main') or []) > i else [])]
code = lambda n: str(N[n]['parameters'].get('options', {}).get('responseCode', 200))
ifn = iff[0]['name'] if iff else ''; wn = wh[0]['name'] if wh else ''; sn = sl[0]['name'] if sl else ''
item('webhook -> if', ifn in nxt(wn))
item('if true -> slack -> respond 200', sn in nxt(ifn, 0) and any(code(x) == '200' for x in nxt(sn) if x in N))
item('if false -> respond 400', any(x in N and code(x) == '400' for x in nxt(ifn, 1)))
item('no secrets in parameters', not re.search(r'xox[bpa]-|sk-[A-Za-z0-9]{10,}|"(token|apiKey|password)"\s*:\s*"[^"]{8,}"', s))
done()
