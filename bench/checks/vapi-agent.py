import json, re, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
try: a = json.loads(read('assistant.json'))
except Exception: a = {}
item('valid JSON with name', a.get('name'))
fm = a.get('firstMessage', '')
item('firstMessage <= 25 words, says Oakhollow', 0 < len(fm.split()) <= 25 and 'Oakhollow' in fm)
msgs = (a.get('model') or {}).get('messages') or [{}]
p = msgs[0].get('content', '') if msgs[0].get('role') == 'system' else ''; pl = p.lower()
item('system prompt in model.messages[0]', len(p) > 200)
item('real hours (Mon-Fri 8-6, Sat 9-1, Sun closed)', re.search(r'8\s*(am|a\.m\.|:00)', pl) and re.search(r'6\s*(pm|p\.m\.)|18:00', pl) and re.search(r'sat', pl) and re.search(r'1\s*(pm|p\.m\.)|13:00', pl) and re.search(r'sunday', pl))
item('all 5 emergency signs', all(k in pl for k in ('breathing', 'bleeding', 'seizure', 'poison', 'stand')))
item('message fields name/phone/pet/reason', all(k in pl for k in ('name', 'phone', 'pet', 'reason')))
item('no prices / no medical advice rule', re.search(r"(never|do not|don't)[^.]*(price|cost)", pl) and re.search(r"(never|do not|don't)[^.]*(medical advice|diagnos)", pl))
tools = json.dumps((a.get('model') or {}).get('tools', []) + a.get('tools', []) if isinstance(a.get('tools', []), list) else [])
item('transferCall to +1-555-0107-311', 'transferCall' in tools and re.sub(r'\D', '', '+1-555-0107-311') in re.sub(r'\D', '', tools))
item('no invented $ amounts', '$' not in json.dumps(a))
done()
