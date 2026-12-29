#!/usr/bin/env python3
"""The Agent Society, basic version: one ledger, one leader, laws the command enforces.

  society lead [claude args]                 start the one leader session (L1)
  society order [--project NAME] "<ask>"     new order in your own words, prints its id (L2); project = this folder's name
  society plan <id> <plan.md>                record the plan; it needs an "Acceptance test" section (L3)
  society report <id> <progress|done|blocked> "<one line>" [proof ...]   done needs proof that exists (L4)
  society grade <id>                         a fresh Claude session grades the work, 8/10 passes (L5)
  society check                              Sloth checks: flags lazy or stuck work (L6)
  society charge <id> <law> "<evidence>"     the Sheriff files a charge
  society board [--html FILE]                every order, its state, last line, grade
  society log <id>                           every event for one order
  society view [port] | --stop               the world view of YOUR society on this machine (default port 8970)
  society share [port] | --stop              a private link to that view (cloudflared quick tunnel, no account), one at a time
  society export <dir>                       the view as a static site (deploy it to your own Vercel)
  society theme <folder|default>             swap the view's graphics (one theme folder; undo: society theme default)
  society repair [--dry-run] [--timeout S] [--schedule|--unschedule]   find and fix broken or outdated parts through the gate
  society rsi [--dry-run] [--tasks a,b]      self-improvement: Analyst -> Engineer -> Examiner on the frozen bench
  society changes                            every repair / RSI / theme change, with its undo
  society undo <change-id>                   put one change back
Day-to-day tools (society_tools.py): say, inbox, type, decide, stuck, projects, heavy. `society help tools` lists them.
Data lives in $SOCIETY_HOME (default ~/.agent-society)."""
import fcntl, hashlib, html, json, os, re, shlex, shutil, subprocess, sys, tempfile, time, uuid
from contextlib import contextmanager

HOME = os.path.expanduser(os.environ.get('SOCIETY_HOME', '~/.agent-society'))
KIT = os.path.dirname(os.path.realpath(__file__))
PASS = 8
STALE_H = 3
LAZY = re.compile(r"\b(should work|should be fine|probably works|i think it works|untested|tbd|todo)\b", re.I)


class Ledger:
    """Append-only JSONL, one file per day, every write under one flock (from Agent Society core/society/ledger.py)."""
    def __init__(self, root):
        self.root = root
        os.makedirs(root, exist_ok=True)

    @contextmanager
    def _locked(self):
        with open(os.path.join(self.root, 'ledger.lock'), 'a') as f:
            fcntl.flock(f, fcntl.LOCK_EX)
            yield

    def events(self):
        for n in sorted(os.listdir(self.root)):
            if n.startswith('ledger-') and n.endswith('.jsonl'):
                with open(os.path.join(self.root, n)) as f:
                    for line in f:
                        try:
                            yield json.loads(line)
                        except ValueError:
                            pass   # a torn last line never stops the society

    def append(self, type, seat, order=None, data=None, proof=None):
        with self._locked():
            now = time.time()
            e = {'id': uuid.uuid4().hex[:12], 'at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(now)), 'ts': now,
                 'seat': seat, 'type': type, 'order': None if order is None else str(order), 'data': data or {}, 'proof': proof or []}
            with open(os.path.join(self.root, time.strftime('ledger-%Y%m%d.jsonl', time.gmtime(now))), 'a') as f:
                f.write(json.dumps(e) + '\n')
            return e


def ledger():
    return Ledger(os.path.join(HOME, 'ledger'))


def orders(L):
    """Fold the ledger into one dict per order: ask, state, plan, last line, grades, charges."""
    o = {}
    for e in L.events():
        if e['type'] == 'order.created':
            o[e['order']] = {'id': e['order'], 'ask': e['data']['ask'], 'cwd': e['data'].get('cwd'),
                             'project': e['data'].get('project'), 'state': 'open',
                             'plan': None, 'last': '', 'proof': [], 'ts': e['ts'], 'grades': [], 'fails': 0, 'charges': [],
                             'graded_after_done': False}
            continue
        r = o.get(e['order'])
        if r is None:
            continue
        r['ts'] = e['ts']
        d = e['data']
        if e['type'] == 'plan.written':
            r.update(plan=d['path'], state='planned', fails=0)
        elif e['type'] == 'task.reported':
            r.update(state={'progress': 'building'}.get(d['status'], d['status']), last=d['line'], proof=e['proof'],
                     graded_after_done=False)
        elif e['type'] in ('grade.passed', 'grade.failed'):
            r['grades'].append(d['score'])
            r['graded_after_done'] = True
            if e['type'] == 'grade.passed':
                r['state'] = 'verified'
            else:
                r.update(state='grade-failed', fails=r['fails'] + 1)
        elif e['type'] == 'charge.filed':
            r['charges'].append(f"{d['law']}: {d['evidence']}")
    return o


def need(cond, msg):
    if not cond:
        sys.exit(f'society: {msg}')


def proof_ok(p):
    return p.startswith(('http://', 'https://')) or os.path.exists(p)


def has_acceptance_test(text):
    m = re.search(r'^#+\s*acceptance test[^\n]*\n(.*?)(?=^#|\Z)', text, re.I | re.M | re.S)
    return bool(m and m.group(1).strip())


SIGNIN = 'Claude Code is not signed in: run `claude` once and log in'
NOT_SIGNED = re.compile(r'not logged in|please run /login|not signed in|invalid api key', re.I)


def signed_in_or_exit(cmd):
    """Stops with one plain line when Claude Code is plainly not signed in. Checked only for the real claude command
    (or SOCIETY_AUTH_CHECK): a stand-in grader or seat is never asked. Any doubt (old claude, odd output) lets the run go on."""
    check = os.environ.get('SOCIETY_AUTH_CHECK')
    if not check:
        first = shlex.split(cmd)[:1]
        if not first or os.path.basename(first[0]) != 'claude' or not shutil.which(first[0]):
            return
        check = shlex.quote(first[0]) + ' auth status'
    try:
        p = subprocess.run(check, shell=True, capture_output=True, text=True, timeout=30, stdin=subprocess.DEVNULL)
    except subprocess.TimeoutExpired:
        return
    out = p.stdout + p.stderr
    try:
        if json.loads(p.stdout).get('loggedIn') is False:
            sys.exit(SIGNIN)
    except (ValueError, AttributeError):
        pass
    if p.returncode and NOT_SIGNED.search(out):
        sys.exit(SIGNIN)


