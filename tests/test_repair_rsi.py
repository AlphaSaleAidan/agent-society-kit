"""Self-repair, the change gate, undo, RSI (with stand-in seats) and themes, on a throwaway copy of the kit and a throwaway HOME.
python3 tests/test_repair_rsi.py"""
import json, os, shutil, stat, subprocess, sys, tempfile

SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = tempfile.mkdtemp()
kit, home = os.path.join(T, 'kit'), os.path.join(T, 'home')
shutil.copytree(SRC, kit, ignore=shutil.ignore_patterns('node_modules', 'templates', 'world', 'flow', 'results', '.git', '__pycache__'))
os.makedirs(home)
env = dict(os.environ, HOME=home, SOCIETY_HOME=os.path.join(home, '.agent-society'), PATH=os.path.join(home, '.local/bin') + ':' + os.environ['PATH'])


def sh(cmd, ok=True, **extra):
    p = subprocess.run(cmd, shell=True, cwd=kit, capture_output=True, text=True, env=dict(env, **extra))
    assert (p.returncode == 0) == ok, (cmd, p.returncode, p.stdout, p.stderr)
    return p.stdout + p.stderr


def stub(name, body):
    p = os.path.join(T, name)
    open(p, 'w').write('#!/bin/sh\n' + body)
    os.chmod(p, os.stat(p).st_mode | stat.S_IEXEC)
    return p


sh('bash install.sh')
assert os.path.islink(os.path.join(home, '.local/bin/society'))
# a shell without ~/.local/bin on PATH is told the exact line that makes `society` work in it
out = sh('bash install.sh', PATH=os.environ['PATH'])
assert f'export PATH="{home}/.local/bin:$PATH"' in out, out
assert 'problem' in sh('society repair')                                   # clean install: repair runs

# forced breakage: a protected kit file tampered with, a seat deleted, the command link pointed elsewhere
laws = os.path.join(kit, 'LAWS.md')
good = open(laws).read()
open(laws, 'w').write('# no laws\n')
os.remove(os.path.join(home, '.claude/agents/society-sheriff.md'))
os.remove(os.path.join(home, '.local/bin/society')); os.symlink('/nowhere', os.path.join(home, '.local/bin/society'))
dry = sh(f'{sys.executable} {kit}/society.py repair --dry-run')
assert 'LAWS.md' in dry and 'society-sheriff.md' in dry and open(laws).read() != good   # dry run changes nothing
out = sh(f'{sys.executable} {kit}/society.py repair')
assert out.count('SHIPPED') == 2, out
assert open(laws).read() == good and os.path.exists(os.path.join(home, '.claude/agents/society-sheriff.md'))
assert os.readlink(os.path.join(home, '.local/bin/society')) == os.path.join(kit, 'society.py')
cid = [l.split()[1].rstrip(':') for l in out.splitlines() if 'SHIPPED' in l and 'LAWS.md' in l][0]
sh(f'society undo {cid}')                                                   # undo puts the (broken) file back exactly
assert open(laws).read() == '# no laws\n'
sh('society repair'); assert open(laws).read() == good
assert 'shipped' in sh('society changes') and 'undone' in sh('society changes')

# the gate refuses an automatic change to a protected file, and a failed check rolls back at once
import importlib.util
spec = importlib.util.spec_from_file_location('soc', os.path.join(kit, 'society.py'))
os.environ.update(SOCIETY_HOME=env['SOCIETY_HOME'], HOME=home)
soc = importlib.util.module_from_spec(spec); spec.loader.exec_module(soc)
try:
    soc.change('rsi', 'weaken the laws', {laws: b'nothing'}); raise AssertionError('protected file was changed')
except SystemExit as e:
    assert 'protected' in str(e)
brief = os.path.join(kit, 'seats', 'builder-brief.md'); before = open(brief, 'rb').read()
_, shipped = soc.change('rsi', 'bad edit', {brief: b'broken'}, check=lambda: (False, 'health check failed'))
assert not shipped and open(brief, 'rb').read() == before

