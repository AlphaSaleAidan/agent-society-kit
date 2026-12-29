"""Day-to-day tools for the society, added in 0.6.0 (see CHANGELOG.md). society.py loads this file only for these commands.

  society say "<text>"                       leave a line for the leader in the inbox (never typed into anyone's window)
  society inbox [--follow] [--all]           read new inbox lines (a cursor remembers what you have seen)
  society type <tmux-target> "<text>"        type into ANOTHER agent's tmux pane safely (draft saved, waits for a person)
  society decide add "<question>" --expect "<answer>" [--opt "<other>"]... [--why "<context>"]
  society decide list | serve [port]         a decision page: one click per question, the expected answer first
  society stuck [--tmux]                     stuck audit: blocked, silent or waiting work, and (with --tmux) panes on a yes/no prompt
  society projects [--html FILE]             project board: one card per project in five columns
  society heavy [--why | --now | --timeout N | --remote | --gpu | --gpu-line] <cmd ...>   run a heavy job in a queue (bin/heavy)
"""
import contextlib, fcntl, html, importlib.util, json, os, re, shlex, subprocess, sys, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

S = sys.modules.get('society')
if not hasattr(S, 'KIT'):   # 'society' can resolve to the core/society/ package (pytest, or core/ on sys.path): load society.py itself
    _spec = importlib.util.spec_from_file_location('society', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'society.py'))
    S = importlib.util.module_from_spec(_spec)
    _spec.loader.exec_module(S)

BIN = os.path.join(S.KIT, 'bin')


# ---------- the inbox: the one safe way to reach the leader ----------
def inbox_file():
    return os.path.join(S.HOME, 'inbox.log')


def say(text, by=None):
    """Append one line. Nothing is ever typed into a terminal, so a person typing in the leader window loses nothing."""
    os.makedirs(S.HOME, exist_ok=True)
    line = ' '.join(str(text).split())
    with open(inbox_file(), 'a') as f:
        f.write(f"{time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}\t{by or os.environ.get('SOCIETY_BY', 'agent')}\t{line}\n")
    return line


def cmd_say(args):
    S.need(len(args) >= 1 and ' '.join(args).strip(), 'usage: society say "<one line for the leader>"')
    say(' '.join(args))
    print('Saved in the inbox (nothing typed into any window). The leader reads it with: society inbox')


def _inbox_lines():
    try:
        return open(inbox_file()).read().splitlines()
    except OSError:
        return []


def _inbox_new(show_all=False):
    """New lines since the shared cursor, which only plain `society inbox` moves (under a lock, so two readers never skip or repeat)."""
    os.makedirs(S.HOME, exist_ok=True)
    pos_f = os.path.join(S.HOME, 'inbox.pos')
    with open(pos_f, 'a+') as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        f.seek(0)
        lines = _inbox_lines()
        pos = 0 if show_all else min(int(f.read().strip() or 0), len(lines))
        f.seek(0); f.truncate(); f.write(str(len(lines)))
    return lines[pos:]


def _show(lines):
    for ln in lines:
        at, by, text = (ln.split('\t', 2) + ['', ''])[:3]
        print(f'{at} [{by}] {text}', flush=True)


def cmd_inbox(args):
    follow, show_all = '--follow' in args, '--all' in args
    if not follow:
        return _show(_inbox_new(show_all))
    # --follow watches from where the file ends now (or the start with --all) and never moves the shared cursor,
    # so the leader's own `society inbox` still gets every line
    pos = 0 if show_all else len(_inbox_lines())
    while True:
        lines = _inbox_lines()
        _show(lines[pos:])
        pos = len(lines)
        time.sleep(float(os.environ.get('SOCIETY_INBOX_EVERY', '5')))


# ---------- safe typing into another agent's tmux pane ----------
def cmd_type(args):
    S.need(len(args) == 2, 'usage: society type <tmux-target, e.g. work:2> "<text>"')
    env = dict(os.environ, SAFE_TYPE_DRAFTS=os.path.join(S.HOME, 'drafts.log'))
    r = subprocess.run(['sh', os.path.join(BIN, 'safe-type'), *args], env=env)
    sys.exit(r.returncode)