def cmd_lead(args):
    signed_in_or_exit(os.environ.get('SOCIETY_CLAUDE', 'claude'))
    os.makedirs(HOME, exist_ok=True)
    lock = os.path.join(HOME, 'leader.lock')
    fd = os.open(lock, os.O_RDWR | os.O_CREAT, 0o644)
    os.set_inheritable(fd, True)   # survives exec, so the leader session itself holds the lock
    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        who = open(lock + '.json').read() if os.path.exists(lock + '.json') else '?'
        sys.exit(f'society: a leader is already running ({who.strip()}). Go to that window instead (L1).')
    L = ledger()
    epoch = sum(1 for e in L.events() if e['type'] == 'leader.acquired') + 1
    L.append('leader.acquired', 'leader', data={'pid': os.getpid(), 'epoch': epoch, 'cwd': os.getcwd()})
    with open(lock + '.json', 'w') as f:
        json.dump({'pid': os.getpid(), 'epoch': epoch, 'cwd': os.getcwd()}, f)
    cmd = shlex.split(os.environ.get('SOCIETY_CLAUDE', 'claude')) + args
    os.execvp(cmd[0], cmd)   # same pid: the kernel frees the lock when the leader exits


def cmd_order(args):
    project = None
    if args[:1] == ['--project'] and len(args) > 1:
        project, args = args[1].strip() or None, args[2:]
    need(len(args) == 1 and args[0].strip(), 'usage: society order [--project NAME] "<the ask, in your own words>"')
    L = ledger()
    oid = str(len(orders(L)) + 1)   # ponytail: id read outside the ledger lock; two orders in the same instant could clash, move it inside append if that ever happens
    L.append('order.created', 'intake', oid, {'ask': args[0].strip(), 'cwd': os.getcwd(), 'project': project or os.path.basename(os.getcwd())})
    print(f'order #{oid}')


def get(L, oid):
    o = orders(L)
    need(oid in o, f'refused. There is no order #{oid}. Every piece of work starts with: society order "<ask>" (L2)')
    return o[oid]


def cmd_plan(args):
    need(len(args) == 2, 'usage: society plan <id> <plan.md>')
    L = ledger()
    get(L, args[0])
    path = os.path.abspath(args[1])
    need(os.path.isfile(path), f'no plan file at {path}')
    need(has_acceptance_test(open(path).read()),
         'refused. The plan needs an "## Acceptance test" section with the check written before any build (L3)')
    L.append('plan.written', 'md-writer', args[0], {'path': path}, [path])
    print(f'order #{args[0]}: plan recorded')


def cmd_report(args):
    need(len(args) >= 3 and args[1] in ('progress', 'done', 'blocked'),
         'usage: society report <id> <progress|done|blocked> "<one line>" [proof ...]')
    oid, status, line, proof = args[0], args[1], ' '.join(args[2].split()), args[3:]
    L = ledger()
    r = get(L, oid)
    if status != 'blocked':
        need(r['plan'], f'refused. Order #{oid} has no plan with an acceptance test yet: society plan {oid} <plan.md> (L3)')
    if status == 'done':
        need(any(proof_ok(p) for p in proof),
             f'refused. "done" needs proof: a file that exists or a link, e.g. society report {oid} done "<what>" test.log (L4)')
        missing = [p for p in proof if not proof_ok(p)]
        need(not missing, f'refused. These proof files do not exist: {" ".join(missing)} (L4)')
    L.append('task.reported', 'builder', oid, {'status': status, 'line': line},
             [p if p.startswith('http') else os.path.abspath(p) for p in proof])
    print(f'order #{oid}: {status}' + (f'. Next: society grade {oid}' if status == 'done' else ''))


def score_of(text):
    m = re.findall(r'SCORE:\s*(\d+(?:\.\d+)?)\s*/\s*10', text)
    return float(m[-1]) if m else None


def cmd_grade(args):
    need(len(args) == 1, 'usage: society grade <id>')
    L = ledger()
    r = get(L, args[0])
    need(r['state'] == 'done', f'refused. Order #{args[0]} is {r["state"]}; only a "done" report gets graded (L5)')
    rubric = open(os.path.join(KIT, 'seats', 'grader-prompt.md')).read()
    prompt = (f"{rubric}\n\n## The order, in the owner's words\n{r['ask']}\n\n## The plan (read it; run its acceptance test)\n{r['plan']}\n\n"
              f"## The builder's report\n{r['last']}\n\n## Proof\n" + '\n'.join(r['proof']) + '\n')
    cmd = os.environ.get('SOCIETY_GRADER', 'claude -p --allowedTools Read,Glob,Grep,Bash')
    signed_in_or_exit(cmd)
    print(f'order #{args[0]}: grading in a fresh session (takes a few minutes)...', flush=True)
    p = subprocess.run(cmd, shell=True, input=prompt, capture_output=True, text=True, cwd=r['cwd'] or None)
    out = p.stdout + (f'\n[stderr]\n{p.stderr}' if p.stderr.strip() else '')
    gdir = os.path.join(HOME, 'grades')
    os.makedirs(gdir, exist_ok=True)
    gfile = os.path.join(gdir, f'order-{args[0]}-grade-{len(r["grades"]) + 1}.md')
    with open(gfile, 'w') as f:
        f.write(out)
    score = score_of(p.stdout)
    if score is None and NOT_SIGNED.search(out):
        sys.exit(SIGNIN + f'. Nothing recorded (its output: {gfile})')
    need(score is not None, f'the grader gave no "SCORE: N/10" line; nothing recorded. Its output: {gfile}')
    ok = score >= PASS
    L.append('grade.passed' if ok else 'grade.failed', 'grader', args[0], {'score': score}, [gfile])
    print(f'order #{args[0]}: {score:g}/10, {"PASSED, verified" if ok else "FAILED"}. Grade: {gfile}')
    if not ok and r['fails'] + 1 >= 2:
        print('Law L6: two failed grades. Change ONE thing (model, approach or task size), write a new plan, then build again.')