# RSI: Analyst -> Engineer -> Examiner. Stand-ins: the "model" proposes / edits; the "bench" scores by the brief's content.
seat = stub('seat', 'IN=$(cat); case "$IN" in *"Analyst seat"*) echo \'{"change": "Add: run the acceptance test after every step.", "why": "grade.failed #1"}\';;\n'
                    '  *) printf "\\n6. Run the acceptance test after every step.\\n" >> builder-brief.md;; esac\n')
better = stub('bench', 'b=$(eval echo \\${$#}); if grep -q "after every step" "$b"; then m=0.9; else m=0.5; fi; echo "{\\"mean\\": $m}"\n')
out = sh('society rsi', SOCIETY_RSI_CLAUDE=seat, SOCIETY_BENCH=better)
assert 'old 0.5 -> new 0.9' in out and 'SHIPPED' in out and b'after every step' in open(brief, 'rb').read()
rsi_id = [l.split()[1].rstrip(':') for l in out.splitlines() if 'SHIPPED' in l][0]
sh(f'society undo {rsi_id}'); assert open(brief, 'rb').read() == before
worse = stub('bench2', 'echo \'{"mean": 0.5}\'\n')
out = sh('society rsi', SOCIETY_RSI_CLAUDE=seat, SOCIETY_BENCH=worse)
assert 'rejected' in out and open(brief, 'rb').read() == before             # not better -> nothing ships
assert 'rsi.examined' in open(sorted(__import__('glob').glob(env['SOCIETY_HOME'] + '/ledger/*.jsonl'))[-1]).read()

# themes: apply, swap, undo
th = os.path.join(T, 'mytheme'); os.makedirs(th); json.dump({'name': 'mine'}, open(os.path.join(th, 'theme.json'), 'w'))
out = sh(f'society theme {th}'); assert 'applied' in out
assert 'does not parse' in sh(f'mkdir -p {T}/bad && echo "{{" > {T}/bad/theme.json && society theme {T}/bad', ok=False)
out = sh('society theme default'); assert 'reset' in out and not os.path.isdir(os.path.join(env['SOCIETY_HOME'], 'theme'))
sh(out.split('Undo: ')[1].split()[0] + ' ' + out.split('Undo: ')[1].split()[1] + ' ' + out.split('Undo: ')[1].split()[2])
assert os.path.isdir(os.path.join(env['SOCIETY_HOME'], 'theme'))

# RSI when Claude is not signed in: one plain line, nothing changed
nolog = stub('nolog', 'cat >/dev/null; echo "Not logged in - Please run /login"; exit 1\n')
out = sh('society rsi', ok=False, SOCIETY_RSI_CLAUDE=nolog, SOCIETY_BENCH=better)
assert 'Claude Code is not signed in' in out and open(brief, 'rb').read() == before, out

# repair on a busy host: says what it waits for and stops at --timeout (a stand-in npm that hangs, its child holding the pipe)
import time
fake = os.path.join(T, 'fakebin'); os.makedirs(fake)
p = os.path.join(fake, 'npm'); open(p, 'w').write('#!/bin/sh\nsleep 120\n'); os.chmod(p, 0o755)
proj = os.path.join(T, 'proj'); os.makedirs(proj)
open(os.path.join(proj, 'package.json'), 'w').write('{}'); open(os.path.join(proj, 'package-lock.json'), 'w').write('{}')
open(os.path.join(env['SOCIETY_HOME'], 'projects'), 'w').write(proj + '\n')
t0 = time.time()
out = sh('society repair --timeout 3', ok=False, PATH=fake + ':' + env['PATH'])
assert time.time() - t0 < 60, time.time() - t0
assert 'waiting for: npm outdated in proj' in out and 'gave up on' in out and 'ran out of time' in out, out
assert 'skipped: the kit tests' in out, out
os.remove(os.path.join(env['SOCIETY_HOME'], 'projects'))

print('all repair / RSI / theme tests passed')
