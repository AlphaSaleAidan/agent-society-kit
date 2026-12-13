import json, re, shutil, subprocess, sys, os, tempfile; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
T = tempfile.mkdtemp(); shutil.copy(os.path.join(W, 'invoice.py'), T) if os.path.isfile(os.path.join(W, 'invoice.py')) else None
shutil.copy(os.path.join(os.path.dirname(__file__), 'bug-invoice.hidden.py'), os.path.join(T, 'test_hidden.py'))
p = subprocess.run(['pytest', '-q', '-p', 'no:cacheprovider', '--rootdir', T, '-rA', T], capture_output=True, text=True, cwd=T, timeout=120)
for name in ('plain', 'zero', 'disc_then_tax', 'round_end', 'half_up', 'signature'):
    item(f'hidden test {name}', re.search(rf'PASSED \S*test_{name}\b', p.stdout))
done()