# ---------- the decision page ----------
def ddir():
    d = os.path.join(S.HOME, 'decisions')
    os.makedirs(d, exist_ok=True)
    return d


def decisions():
    try:
        return json.load(open(os.path.join(ddir(), 'decisions.json')))
    except (OSError, ValueError):
        return []


def answers():
    """Latest answer per decision id (the last click wins)."""
    out = {}
    try:
        for ln in open(os.path.join(ddir(), 'answers.jsonl')):
            try:
                r = json.loads(ln)
            except ValueError:
                continue
            if isinstance(r, dict) and isinstance(r.get('id'), str):
                out[r['id']] = r
    except OSError:
        pass
    return out


def record_answer(did, a, note=''):
    d = next((x for x in decisions() if x['id'] == did), None)
    if d is None or (a not in [d['exp']] + d['opts'] + ['Note only']):
        return None
    note = ' '.join(str(note).split())[:500]
    rec = {'t': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'id': did, 'q': d['q'], 'a': a, 'note': note,
           'exp': d['exp'], 'match': a == d['exp']}
    with open(os.path.join(ddir(), 'answers.jsonl'), 'a') as f:
        f.write(json.dumps(rec) + '\n')
    say(f"DECISION: {d['q']} -> {a}" + (f' | note: {note}' if note else '') +
        ('' if a == 'Note only' else ' | the expected answer' if rec['match'] else ' | NOT the expected answer'), by='owner')
    return rec


