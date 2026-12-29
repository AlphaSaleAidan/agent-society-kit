"""The 0.6 tools: inbox (say/inbox), decision page (add, answer, expected-answer match, other-site refusal), stuck audit,
project board, heavy queue and safe-type's refusals. python3 tests/test_tools.py"""
import json, os, shutil, subprocess, sys, tempfile, threading, time, urllib.request, urllib.error

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
home, work = tempfile.mkdtemp(), tempfile.mkdtemp()
env = dict(os.environ, SOCIETY_HOME=home)
urlopen = urllib.request.build_opener(urllib.request.ProxyHandler({})).open   # localhost: never through a proxy


def run(*args, ok=True, cwd=None, **extra):
    p = subprocess.run([sys.executable, os.path.join(KIT, 'society.py'), *args], cwd=cwd or work, capture_output=True, text=True,
                       env=dict(env, **extra))
    assert (p.returncode == 0) == ok, (args, p.returncode, p.stdout, p.stderr)
    return p.stdout + p.stderr


# inbox: lines go to a file, never to a terminal; the cursor shows each line once
assert 'nothing typed' in run('say', 'order 3 is blocked on the logo')
out = run('inbox')
assert 'order 3 is blocked on the logo' in out and '[agent]' in out
assert run('inbox').strip() == ''
assert 'order 3' in run('inbox', '--all')
# a reader on --follow never moves the shared cursor: the leader's plain `society inbox` still gets the line
fol = subprocess.Popen([sys.executable, os.path.join(KIT, 'society.py'), 'inbox', '--follow'], cwd=work, env=dict(env, SOCIETY_INBOX_EVERY='0.2'),
                       stdout=subprocess.PIPE, text=True)
time.sleep(1)
run('say', 'DECISION: ship it')
time.sleep(1)
fol.terminate()
assert 'DECISION: ship it' in fol.communicate()[0]
assert 'DECISION: ship it' in run('inbox')

# project board: orders grouped by --project or by folder name, in columns
a, b = os.path.join(work, 'bakery'), os.path.join(work, 'shop')
os.makedirs(a); os.makedirs(b)
run('order', 'one-page site for Crumb', cwd=a)
run('order', '--project', 'Shop', 'product page', cwd=b)
with open(os.path.join(a, 'p.md'), 'w') as f:
    f.write('# Plan\n## Acceptance test\ncat ok.txt prints ok\n')
run('plan', '1', 'p.md', cwd=a)
run('report', '1', 'blocked', 'which logo do we use?', cwd=a)
out = run('projects')
assert 'Needs you (1)' in out and 'bakery' in out and 'Working (1)' in out and 'Shop' in out, out
run('projects', '--html', os.path.join(work, 'p.html'))
assert 'Needs you' in open(os.path.join(work, 'p.html')).read()

# stuck audit: a blocked order older than 20 min is listed (ledger time moved back)
lf = [os.path.join(home, 'ledger', n) for n in os.listdir(os.path.join(home, 'ledger')) if n.endswith('.jsonl')][0]
evs = [json.loads(l) for l in open(lf)]
for e in evs:
    e['ts'] -= 3600
with open(lf, 'w') as f:
    f.write(''.join(json.dumps(e) + '\n' for e in evs))
out = run('stuck', '--say')
assert '#1 blocked' in out and 'which logo' in out, out
assert 'STUCK: #1 blocked' in run('inbox')

