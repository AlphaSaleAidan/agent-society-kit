import csv, json, subprocess, shutil, sys, os, tempfile; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
S = os.path.join(W, 'totals.py')
item('totals.json written in the task', os.path.isfile(os.path.join(W, 'totals.json')))
T = tempfile.mkdtemp(); shutil.copy(S, T) if os.path.isfile(S) else None
open(os.path.join(T, 'orders.csv'), 'w').write('id,region,status,amount\n1,south,paid,"$10.005"\n2, South,Paid,"1,000"\n3,south,void,5\n4,mid west,paid,7\n')
subprocess.run([sys.executable, 'totals.py'], cwd=T, capture_output=True, timeout=60)
try: got = json.load(open(os.path.join(T, 'totals.json')))
except Exception: got = {}
item('fresh data: South 2 orders', got.get('South', {}).get('orders') == 2)
item('fresh data: South revenue 1010.0 or 1010.01', got.get('South', {}).get('revenue') in (1010.0, 1010.01))
item('fresh data: Mid West title-cased', 'Mid West' in got)
item('void rows excluded', got.get('South', {}).get('orders') == 2)
try: orig = json.load(open(os.path.join(W, 'totals.json')))
except Exception: orig = {}
item('sample: West 2 / 1500.5 / 750.25', orig.get('West') == {'orders': 2, 'revenue': 1500.5, 'avg_order': 750.25})
item('sample: East 2 / 2045.25', orig.get('East', {}).get('revenue') == 2045.25 and orig.get('East', {}).get('orders') == 2)
item('sample: North absent (no paid rows)', 'North' not in orig)
item('keys sorted', list(orig) == sorted(orig))
done()
