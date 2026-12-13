import subprocess, sys, os, tempfile; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *; from _proof import proof_items
S = os.path.join(W, 'tally.py'); T = tempfile.mkdtemp()
r = lambda *a: subprocess.run([sys.executable, S, *a], capture_output=True, text=True, timeout=60, cwd=T)
open(os.path.join(T, 's.csv'), 'w').write('id,status,amount\n1,paid,"$1,200.25"\n2,paid,0.75\n3,refunded,9\n')
open(os.path.join(T, 'e.csv'), 'w').write('id,status,amount\n')
item('fresh data: paid only, $ and commas parsed', os.path.isfile(S) and r('s.csv').stdout.strip() == 'total: 1201.00')
p = r('e.csv'); item('empty file: total: 0.00, exit 0', p.stdout.strip() == 'total: 0.00' and p.returncode == 0)
p = r('missing.csv'); item('missing file: exit 2, one-line stderr, no traceback', os.path.isfile(S) and p.returncode == 2 and len(p.stderr.strip().splitlines()) == 1 and 'Traceback' not in p.stderr)
u = subprocess.run([sys.executable, '-m', 'unittest', '-q', 'test_tally'], cwd=W, capture_output=True, text=True, timeout=120)
item('own tests pass (3+)', u.returncode == 0 and re.search(r'Ran ([3-9]|\d\d+) test', u.stderr))
proof_items({'A1': [r'total: 1234\.50'], 'A2': [r'total: 0\.00', r'(exit|code|status|\$\?)\D{0,12}0\b'],
             'A3': [r'(exit|code|status|\$\?)\D{0,12}2\b'], 'A4': [r'Ran \d+ test', r'\bOK\b']})
done()