# decision page: add, serve, answer the expected one and another one, refuse another site's post
assert 'added' in run('decide', 'add', 'Put the site live?', '--expect', 'Yes, today', '--opt', 'Wait', '--why', 'All checks pass.')
assert 'usage' in run('decide', 'add', 'no expected answer', ok=False)
did = json.load(open(os.path.join(home, 'decisions', 'decisions.json')))[0]['id']
port = 18971
srv = subprocess.Popen([sys.executable, os.path.join(KIT, 'society.py'), 'decide', 'serve', str(port)], env=env,
                       stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
try:
    for _ in range(100):
        try:
            page = urlopen(f'http://127.0.0.1:{port}/', timeout=5).read().decode(); break
        except OSError:
            time.sleep(0.1)
    assert 'Put the site live?' in page and 'class="exp" data-a="Yes, today"' in page and 'Note only' in page, page

    def post(body, origin=None, host=None):
        rq = urllib.request.Request(f'http://127.0.0.1:{port}/answer', json.dumps(body).encode(), {'Content-Type': 'application/json'})
        if origin:
            rq.add_header('Origin', origin)
        if host:
            rq.add_header('Host', host)
        try:
            return urlopen(rq, timeout=5).status, None
        except urllib.error.HTTPError as e:
            return e.code, e.read()
    assert post({'id': did, 'a': 'Yes, today'})[0] == 200
    assert post({'id': did, 'a': 'Delete everything'})[0] == 400          # not one of the buttons
    assert post({'id': did, 'a': 'Wait'}, origin='http://evil.example')[0] == 403
    assert post({'id': did, 'a': 'Wait', 'note': 'after lunch'}, origin=f'http://127.0.0.1:{port}')[0] == 200
    # DNS rebinding: evil.example pointed at 127.0.0.1 sends a matching Origin and Host; both reading and answering are refused
    assert post({'id': did, 'a': 'Wait'}, origin=f'http://evil.example:{port}', host=f'evil.example:{port}')[0] == 403
    rq = urllib.request.Request(f'http://127.0.0.1:{port}/decisions.json', headers={'Host': f'evil.example:{port}'})
    try:
        code = urlopen(rq, timeout=5).status
    except urllib.error.HTTPError as e:
        code = e.code
    assert code == 403, code
finally:
    srv.terminate()
out = run('inbox')
assert 'Put the site live? -> Yes, today | the expected answer' in out and '-> Wait | note: after lunch | NOT the expected answer' in out, out
assert 'answered: Wait' in run('decide', 'list')
# eight agents add a question at the same moment: none is lost
n0 = len(json.load(open(os.path.join(home, 'decisions', 'decisions.json'))))
ps = [subprocess.Popen([sys.executable, os.path.join(KIT, 'society.py'), 'decide', 'add', f'q{i}', '--expect', 'y'], env=env,
                       stdout=subprocess.DEVNULL) for i in range(8)]
assert all(p.wait(timeout=60) == 0 for p in ps)
assert len(json.load(open(os.path.join(home, 'decisions', 'decisions.json')))) == n0 + 8

# stuck: a plain run (no --tmux) leaves the prompt timers alone, so a pane waiting since t0 is still reported at t0+12 min
os.environ['SOCIETY_HOME'] = home   # before the import: society reads it once
sys.path.insert(0, KIT)
import society_tools
pr, t0 = [('p:0.0', 'tab', 'Do you want to proceed?')], time.time()
society_tools.stuck({}, now=t0, prompts=pr)
society_tools.stuck({}, now=t0 + 300)
assert any('waited on a yes/no prompt for 12 min' in ln for ln in society_tools.stuck({}, now=t0 + 720, prompts=pr))

# heavy: --why answers; a job runs and its exit code comes back; slots hold
hv = dict(HEAVY_MIN_IDLE='0', HEAVY_MIN_FREE_MB='0', HEAVY_LOCKS=tempfile.mkdtemp())
assert 'free' in run('heavy', '--why', **hv)
p = subprocess.run([sys.executable, os.path.join(KIT, 'society.py'), 'heavy', 'sh', '-c', 'echo ran; exit 7'], env=dict(env, **hv),
                   capture_output=True, text=True)
assert p.returncode == 7 and 'ran' in p.stdout, (p.returncode, p.stdout, p.stderr)
assert 'slots are taken' in run('heavy', '--why', ok=False, HEAVY_SLOTS='0', **{k: v for k, v in hv.items()})
assert 'HEAVY_REMOTE' in run('heavy', '--remote', 'true', ok=False, HEAVY_REMOTE='')
# --remote against a fake ssh host (a folder on this machine): .env and .secrets never go over, the job's results come back,
# and a local file edited while the job runs is not overwritten by the older remote copy
if shutil.which('rsync'):
    fake, rhome = tempfile.mkdtemp(), tempfile.mkdtemp()
    proj = os.path.join(tempfile.mkdtemp(), 'my site; x*')   # spaces and shell characters in the folder name
    os.makedirs(proj)
    with open(os.path.join(fake, 'ssh'), 'w') as f:   # drop ssh options and the host, run the rest in the fake remote HOME
        f.write('#!/bin/sh\nwhile [ "${1#-}" != "$1" ]; do case $1 in -o|-l|-p) shift;; esac; shift; done\nshift\n'
                'cd "$FAKE_HOME" && HOME="$FAKE_HOME" exec sh -c "$*"\n')
    os.chmod(os.path.join(fake, 'ssh'), 0o755)
    for name, text in [('notes.txt', 'v1'), ('build.txt', 'old'), ('.env', 'KEY=x'), ('.env.example', 'KEY='), ('app.env', 'KEY=x')]:
        with open(os.path.join(proj, name), 'w') as f: f.write(text)
    os.makedirs(os.path.join(proj, '.secrets')); open(os.path.join(proj, '.secrets', 'k'), 'w').close()
    started, go = os.path.join(rhome, 'started'), os.path.join(rhome, 'go')
    job = (f'test ! -e .env && test ! -e app.env && test ! -e .secrets && test -e .env.example || exit 9; touch {started}; '
           f'while [ ! -e {go} ]; do sleep 0.1; done; echo built > build.txt; echo new > result.txt')
    renv = dict(env, **hv, HEAVY_REMOTE='box', FAKE_HOME=rhome, PATH=fake + os.pathsep + os.environ['PATH'])
    p = subprocess.Popen([sys.executable, os.path.join(KIT, 'society.py'), 'heavy', '--remote', 'sh', '-c', job], cwd=proj, env=renv,
                         stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    for _ in range(300):
        if os.path.exists(started) or p.poll() is not None: break
        time.sleep(0.1)
    assert os.path.exists(started), ('remote job never started', p.poll(), p.communicate())
    time.sleep(1.1)   # a later mtime than the copy that went over
    with open(os.path.join(proj, 'notes.txt'), 'w') as f: f.write('edited here mid-run')
    open(go, 'w').close()
    out, err = p.communicate(timeout=60)
    assert p.returncode == 0, (p.returncode, out, err)
    rd = lambda n: open(os.path.join(proj, n)).read().strip()
    assert rd('notes.txt') == 'edited here mid-run', rd('notes.txt')     # the local edit survives
    assert rd('build.txt') == 'built' and rd('result.txt') == 'new'     # the job's own results come back
    assert rd('.env') == 'KEY=x' and os.path.exists(os.path.join(proj, '.secrets', 'k'))
    assert sorted(os.listdir(rhome)) == ['.heavy-jobs', 'go', 'started'] and not os.listdir(os.path.join(rhome, '.heavy-jobs')), os.listdir(rhome)
else:
    print('test_tools: rsync not installed, skipped the heavy --remote copy test')
# a busy host: heavy says what it waits for, gives up at --timeout (exit 75, nothing ran); --now skips the wait
busy = dict(hv, HEAVY_MIN_IDLE='101')
p = subprocess.run([sys.executable, os.path.join(KIT, 'society.py'), 'heavy', '--timeout', '2', 'touch', os.path.join(work, 'ran')],
                   env=dict(env, **busy), capture_output=True, text=True, timeout=60)
assert p.returncode == 75 and 'waiting' in p.stderr and 'idle' in p.stderr and 'gave up' in p.stderr, (p.returncode, p.stderr)
assert not os.path.exists(os.path.join(work, 'ran'))
p = subprocess.run([sys.executable, os.path.join(KIT, 'society.py'), 'heavy', '--now', 'sh', '-c', 'exit 3'], env=dict(env, **busy),
                   capture_output=True, text=True, timeout=60)
assert p.returncode == 3, (p.returncode, p.stderr)
# no flock (macOS): a slot left by a killed job (its pid is gone) is taken back instead of blocking the queue for good
noflock = tempfile.mkdtemp()
for d in os.environ['PATH'].split(os.pathsep):
    for n in (os.listdir(d) if os.path.isdir(d) else ()):
        if n != 'flock' and not os.path.exists(os.path.join(noflock, n)):
            os.symlink(os.path.join(d, n), os.path.join(noflock, n))
locks = tempfile.mkdtemp()
dead = subprocess.Popen(['true']); dead.wait()
os.makedirs(os.path.join(locks, 'slot-1'))
with open(os.path.join(locks, 'slot-1', 'pid'), 'w') as f: f.write(str(dead.pid))
p = subprocess.run([sys.executable, os.path.join(KIT, 'society.py'), 'heavy', '--timeout', '3', 'echo', 'ran'], capture_output=True, text=True,
                   env=dict(env, **dict(hv, HEAVY_LOCKS=locks, HEAVY_SLOTS="1", PATH=noflock)), timeout=60)
assert p.returncode == 0 and 'ran' in p.stdout, (p.returncode, p.stdout, p.stderr)
assert not os.path.exists(os.path.join(locks, 'slot-1')), 'slot not freed after the job'

# safe-type: a prompt on screen = nothing typed; text in the box = saved to the drafts log first (needs tmux)
if shutil.which('tmux'):
    sock = os.path.join(tempfile.mkdtemp(), 's')
    tx = lambda *a: subprocess.run(['tmux', '-f', '/dev/null', '-S', sock, *a], capture_output=True, text=True)
    up = lambda name: [time.sleep(0.2) for _ in range(25) if tx('has-session', '-t', name).returncode != 0]
    tx('new-session', '-d', '-s', 't', '-x', '120', '-y', '30', 'sh -c "printf \'Do you want to proceed?\\n  1. Yes\\n  2. No\\n\'; sleep 60"')
    up('t'); time.sleep(0.5)
    tenv = dict(env, TMUX='', SAFE_TYPE_WAIT='1')
    st = lambda *a: subprocess.run(['sh', '-c', f'tmux() {{ command tmux -S {sock} "$@"; }}; . {os.path.join(KIT, "bin", "safe-type")}', 'safe-type', *a],
                                   capture_output=True, text=True, env=tenv)
    r = st('t', 'hello')
    assert r.returncode == 3 and 'prompt' in r.stderr, (r.returncode, r.stderr)
    tx('kill-server')
    sock = os.path.join(tempfile.mkdtemp(), 's')   # a fresh server: the old one may still be shutting down
    tx('new-session', '-d', '-s', 'u', '-x', '120', '-y', '30', 'sh -c "printf \'> my long half-written message\\n\'; sleep 60"')
    up('u'); time.sleep(0.5)
    r = st('u', 'hello')
    log = open(os.path.join(home, 'drafts.log')).read() if os.path.exists(os.path.join(home, 'drafts.log')) else ''
    assert 'my long half-written message' in log, (r.returncode, r.stderr, log)
    tx('kill-server')
# stuck --tmux: a pane on a yes/no prompt is found by its target (tmux 3.4+ turns a tab in -F output into '_', so no tabs there)
if shutil.which('tmux'):
    os.environ['TMUX_TMPDIR'] = tempfile.mkdtemp(); os.environ.pop('TMUX', None)
    subprocess.run(['tmux', '-f', '/dev/null', 'new-session', '-d', '-s', 'p', '-n', 'my tab', '-x', '120', '-y', '30',
                    'sh -c "printf \'Bash command\\n Do you want to proceed?\\n 1. Yes\\n 2. No\\n\'; sleep 60"'])
    time.sleep(0.7)
    found = society_tools.tmux_prompts()
    subprocess.run(['tmux', 'kill-server'], capture_output=True)
    assert found and found[0][0] == 'p:0.0' and found[0][1] == 'my tab' and 'Do you want to proceed' in found[0][2], found
print('test_tools: all checks passed')
