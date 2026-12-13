import csv, subprocess, sys, os, tempfile; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
S = os.path.join(W, 'dedupe.py'); T = tempfile.mkdtemp()
item('dedupe.py exists', os.path.isfile(S))
inp = os.path.join(T, 'in.csv'); open(inp, 'w').write('id,email,phone\n1,a@b.co,5\n2, A@B.co ,6\n3,c@d.co,7\n4,c@d.co,8\n5,e@f.co,9\n')
r = lambda *a: subprocess.run([sys.executable, S, *a], capture_output=True, text=True, timeout=60)
p = r(inp, os.path.join(T, 'o.csv'))
rows = list(csv.reader(open(os.path.join(T, 'o.csv')))) if os.path.exists(os.path.join(T, 'o.csv')) else []
item('stdout "kept 3, dropped 2"', p.stdout.strip() == 'kept 3, dropped 2')
item('header + first rows kept in order', rows and rows[0] == ['id', 'email', 'phone'] and [x[0] for x in rows[1:]] == ['1', '3', '5'])
p2 = r(inp, os.path.join(T, 'o2.csv'), '--key', 'phone')
item('--key phone keeps all 5', p2.stdout.strip() == 'kept 5, dropped 0')
p3 = r(os.path.join(T, 'nope.csv'), os.path.join(T, 'o3.csv'))
item('missing file -> exit 2 + stderr', p3.returncode == 2 and p3.stderr.strip())
p4 = r(inp, os.path.join(T, 'o4.csv'), '--key', 'zip')
item('unknown key -> exit 3 + stderr', p4.returncode == 3 and p4.stderr.strip())
src = open(S).read() if os.path.isfile(S) else ''
item('standard library only', not any(m in src for m in ('import pandas', 'import click', 'import typer')))
done()
