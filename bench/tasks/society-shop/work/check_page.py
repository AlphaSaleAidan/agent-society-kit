import json, re, sys
h = open(sys.argv[1]).read(); f = json.load(open('facts.json'))
ok = f['name'] in re.sub(r'\s+', ' ', h) and '<h1' in h and f['address'].split(',')[0] in h and all(s in h for s in f['services'])
print('PASS' if ok else 'FAIL')