def flags(o, now=None):
    now = now or time.time()
    out = []
    for r in o.values():
        i = f"#{r['id']}"
        if r['state'] in ('done', 'verified'):
            gone = [p for p in r['proof'] if not proof_ok(p)]
            if gone:
                out.append(('hard', i, f'proof no longer exists: {" ".join(gone)}'))
        if LAZY.search(r['last']):
            out.append(('soft', i, f'claim without proof in the report: "{LAZY.search(r["last"]).group(0)}"'))
        if r['state'] == 'done' and not r['graded_after_done'] and now - r['ts'] > 3600:
            out.append(('soft', i, 'reported done 1 h+ ago and never graded: society grade ' + r['id']))
        if r['state'] in ('open', 'planned', 'building') and now - r['ts'] > STALE_H * 3600:
            out.append(('soft', i, f"{r['state']} with no news for {int((now - r['ts']) / 3600)} h"))
        if r['grades'] and r['grades'][-1] >= PASS and r['state'] in ('building', 'planned'):
            out.append(('soft', i, 'changed after a passing grade and not graded again: report done, then society grade ' + r['id']))
        if r['fails'] >= 2 and r['state'] == 'grade-failed':
            out.append(('hard', i, 'two failed grades and no new plan: change one thing (L6)'))
    return out


def cmd_check(args):
    f = flags(orders(ledger()))
    for kind, oid, why in f:
        print(f'{kind:4}  {oid:5} {why}')
    print(f'{len(f)} flag(s).' if f else 'Sloth check: clean.')


def cmd_charge(args):
    need(len(args) == 3, 'usage: society charge <id> <law, e.g. L4> "<evidence>"')
    L = ledger()
    get(L, args[0])
    L.append('charge.filed', 'sheriff', args[0], {'law': args[1], 'evidence': args[2]})
    print(f'order #{args[0]}: charge {args[1]} filed')


def age(ts):
    m = int((time.time() - ts) / 60)
    return f'{m}m' if m < 60 else f'{m // 60}h' if m < 2880 else f'{m // 1440}d'


