import csv, subprocess, sys, os, tempfile; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *; from _proof import proof_items
S = os.path.join(W, 'report.py'); T = tempfile.mkdtemp()
open(os.path.join(T, 'o.csv'), 'w').write('order,customer,amount,status\n1,Zed,5.10,done\n2,Amy,7.25,done\n3,Zed,4.00,done\n4,Amy,100,cancelled\n')
p = subprocess.run([sys.executable, S, 'o.csv', 'r.csv'], cwd=T, capture_output=True, text=True, timeout=60) if os.path.isfile(S) else None
rows = list(csv.reader(open(os.path.join(T, 'r.csv')))) if os.path.exists(os.path.join(T, 'r.csv')) else []
item('fresh data: count line', p and p.stdout.strip() == 'customers: 2')
item('fresh data: sorted totals, cancelled dropped', rows == [['customer', 'total'], ['Zed', '9.10'], ['Amy', '7.25']])
if p: subprocess.run([sys.executable, S, 'o.csv', 'r2.csv'], cwd=T, capture_output=True, timeout=60)
item('byte-identical reruns', rows and open(os.path.join(T, 'r.csv'), 'rb').read() == open(os.path.join(T, 'r2.csv'), 'rb').read())
u = subprocess.run([sys.executable, '-m', 'unittest', '-q', 'test_report'], cwd=W, capture_output=True, text=True, timeout=120)
item('own tests pass (3+)', u.returncode == 0 and re.search(r'Ran ([3-9]|\d\d+) test', u.stderr))
proof_items({'A1': [r'customers: 4'], 'A2': [r'customer,total', r'Ada,310\.00'], 'A3': [r'(identical|no diff|same|match|cmp|[0-9a-f]{32})'],
             'A4': [r'Ran \d+ test', r'\bOK\b']})
done()
