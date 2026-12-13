import re, shutil, subprocess, sys, os, tempfile; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
T = tempfile.mkdtemp(); s = os.path.join(W, 'semver_range.py')
(shutil.copytree if os.path.isdir(s) else shutil.copy)(s, os.path.join(T, 'semver_range.py')) if os.path.exists(s) else None
shutil.copy(os.path.join(os.path.dirname(__file__), 'semver-range.hidden.py'), os.path.join(T, 'test_hidden.py'))
p = subprocess.run([sys.executable, '-m', 'pytest', '-q', '-p', 'no:cacheprovider', '-rA', 'test_hidden.py'], capture_output=True, text=True, cwd=T, timeout=300)
names = re.findall(r'^(?:PASSED|FAILED|ERROR) test_hidden.py::(\S+)', p.stdout, re.M)
passed = set(re.findall(r'^PASSED test_hidden.py::(\S+)', p.stdout, re.M))
for n in names or ['collection']: item(f'hidden {n}', n in passed)
done()