def cmd_board(args):
    o = orders(ledger())
    rows = [(r['id'], r['state'], age(r['ts']), r['ask'], r['last'], '/'.join(f'{g:g}' for g in r['grades']),
             '; '.join(r['charges'])) for r in sorted(o.values(), key=lambda r: int(r['id']))]
    fl = flags(o)
    if args[:1] == ['--html']:
        need(len(args) == 2, 'usage: society board --html <file>')
        e = html.escape
        body = ''.join(f'<tr class="{e(s)}"><td>#{e(i)}</td><td>{e(s)}</td><td>{e(a)}</td><td>{e(k)}</td><td>{e(l)}</td>'
                       f'<td>{e(g)}</td><td>{e(c)}</td></tr>' for i, s, a, k, l, g, c in rows)
        fls = ''.join(f'<li><b>{e(k)}</b> {e(i)} {e(w)}</li>' for k, i, w in fl) or '<li>clean</li>'
        with open(args[1], 'w') as f:
            f.write(f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Agent Society board</title><style>body{{font:14px/1.5 system-ui,sans-serif;margin:24px;color:#1b1f24}}
table{{border-collapse:collapse;width:100%}}td,th{{border-bottom:1px solid #e3e6ea;padding:8px;text-align:left;vertical-align:top}}
.verified td:nth-child(2){{color:#1a7f37}}.grade-failed td:nth-child(2),.blocked td:nth-child(2){{color:#cf222e}}
.building td:nth-child(2){{color:#9a6700}}</style></head><body><h1>Agent Society board</h1>
<p>{len(rows)} orders, updated {time.strftime("%Y-%m-%d %H:%M")}</p><table><tr><th>#</th><th>State</th><th>Age</th>
<th>Ask</th><th>Last report</th><th>Grades</th><th>Charges</th></tr>{body}</table><h2>Sloth flags</h2><ul>{fls}</ul></body></html>''')
        print(f'board written: {args[1]}')
        return
    if not rows:
        print('No orders yet. Start one: society order "<ask>"')
    for i, s, a, k, l, g, c in rows:
        print(f'#{i:<4} {s:<13} {a:>4}  {k[:60]}' + (f'\n      last: {l[:90]}' if l else '') +
              (f'\n      grades: {g}' if g else '') + (f'\n      charges: {c}' if c else ''))
    if fl:
        print(f'\n{len(fl)} sloth flag(s): run society check')


def cmd_log(args):
    need(len(args) == 1, 'usage: society log <id>')
    for e in ledger().events():
        if e['order'] == args[0]:
            print(e['at'], e['seat'], e['type'], json.dumps(e['data']), ' '.join(e['proof']))


# ---------- the gate: every automatic change (repair, RSI, theme) goes through here ----------
# Protected: the laws, the grader, the bench (the Examiner's frozen set) and this file's law code. RSI never edits them (L8);
# repair only ever restores them to the installed release.
PROTECTED = ('LAWS.md', 'laws/', 'seats/grader-prompt.md', 'bench/tasks/', 'bench/checks/', 'bench/HASH', 'bench/run.py', 'society.py')
RELEASE = os.path.join(HOME, 'release')


def live_kit():
    try:
        return json.load(open(os.path.join(HOME, 'install.json')))['kit']
    except (OSError, ValueError, KeyError):
        return KIT


def protected(rel):
    return any(rel == p or rel.startswith(p) for p in PROTECTED)


def change(kind, what, files, check=None, allow_protected=False):
    """files: {abs path: new bytes, or None to delete}. Backs up, writes, runs check(); a failed check rolls back at once.
    Logs change.shipped / change.rolled-back with the undo command. Returns (change id, shipped?)."""
    kit = live_kit()
    for p in files:
        rel = os.path.relpath(p, kit)
        if not allow_protected and not rel.startswith('..') and protected(rel):
            sys.exit(f'society: refused. {rel} is protected (laws, grader, bench): automatic changes never touch it (L8)')
    cid = 'c-' + uuid.uuid4().hex[:6]
    bdir = os.path.join(HOME, 'changes', cid)
    os.makedirs(bdir)
    manifest = []
    for i, (p, data) in enumerate(files.items()):
        had = os.path.lexists(p)
        if had:
            shutil.copy2(p, os.path.join(bdir, str(i)), follow_symlinks=False)
        manifest.append({'path': p, 'backup': str(i) if had else None})
    json.dump({'id': cid, 'kind': kind, 'what': what, 'files': manifest}, open(os.path.join(bdir, 'manifest.json'), 'w'), indent=1)
    for p, data in files.items():
        if os.path.lexists(p):
            os.remove(p)
        if data is not None:
            os.makedirs(os.path.dirname(p), exist_ok=True)
            if isinstance(data, tuple) and data[0] == 'symlink':
                os.symlink(data[1], p)
            else:
                open(p, 'wb').write(data)
    ok, why = (True, '') if check is None else check()
    L = ledger()
    if not ok:
        restore(cid)
        L.append('change.rolled-back', 'repair' if kind == 'repair' else kind, data={'id': cid, 'kind': kind, 'what': what, 'why': why})
        print(f'  ROLLED BACK {cid}: {what} ({why})')
        return cid, False
    L.append('change.shipped', 'repair' if kind == 'repair' else kind,
             data={'id': cid, 'kind': kind, 'what': what, 'undo': f'society undo {cid}'})
    print(f'  SHIPPED {cid}: {what}   undo: society undo {cid}')
    return cid, True


def restore(cid):
    bdir = os.path.join(HOME, 'changes', cid)
    m = json.load(open(os.path.join(bdir, 'manifest.json')))
    for f in m['files']:
        if os.path.lexists(f['path']):
            os.remove(f['path'])
        if f['backup']:
            shutil.copy2(os.path.join(bdir, f['backup']), f['path'], follow_symlinks=False)
    return m


def cmd_undo(args):
    need(len(args) == 1 and os.path.isdir(os.path.join(HOME, 'changes', args[0] if args else '-')), 'usage: society undo <change-id> (see: society changes)')
    m = restore(args[0])
    ledger().append('change.undone', 'leader', data={'id': args[0], 'what': m['what']})
    print(f'undone {args[0]}: {m["what"]}')


def cmd_changes(args):
    rows = [e for e in ledger().events() if e['type'].startswith('change.')]
    for e in rows:
        d = e['data']
        print(f"{e['at']}  {d['id']}  {e['type'][7:]:<11} {d.get('kind', ''):<7} {d.get('what', '')}" + (f"   ({d['why']})" if d.get('why') else ''))
    print(f'{len(rows)} change event(s).' if rows else 'No changes yet.')


# ---------- self-repair ----------
def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def kit_files(root):
    for d, dirs, fs in os.walk(root):
        dirs[:] = [x for x in dirs if x not in ('node_modules', '.git', '__pycache__', 'results', 'dist')]
        for f in fs:
            yield os.path.relpath(os.path.join(d, f), root)


def cmd_snapshot(args):
    """Called by install.sh: keep a pristine copy of the kit (the repair source) and where it is installed."""
    kit = KIT
    if os.path.isdir(RELEASE):
        shutil.rmtree(RELEASE)
    shutil.copytree(kit, RELEASE, ignore=shutil.ignore_patterns('node_modules', '.git', '__pycache__', 'results', 'dist'), symlinks=True)
    json.dump({'kit': kit, 'files': {r: sha(os.path.join(kit, r)) for r in kit_files(kit) if os.path.isfile(os.path.join(kit, r))},
               'at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}, open(os.path.join(HOME, 'install.json'), 'w'), indent=0)
    print(f'release snapshot kept in {RELEASE}')


def installed_links(kit):
    """What install.sh puts outside the kit: (path, wanted) where wanted is ('symlink', target) or file bytes."""
    h = os.path.expanduser('~')
    out = [(os.path.join(h, '.local/bin/society'), ('symlink', os.path.join(kit, 'society.py')))]
    out += [(os.path.join(h, '.local/bin', t), ('symlink', os.path.join(kit, 'bin', t))) for t in ('link-check', 'secret-in', 'post-once')]
    for n in ('society-md-writer.md', 'society-sheriff.md'):
        out.append((os.path.join(h, '.claude/agents', n), open(os.path.join(kit, 'seats', n), 'rb').read()))
    for sk in sorted(os.listdir(os.path.join(kit, 'skills'))):
        out.append((os.path.join(h, '.claude/skills', sk, 'SKILL.md'), open(os.path.join(kit, 'skills', sk, 'SKILL.md'), 'rb').read()))
    return out


DEADLINE = None   # time.time() by which repair stops (repair --timeout); None = no limit beyond each step's own
GAVE_UP = []      # the steps that ran out of time


def waiting(cmd, what, timeout, **kw):
    """Runs one slow step, saying first what it waits for. None when it ran out of time (its own, or repair --timeout)."""
    left = timeout if DEADLINE is None else min(timeout, DEADLINE - time.time())
    if left <= 0:
        print(f'  skipped: {what} (repair --timeout reached)', flush=True)
        GAVE_UP.append(what)
        return None
    print(f'  waiting for: {what} (up to {int(left)}s)', flush=True)
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, start_new_session=True, **kw)
    try:
        out, err = p.communicate(timeout=left)
        return subprocess.CompletedProcess(cmd, p.returncode, out, err)
    except subprocess.TimeoutExpired:
        try:
            os.killpg(p.pid, 9)   # the whole group: npm's own children would keep the pipes open
        except OSError:
            pass
        p.communicate()
        print(f'  gave up on: {what} after {int(left)}s', flush=True)
        GAVE_UP.append(what)
        return None


def tests_pass(kit):
    p = waiting([sys.executable, os.path.join(kit, 'tests', 'test_society.py')], 'the kit tests (tests/test_society.py)', 300)
    if p is None:
        return False, ['timed out']
    return p.returncode == 0, (p.stdout + p.stderr).strip().splitlines()[-1:] or ['']


def outdated_npm(project):
    """In-range (semver-compatible) updates only; a major jump is reported, never applied automatically."""
    p = waiting(['npm', 'outdated', '--json'], f'npm outdated in {os.path.basename(project)}', 300, cwd=project)
    if p is None:
        return [], []
    try:
        d = json.loads(p.stdout or '{}')
    except ValueError:
        return [], []
    try:   # without node_modules npm reports no "current": the lockfile has it
        locked = {k[13:]: v.get('version') for k, v in json.load(open(os.path.join(project, 'package-lock.json'))).get('packages', {}).items() if k.startswith('node_modules/')}
    except (OSError, ValueError):
        locked = {}
    for n, v in d.items():   # the lockfile is what gets installed; a node_modules left by an earlier check can be newer
        v['current'] = locked.get(n) or v.get('current')
    minor = [(n, v['current'], v['wanted']) for n, v in d.items() if v.get('current') and v.get('wanted') and v['current'] != v['wanted']]
    major = [(n, v.get('current'), v['latest']) for n, v in d.items() if v.get('current') and v.get('latest') and v.get('wanted') == v.get('current') != v.get('latest')]
    return minor, major


def npm_check(project):
    pk = json.load(open(os.path.join(project, 'package.json')))
    steps = [['npm', 'ci', '--no-audit', '--no-fund']] + [['npm', 'run', s] for s in ('build', 'test') if s in pk.get('scripts', {})]
    for c in steps:
        p = waiting(c, f'{" ".join(c)} in {os.path.basename(project)}', 900, cwd=project)
        if p is None:
            return False, f'{" ".join(c)} timed out'
        if p.returncode:
            print(f'    check FAIL: {" ".join(c)}')
            return False, f'{" ".join(c)} failed: {(p.stdout + p.stderr).strip().splitlines()[-1:]}'
        print(f'    check ok:   {" ".join(c)}  ({((p.stdout + p.stderr).strip().splitlines() or [""])[-1][:90]})')
    return True, ''


def repair_deps(project, dry):
    minor, major = outdated_npm(project)
    for n, cur, new in major:
        print(f'  note: {os.path.basename(project)}: {n} {cur} -> {new} is a major update; not automatic (ask the leader to plan it)')
    if not minor:
        return 0
    what = f'{os.path.basename(project)}: ' + ', '.join(f'{n} {c} -> {w}' for n, c, w in minor)
    print(f'  outdated: {what}')
    if dry:
        return 1
    # Engineer step for deps is mechanical: update in a sandbox copy; the Examiner is the project's own install + build + test.
    sand = tempfile.mkdtemp(prefix='society-deps-')
    shutil.copytree(project, sand, dirs_exist_ok=True, ignore=shutil.ignore_patterns('node_modules', '.git', 'dist'))
    up = waiting(['npm', 'install', '--no-audit', '--no-fund'] + [f'{n}@{w}' for n, c, w in minor], f'npm install in a copy of {os.path.basename(project)}', 900, cwd=sand)
    ok, why = (False, 'npm install timed out') if up is None else (False, 'npm install failed') if up.returncode else npm_check(sand)
    files = {os.path.join(project, f): open(os.path.join(sand, f), 'rb').read() for f in ('package.json', 'package-lock.json') if os.path.exists(os.path.join(sand, f))}
    shutil.rmtree(sand, ignore_errors=True)
    if not ok:
        ledger().append('change.rejected', 'repair', data={'id': '-', 'kind': 'repair', 'what': what, 'why': 'sandbox: ' + why})
        print(f'  REJECTED in the sandbox: {what} ({why})')
        return 1
    had_modules = os.path.isdir(os.path.join(project, 'node_modules'))
    change('repair', 'update ' + what, files, check=lambda: npm_check(project))
    if not had_modules:   # the check installs packages to build; don't leave hundreds of MB in the kit
        shutil.rmtree(os.path.join(project, 'node_modules'), ignore_errors=True)
    return 1


def cmd_repair(args):
    if '--schedule' in args or '--unschedule' in args:
        cur = subprocess.run(['crontab', '-l'], capture_output=True, text=True).stdout
        keep = [l for l in cur.splitlines() if '# agent-society-repair' not in l]
        if '--schedule' in args:   # runs the release copy, so a broken kit can still repair itself
            keep.append(f'17 */6 * * * SOCIETY_HOME={HOME} {sys.executable} {RELEASE}/society.py repair >> {HOME}/repair.log 2>&1 # agent-society-repair')
        subprocess.run(['crontab', '-'], input='\n'.join(keep) + '\n', text=True, check=True)
        print('repair scheduled every 6 h (log: ' + HOME + '/repair.log). Undo: society repair --unschedule' if '--schedule' in args else 'repair schedule removed')
        return
    global DEADLINE
    dry = '--dry-run' in args
    limit = os.environ.get('SOCIETY_REPAIR_TIMEOUT', '1800')
    if '--timeout' in args:
        need(args.index('--timeout') + 1 < len(args), 'usage: society repair [--dry-run] [--timeout SECONDS]')
        limit = args[args.index('--timeout') + 1]
    need(limit.isdigit() and int(limit) > 0, f'--timeout wants a number of seconds, not {limit!r}')
    DEADLINE = time.time() + int(limit)
    need(os.path.exists(os.path.join(HOME, 'install.json')), 'not installed yet: run bash install.sh first')
    inst = json.load(open(os.path.join(HOME, 'install.json')))
    kit, found = inst['kit'], 0
    print(f'society repair{" (dry run)" if dry else ""}: kit {kit}. Stops after {limit}s (--timeout SECONDS to change); npm steps can take minutes.', flush=True)
    # 1. kit files: protected ones changed or anything missing -> restore from the release; his edits to other files are kept.
    fix = {}
    for rel, h in inst['files'].items():
        p = os.path.join(kit, rel)
        if not os.path.exists(p) or (protected(rel) and sha(p) != h):
            fix[p] = open(os.path.join(RELEASE, rel), 'rb').read()
            print(f'  broken: {rel} ({"missing" if not os.path.exists(p) else "changed, protected"})')
    if fix:
        found += 1
        if not dry:
            change('repair', 'restore ' + ', '.join(os.path.relpath(p, kit) for p in fix), fix, check=lambda: tests_pass(kit), allow_protected=True)
    # 2. what install.sh put outside the kit (command link, seats, skills)
    out = {}
    for p, want in installed_links(kit):
        if isinstance(want, tuple):
            if not (os.path.islink(p) and os.readlink(p) == want[1]):
                out[p] = want
        elif not os.path.isfile(p) or open(p, 'rb').read() != want:
            out[p] = want
    for p in out:
        print(f'  outdated or broken install piece: {p}')
    if out:
        found += 1
        if not dry:
            change('repair', 'reinstall ' + ', '.join(os.path.basename(p) for p in out), out,
                   check=lambda: (all(os.path.exists(p) for p in out), 'still missing'))
    # 3. the tools the society calls
    for tool in ('claude', 'python3', 'node', 'npm', 'git'):
        if not shutil.which(tool):
            found += 1
            print(f'  dead command: {tool} is not on PATH (install it; repair cannot)')
    # 4. outdated packages in the templates and in any project you registered (one path per line in $SOCIETY_HOME/projects)
    projects = [os.path.join(kit, 'templates', t) for t in sorted(os.listdir(os.path.join(kit, 'templates')))] if os.path.isdir(os.path.join(kit, 'templates')) else []
    if os.path.exists(os.path.join(HOME, 'projects')):
        projects += [l.strip() for l in open(os.path.join(HOME, 'projects')) if l.strip()]
    for pr in projects:
        if os.path.isfile(os.path.join(pr, 'package-lock.json')) and shutil.which('npm'):
            found += repair_deps(pr, dry)
    # 5. health after repair
    ok, last = tests_pass(kit)
    print(f'  kit tests: {"pass" if ok else "FAIL " + last[0]}')
    ledger().append('repair.run', 'repair', data={'found': found, 'dry': dry, 'tests': ok})
    print(f'repair done: {found} problem(s) found' + ('' if dry else ', see: society changes'))
    need(not GAVE_UP, f'repair ran out of time ({limit}s limit, or a step\'s own): {"; ".join(GAVE_UP)} did not finish, '
         'and nothing half-done was shipped. Run it again when the machine is quieter, or with a longer --timeout.')


# ---------- RSI: Analyst -> Engineer -> Examiner (frozen bench) -> ship only if better -> auto-rollback ----------
RSI_TARGETS = ('seats/builder-brief.md',)   # what RSI may change; the bench measures it (run.py --brief)
RSI_MARGIN = 0.05   # a candidate must beat the old score by this much: smaller gains are run-to-run noise


def claude_p(prompt, cwd=None, tools='Read,Glob,Grep'):
    cmd = shlex.split(os.environ.get('SOCIETY_RSI_CLAUDE', 'claude -p')) + ['--allowedTools', tools, '--permission-mode', 'acceptEdits']
    p = subprocess.run(cmd, input=prompt, capture_output=True, text=True, cwd=cwd, timeout=1800)
    if p.returncode and NOT_SIGNED.search(p.stdout + p.stderr):
        sys.exit(SIGNIN + '. Nothing changed.')
    return p.stdout


def bench_mean(kit, brief, tasks):
    cmd = os.environ.get('SOCIETY_BENCH', f'{shlex.quote(sys.executable)} {shlex.quote(os.path.join(kit, "bench", "run.py"))}')
    p = subprocess.run(f'{cmd} --only {",".join(tasks)} --jobs 2 --brief {shlex.quote(brief)}', shell=True, capture_output=True, text=True, timeout=7200)
    for line in reversed(p.stdout.strip().splitlines()):
        try:
            return json.loads(line)['mean'], p.stdout
        except (ValueError, KeyError):
            pass
    return None, p.stdout + p.stderr


def cmd_rsi(args):
    dry = '--dry-run' in args
    signed_in_or_exit(os.environ.get('SOCIETY_RSI_CLAUDE', 'claude -p'))   # before the baseline bench, which takes minutes
    kit = live_kit()
    tasks = (args[args.index('--tasks') + 1] if '--tasks' in args else 'society-tally,society-shop,society-report').split(',')   # the society tasks: the older ones score 1.0 on current models
    target = os.path.join(kit, RSI_TARGETS[0])
    evidence = []
    for e in ledger().events():
        if e['type'] in ('grade.failed', 'grade.passed', 'charge.filed') or (e['type'] == 'task.reported' and LAZY.search(e['data'].get('line', ''))):   # passed grades still carry the grader's FIX FIRST notes
            g = ''
            for p in e['proof']:
                if p.endswith('.md') and os.path.exists(p):
                    g = open(p).read()[-1500:]
            evidence.append(f"{e['type']} #{e['order']}: {json.dumps(e['data'])} {g}")
    print(f'RSI: {len(evidence)} piece(s) of evidence from the ledger; bench tasks {",".join(tasks)}')
    # the Examiner's baseline first: what the current brief fails on the frozen bench is evidence too
    print('Examiner: baseline run of the current brief...', flush=True)
    old_score, old_out = bench_mean(kit, target, tasks)
    fails = [l.strip() for l in old_out.splitlines() if l.startswith('FAIL ')]
    evidence += [f'bench (current brief) {l}' for l in fails]
    # Analyst: one change, with the evidence for it
    analyst = claude_p(open(os.path.join(kit, 'seats', 'rsi-analyst.md')).read() + '\n\n## The current builder brief\n' + open(target).read() +
                       '\n\n## Evidence (newest last)\n' + ('\n'.join(evidence[-30:]) or 'none yet: propose the one change most likely to raise first-try grades'))
    m = re.search(r'\{.*\}', analyst, re.S)
    try:
        prop = json.loads(m.group(0))
        change_text, why = prop['change'], prop['why']
    except (AttributeError, ValueError, KeyError):
        sys.exit(f'society: the Analyst gave no proposal JSON; nothing changed. It said: {analyst[-400:]}')
    L = ledger()
    L.append('rsi.proposed', 'analyst', data={'target': RSI_TARGETS[0], 'change': change_text, 'why': why})
    print(f'Analyst: {change_text}\n  why: {why}')
    if dry:
        return
    # Engineer: writes the candidate in a sandbox, never in the kit
    sand = tempfile.mkdtemp(prefix='society-rsi-')
    cand = os.path.join(sand, 'builder-brief.md')
    shutil.copy(target, cand)
    claude_p(f'Edit builder-brief.md in this folder to make this one change, and nothing else:\n{change_text}\nKeep it short (under 60 lines). '
             'Do not add rules about laws, grading or tests being skipped.', cwd=sand, tools='Read,Edit,Write')
    new = open(cand, 'rb').read()
    if new == open(target, 'rb').read():
        L.append('rsi.rejected', 'engineer', data={'why': 'the Engineer made no change'})
        sys.exit('society: the Engineer made no change; nothing shipped')
    L.append('rsi.candidate', 'engineer', data={'bytes': len(new)}, proof=[cand])
    # Examiner: the frozen bench, same tasks, old brief vs new brief
    print('Examiner: running the frozen bench on the new brief (several minutes)...', flush=True)
    new_score, new_out = bench_mean(kit, cand, tasks)
    open(os.path.join(sand, 'examiner.log'), 'w').write(f'OLD\n{old_out}\n\nNEW\n{new_out}\n')
    L.append('rsi.examined', 'examiner', data={'old': old_score, 'new': new_score, 'tasks': tasks}, proof=[os.path.join(sand, 'examiner.log')])
    print(f'Examiner: old {old_score} -> new {new_score}')
    if old_score is None or new_score is None or new_score < old_score + RSI_MARGIN:
        L.append('change.rejected', 'examiner', data={'id': '-', 'kind': 'rsi', 'what': change_text[:120],
                 'why': f'bench {old_score} -> {new_score}: not better by {RSI_MARGIN}'})
        print(f'Not better by {RSI_MARGIN}: rejected, nothing changed.')
        return
    change('rsi', f'builder brief: {change_text[:120]} (bench {old_score:.2f} -> {new_score:.2f})', {target: new}, check=lambda: tests_pass(kit))


# ---------- the view: the world of YOUR society ----------
def world_env(port):
    env = dict(os.environ, SOCIETY_LEDGER_DIR=os.path.join(HOME, 'ledger'))
    if os.path.isdir(os.path.join(HOME, 'theme')):
        env['SOCIETY_THEME_DIR'] = os.path.join(HOME, 'theme')
    return env, ['node', os.path.join(live_kit(), 'world', 'server.mjs'), str(port)]


def _alive(rec, *marks):
    """rec = {'pids': [...]} from a .json; true while one of its pids is still a process of ours (cmdline has a mark)."""
    for pid in (rec or {}).get('pids', []):
        try:
            cmdline = open(f'/proc/{pid}/cmdline', 'rb').read().decode(errors='replace') if os.path.exists('/proc') else ''
            os.kill(pid, 0)
            if not os.path.exists('/proc') or any(m in cmdline for m in marks):
                return True
        except (OSError, ProcessLookupError):
            pass
    return False


def _rec(name):
    try:
        return json.load(open(os.path.join(HOME, name)))
    except (OSError, ValueError):
        return None


def _stop(name, *marks):
    rec = _rec(name)
    if not _alive(rec, *marks):
        print(f'nothing running ({name.split(".")[0]})')
    else:
        for pid in rec['pids']:
            try:
                os.kill(pid, 15)
            except OSError:
                pass
        print(f'stopped {name.split(".")[0]}' + (f' ({rec["url"]} no longer answers)' if rec.get('url') else ''))
    if os.path.exists(os.path.join(HOME, name)):
        os.remove(os.path.join(HOME, name))


def _port_free(port):
    import socket
    with socket.socket() as so:
        return so.connect_ex(('127.0.0.1', int(port))) != 0


def cmd_view(args):
    if args[:1] == ['--stop']:
        return _stop('view.json', 'server.mjs')
    port = args[0] if args else '8970'
    need(shutil.which('node'), 'node is not installed (Node 18+ is needed for the view)')
    if _alive(_rec('view.json'), 'server.mjs'):
        sys.exit(f'society: the view is already running: http://localhost:{_rec("view.json")["port"]}  (stop it: society view --stop)')
    need(_port_free(port), f'port {port} is in use by another program. Pick another: society view 8971')
    env, cmd = world_env(port)
    json.dump({'pids': [os.getpid()], 'port': port}, open(os.path.join(HOME, 'view.json'), 'w'))   # exec keeps this pid
    print(f'Your society: http://localhost:{port}   (flow map: http://localhost:{port}/flow/)   Stop: Ctrl-C or society view --stop', flush=True)
    os.execvpe(cmd[0], cmd, env)


def cmd_share(args):
    """One public link at a time; it stops with Ctrl-C or society share --stop."""
    if args[:1] == ['--stop']:
        return _stop('share.json', 'cloudflared', 'society')
    old = _rec('share.json')
    if _alive(old, 'cloudflared', 'society'):
        sys.exit(f'society: a share link is already running: {old.get("url", "?")}\nOne public link at a time. Stop it first: society share --stop')
    port = args[0] if args else '8970'
    if not shutil.which('cloudflared'):
        sys.exit('society: share needs cloudflared (free, no account): https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/\n'
                 'Or make a lasting link on your own Vercel: society export site && npx vercel deploy site')
    srv = None
    if _port_free(port):   # reuse a running view on that port, else start one
        env, cmd = world_env(port)
        srv = subprocess.Popen(cmd, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    tun = subprocess.Popen(['cloudflared', 'tunnel', '--no-autoupdate', '--url', f'http://127.0.0.1:{port}'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    pids = [os.getpid(), tun.pid] + ([srv.pid] if srv else [])
    json.dump({'pids': pids, 'port': port}, open(os.path.join(HOME, 'share.json'), 'w'))
    try:
        for line in tun.stdout:
            m = re.search(r'https://[a-z0-9-]+\.trycloudflare\.com', line)
            if m:
                json.dump({'pids': pids, 'port': port, 'url': m.group(0)}, open(os.path.join(HOME, 'share.json'), 'w'))
                print(f'Your private link: {m.group(0)}\nAnyone with the link can see the view (read-only). Stop it: Ctrl-C or society share --stop', flush=True)
                ledger().append('view.shared', 'leader', data={'url': m.group(0)})
            # keep reading after the link is found: an unread pipe fills up and stalls the tunnel
        code = tun.wait()
        print(f'society: the tunnel stopped (cloudflared exit {code}). Run society share again for a new link.', flush=True)
    except KeyboardInterrupt:
        pass
    finally:
        tun.terminate()
        if srv:
            srv.terminate()
        if os.path.exists(os.path.join(HOME, 'share.json')):
            os.remove(os.path.join(HOME, 'share.json'))


def cmd_export(args):
    need(len(args) == 1, 'usage: society export <empty folder>')
    out, kit = os.path.abspath(args[0]), live_kit()
    need(not os.path.exists(out) or not os.listdir(out), f'{out} is not empty')
    shutil.copytree(os.path.join(kit, 'world'), out, dirs_exist_ok=True, ignore=shutil.ignore_patterns('server.mjs', 'themes', '*.test.*'))
    shutil.copytree(os.path.join(kit, 'flow'), os.path.join(out, 'flow'))
    theme = os.path.join(HOME, 'theme') if os.path.isdir(os.path.join(HOME, 'theme')) else os.path.join(kit, 'world', 'themes', 'default')
    shutil.copytree(os.path.join(kit, 'world', 'themes'), os.path.join(out, 'themes'))
    shutil.copytree(theme, os.path.join(out, 'theme'), dirs_exist_ok=True)
    events = [{'id': e['id'], 'at': e['at'], 'seat': e['seat'], 'type': e['type'], 'order': e['order'],
               'to': e['data'].get('to'), 'owner': e['data'].get('owner'), 'ask': e['data'].get('ask'), 'status': e['data'].get('status'),
               'score': e['data'].get('score')} for e in ledger().events()]
    json.dump({'source': 'live', 'file': 'board.json', 'modified': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'events': events},
              open(os.path.join(out, 'board.json'), 'w'))
    json.dump({'god': False, 'chat': False, 'board': './board.json'}, open(os.path.join(out, 'config.json'), 'w'))   # what the static copy allows
    print(f'static view written to {out} ({len(events)} events). Make a link on your own Vercel: npx vercel deploy {args[0]}')


def theme_dir(arg):
    """A theme folder from here, else from the installed kit: 'world/themes/night' and plain 'night' work from any folder."""
    here = os.path.abspath(os.path.expanduser(arg))
    if os.path.isfile(os.path.join(here, 'theme.json')) or os.path.isabs(os.path.expanduser(arg)):
        return here
    for kit in dict.fromkeys((live_kit(), KIT)):
        for c in (os.path.join(kit, arg), os.path.join(kit, 'world', 'themes', arg)):
            if os.path.isfile(os.path.join(c, 'theme.json')):
                return os.path.abspath(c)
    return here


def cmd_theme(args):
    need(len(args) == 1, 'usage: society theme <theme folder | default>')
    dst = os.path.join(HOME, 'theme')
    if args[0] == 'default':
        if not os.path.isdir(dst):
            print('already on the default theme'); return
        bak = os.path.join(HOME, 'changes', 'theme-' + time.strftime('%Y%m%d%H%M%S'))
        shutil.move(dst, bak)
        ledger().append('change.shipped', 'leader', data={'id': os.path.basename(bak), 'kind': 'theme', 'what': 'theme -> default', 'undo': f'society theme {bak}'})
        print(f'theme reset to default. Undo: society theme {bak}  (restart society view)')
        return
    src = theme_dir(args[0])
    need(os.path.isfile(os.path.join(src, 'theme.json')), f'{src} has no theme.json (themes that ship with the kit: '
         + ', '.join(sorted(os.listdir(os.path.join(KIT, 'world', 'themes'))) if os.path.isdir(os.path.join(KIT, 'world', 'themes')) else 'none') + ')')
    try:
        json.load(open(os.path.join(src, 'theme.json')))
    except ValueError as e:
        sys.exit(f'society: refused. theme.json does not parse: {e}')
    bak = None
    if os.path.isdir(dst):
        bak = os.path.join(HOME, 'changes', 'theme-' + time.strftime('%Y%m%d%H%M%S'))
        shutil.move(dst, bak)
    shutil.copytree(src, dst)
    undo = f'society theme {bak}' if bak else 'society theme default'
    ledger().append('change.shipped', 'leader', data={'id': 'theme', 'kind': 'theme', 'what': f'theme -> {os.path.basename(src)}', 'undo': undo})
    print(f'theme {os.path.basename(src)} applied. Restart society view to see it. Undo: {undo}')


CMDS = {'lead': cmd_lead, 'order': cmd_order, 'plan': cmd_plan, 'report': cmd_report, 'grade': cmd_grade,
        'check': cmd_check, 'charge': cmd_charge, 'board': cmd_board, 'log': cmd_log, 'view': cmd_view, 'share': cmd_share,
        'export': cmd_export, 'theme': cmd_theme, 'repair': cmd_repair, 'rsi': cmd_rsi, 'changes': cmd_changes, 'undo': cmd_undo,
        'snapshot': cmd_snapshot}

TOOLS = ('say', 'inbox', 'type', 'decide', 'stuck', 'projects', 'heavy')

if __name__ == '__main__':
    if sys.argv[1:2] and sys.argv[1] in TOOLS or sys.argv[1:3] == ['help', 'tools']:
        sys.modules.setdefault('society', sys.modules['__main__'])   # society_tools reuses this module, not a second copy
        sys.path.insert(0, KIT)
        import society_tools
        if sys.argv[1] == 'help':
            print(society_tools.__doc__.strip()); sys.exit(0)
        society_tools.CMDS[sys.argv[1]](sys.argv[2:]); sys.exit(0)
    if len(sys.argv) < 2 or sys.argv[1] not in CMDS:
        print(__doc__.strip())
        sys.exit(0 if sys.argv[1:2] in ([], ['-h'], ['--help'], ['help']) else 2)
    CMDS[sys.argv[1]](sys.argv[2:])