PAGE = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Decisions</title><style>
body{font:16px/1.5 system-ui,sans-serif;margin:0;background:#f6f7f9;color:#1b1f24}main{max-width:760px;margin:0 auto;padding:24px 16px}
h1{font-size:22px;margin:0 0 4px}.sub{color:#57606a;margin:0 0 20px}.card{background:#fff;border:1px solid #d8dee4;border-radius:10px;padding:16px;margin:0 0 14px}
.q{font-weight:600;margin:0 0 6px}.why{color:#424a53;margin:0 0 12px}.row{display:flex;flex-wrap:wrap;gap:8px}
button{font:inherit;border:1px solid #d0d7de;background:#fff;border-radius:8px;padding:10px 14px;min-height:44px;cursor:pointer;text-align:left}
button.exp{background:#1f6feb;border-color:#1f6feb;color:#fff;font-weight:600}button:disabled{opacity:.5;cursor:default}
textarea{width:100%;box-sizing:border-box;font:inherit;border:1px solid #d0d7de;border-radius:8px;padding:8px;margin:10px 0 0;min-height:44px}
.done{color:#1a7f37;font-weight:600;margin:10px 0 0}.err{color:#cf222e;margin:10px 0 0}</style></head><body><main>
<h1>Decisions</h1><p class="sub">The blue button is the answer the team expects. Pick another, or add a note. {{score}}</p>{{cards}}</main>
<script>
document.querySelectorAll('.card').forEach(function(c){c.querySelectorAll('button').forEach(function(b){b.onclick=function(){
  var bs=c.querySelectorAll('button');bs.forEach(function(x){x.disabled=true});var st=c.querySelector('.st');st.className='st';st.textContent='Sending...';
  fetch('answer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:c.dataset.id,a:b.dataset.a,note:c.querySelector('textarea').value})})
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(){st.className='st done';st.textContent='Sent: '+b.dataset.a;bs.forEach(function(x){x.disabled=false})})
  .catch(function(e){st.className='st err';st.textContent='Not sent ('+e.message+'). Your note is still here; try again.';bs.forEach(function(x){x.disabled=false})});}})});
</script></body></html>'''


def page():
    e = html.escape
    ans = answers()
    cards = []
    for d in decisions():
        last = ans.get(d['id'])
        btns = ''.join(f'<button class="{"exp" if a == d["exp"] else ""}" data-a="{e(a, True)}">{e(a)}</button>'
                       for a in [d['exp']] + d['opts'] + ['Note only'])
        cards.append(f'<div class="card" data-id="{e(d["id"], True)}"><p class="q">{e(d["q"])}</p>'
                     + (f'<p class="why">{e(d["why"])}</p>' if d.get('why') else '') + f'<div class="row">{btns}</div>'
                     + '<textarea placeholder="Note (optional)"></textarea>'
                     + f'<p class="st{" done" if last else ""}">{"Last answer: " + e(last["a"]) if last else ""}</p></div>')
    scored = [ans[d['id']] for d in decisions() if d['id'] in ans and ans[d['id']]['a'] != 'Note only']
    score = f'{sum(r["match"] for r in scored)} of {len(scored)} answers matched.' if scored else ''
    return PAGE.replace('{{score}}', score).replace('{{cards}}', ''.join(cards) or '<p>No open decisions.</p>')


class DecisionHandler(BaseHTTPRequestHandler):
    def _ours(self):   # DNS rebinding: a page on another site that points its name at 127.0.0.1 still sends its own Host
        port = self.server.server_address[1]
        hosts = {f'localhost:{port}', f'127.0.0.1:{port}', f"{os.environ.get('SOCIETY_BIND', '127.0.0.1')}:{port}"}
        if self.headers.get('Host') in hosts:
            return True
        self._out(403, '{"error":"other site"}')
        return False

    def _out(self, code, body, ctype='application/json'):
        b = body.encode()
        self.send_response(code)
        self.send_header('Content-Type', ctype + '; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        if not self._ours():
            return
        if urlsplit(self.path).path in ('/', '/index.html'):
            return self._out(200, page(), 'text/html')
        if self.path == '/decisions.json':
            return self._out(200, json.dumps({'decisions': decisions(), 'answers': answers()}))
        self._out(404, '{"error":"not found"}')

    def do_POST(self):
        if not self._ours():
            return
        origin = self.headers.get('Origin')
        if origin and urlsplit(origin).netloc != self.headers.get('Host'):
            return self._out(403, '{"error":"other site"}')   # another page in the browser can't answer for you
        if self.path != '/answer':
            return self._out(404, '{"error":"not found"}')
        try:
            d = json.loads(self.rfile.read(min(int(self.headers.get('Content-Length') or 0), 8192)))
            rec = record_answer(str(d['id']), str(d['a']), str(d.get('note', '')))
        except (ValueError, KeyError, TypeError):
            rec = None
        self._out(200, json.dumps(rec)) if rec else self._out(400, '{"error":"unknown decision or answer"}')

    def log_message(self, *a):
        pass


@contextlib.contextmanager
def decisions_locked():   # two agents adding at once must not lose a question
    with open(os.path.join(ddir(), 'decisions.lock'), 'a') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        yield


def save_decisions(edit):
    f = os.path.join(ddir(), 'decisions.json')
    with decisions_locked():
        tmp = f'{f}.{os.getpid()}.tmp'
        with open(tmp, 'w') as out:
            json.dump(edit(decisions()), out, indent=1)
        os.replace(tmp, f)


def cmd_decide(args):
    sub = args[0] if args else 'list'
    if sub == 'add':
        q, exp, opts, why, rest = None, None, [], '', args[1:]
        while rest:
            a = rest.pop(0)
            if a == '--expect' and rest:
                exp = rest.pop(0)
            elif a == '--opt' and rest:
                opts.append(rest.pop(0))
            elif a == '--why' and rest:
                why = rest.pop(0)
            elif q is None:
                q = a
            else:
                S.need(False, f'unknown argument: {a}')
        S.need(q and exp, 'usage: society decide add "<question>" --expect "<the answer you expect>" [--opt "<other>"]... [--why "<context>"]')
        did = 'd-' + uuid.uuid4().hex[:8]
        save_decisions(lambda ds: ds + [{'id': did, 'q': q, 'exp': exp, 'opts': [o for o in opts if o != exp], 'why': why}])
        print(f'decision {did} added. Show the page: society decide serve')
    elif sub == 'remove':
        S.need(len(args) == 2, 'usage: society decide remove <id>')
        save_decisions(lambda ds: [d for d in ds if d['id'] != args[1]])
        print(f'decision {args[1]} removed (its answers stay in answers.jsonl)')
    elif sub == 'list':
        ans = answers()
        for d in decisions():
            a = ans.get(d['id'])
            print(f"{d['id']}  {d['q']}\n      expected: {d['exp']}" + (f"\n      answered: {a['a']}" + (' (matched)' if a['match'] else '') if a else '\n      not answered yet'))
        if not decisions():
            print('No decisions yet. Add one: society decide add "<question>" --expect "<answer>"')
    elif sub == 'serve':
        port = int(args[1]) if len(args) > 1 else 8971
        srv = ThreadingHTTPServer((os.environ.get('SOCIETY_BIND', '127.0.0.1'), port), DecisionHandler)
        print(f'decision page: http://localhost:{port}  (Ctrl-C stops it; answers go to the inbox)', flush=True)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
    else:
        S.need(False, 'usage: society decide add|list|remove|serve')


# ---------- stuck audit ----------
PROMPT_RE = re.compile(r'(Do you want to (proceed|make this edit|create|run)|Allow this|\b1\. Yes\b.*\n.*\b2\. )', re.I)
BLOCKED_MIN = 20


def tmux_prompts():
    """(target, first line of the prompt) for every tmux pane showing a yes/no permission prompt now."""
    try:
        panes = subprocess.run(['tmux', 'list-panes', '-a', '-F', '#{session_name}:#{window_index}.#{pane_index}|||#{window_name}'],
                               capture_output=True, text=True, timeout=10).stdout.splitlines()
    except (OSError, subprocess.TimeoutExpired):
        return []
    out = []
    for ln in panes:
        tgt, _, name = ln.partition('|||')   # not a tab: tmux 3.4+ prints a tab in -F output as '_'
        scr = subprocess.run(['tmux', 'capture-pane', '-p', '-t', tgt], capture_output=True, text=True).stdout
        tail = '\n'.join([x for x in scr.splitlines() if x.strip()][-15:])
        m = PROMPT_RE.search(tail)
        if m:
            out.append((tgt, name, m.group(0).splitlines()[0].strip()[:120]))
    return out


def stuck(o, now=None, prompts=None):
    """Plain lines for everything waiting: blocked 20 min+, silent 3 h+, done but ungraded, and panes on a prompt 10 min+.
    prompts=None (no --tmux): the prompt timers are left alone, so a plain run never restarts them."""
    now = now or time.time()
    out = []
    for r in o.values():
        if r['state'] == 'blocked' and now - r['ts'] > BLOCKED_MIN * 60:
            out.append(f"#{r['id']} blocked {S.age(r['ts'])}: {r['last'][:100]}. Answer it, then: society report {r['id']} progress \"<what changed>\"")
    out += [f'{oid} {why}' for kind, oid, why in S.flags(o, now) if 'no news' in why or 'never graded' in why]
    if prompts is None:
        return out
    seen_f = os.path.join(S.HOME, 'stuck-seen.json')
    try:
        seen = json.load(open(seen_f))
    except (OSError, ValueError):
        seen = {}
    keep = {}
    for tgt, name, what in prompts:
        k = f'{tgt}|{what}'
        keep[k] = seen.get(k, now)
        if now - keep[k] >= 600:
            out.append(f"pane {tgt} ({name}) has waited on a yes/no prompt for {int((now - keep[k]) / 60)} min: {what}")
    if prompts or seen:
        os.makedirs(S.HOME, exist_ok=True)
        json.dump(keep, open(seen_f, 'w'))
    return out


def cmd_stuck(args):
    lines = stuck(S.orders(S.ledger()), prompts=tmux_prompts() if '--tmux' in args else None)
    for ln in lines:
        print(ln)
        if '--say' in args:
            say('STUCK: ' + ln, by='stuck-audit')
    print(f'{len(lines)} thing(s) waiting.' if lines else 'Stuck audit: nothing waiting.')


# ---------- project board ----------
COLS = (('needs_you', 'Needs you'), ('working', 'Working'), ('checking', 'Checking'), ('done', 'Done this week'), ('parked', 'Parked'))


def project_of(r):
    return r.get('project') or os.path.basename((r.get('cwd') or '').rstrip('/')) or 'misc'


def column(rs, now):
    """One column per project, from its orders: the most urgent state wins."""
    live = [r for r in rs if r['state'] != 'verified']
    if any(r['state'] == 'blocked' for r in live):
        return 'needs_you'
    if live and all(now - r['ts'] > 3 * 86400 for r in live):
        return 'parked'
    if any(r['state'] in ('done', 'grade-failed') for r in live):
        return 'checking'
    if live:
        return 'working'
    return 'done' if max(r['ts'] for r in rs) > now - 7 * 86400 else 'parked'


NEXT = {'blocked': 'answer the question in its last report', 'done': 'grade it: society grade {id}',
        'grade-failed': 'fix the grader\'s first items, then report done again', 'open': 'write the plan',
        'planned': 'build it', 'building': 'finish and prove it', 'verified': 'nothing: verified'}


def projects(o, now=None):
    now = now or time.time()
    by = {}
    for r in o.values():
        by.setdefault(project_of(r), []).append(r)
    cards = []
    for name, rs in by.items():
        rs.sort(key=lambda r: r['ts'])
        top = next((r for r in reversed(rs) if r['state'] == 'blocked'), None) or next((r for r in reversed(rs) if r['state'] != 'verified'), rs[-1])
        cards.append({'project': name, 'column': column(rs, now), 'orders': len(rs), 'verified': sum(r['state'] == 'verified' for r in rs),
                      'now': top['ask'][:120], 'last': top['last'][:140], 'next': NEXT.get(top['state'], top['state']).format(id=top['id']),
                      'age': S.age(top['ts']), 'ts': top['ts']})
    return sorted(cards, key=lambda c: -c['ts'])


def cmd_projects(args):
    cards = projects(S.orders(S.ledger()))
    if args[:1] == ['--html']:
        S.need(len(args) == 2, 'usage: society projects --html <file>')
        e = html.escape
        cols = ''.join(f'<section><h2>{e(t)} <span>{sum(c["column"] == k for c in cards)}</span></h2>' + ''.join(
            f'<article><h3>{e(c["project"])}</h3><p>{e(c["now"])}</p><p class="n"><b>Next:</b> {e(c["next"])}</p>'
            f'<p class="m">{c["verified"]}/{c["orders"]} verified &middot; {e(c["age"])} ago</p></article>'
            for c in cards if c['column'] == k) + '</section>' for k, t in COLS)
        with open(args[1], 'w') as f:
            f.write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Projects</title><style>body{{font:15px/1.45 system-ui,sans-serif;margin:0;padding:20px;background:#f6f7f9;color:#1b1f24}}
main{{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}}h1{{font-size:22px;margin:0 0 14px}}
h2{{font-size:14px;text-transform:uppercase;letter-spacing:.04em;color:#57606a;margin:0 0 8px}}h2 span{{color:#8c959f}}
article{{background:#fff;border:1px solid #d8dee4;border-radius:10px;padding:12px;margin:0 0 10px}}h3{{font-size:16px;margin:0 0 4px}}
p{{margin:0 0 6px}}.n{{color:#0b4f9c}}.m{{color:#6e7781;font-size:13px}}</style></head><body><h1>Projects</h1><main>{cols}</main></body></html>''')
        print(f'project board written: {args[1]}')
        return
    if not cards:
        print('No projects yet. Orders are grouped by the folder they were made in (or society order --project NAME).')
    for k, t in COLS:
        cs = [c for c in cards if c['column'] == k]
        if cs:
            print(f'\n{t} ({len(cs)})')
            for c in cs:
                print(f"  {c['project']:<18} {c['now'][:70]}\n  {'':<18} next: {c['next']}  ({c['verified']}/{c['orders']} verified, {c['age']})")


# ---------- heavy jobs ----------
def cmd_heavy(args):
    S.need(args, 'usage: society heavy [--why | --now | --timeout N | --remote | --gpu | --gpu-line] <command ...>')
    os.execvp('bash', ['bash', os.path.join(BIN, 'heavy'), *args])


CMDS = {'say': cmd_say, 'inbox': cmd_inbox, 'type': cmd_type, 'decide': cmd_decide, 'stuck': cmd_stuck,
        'projects': cmd_projects, 'heavy': cmd_heavy}
