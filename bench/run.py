"""Society bench runner. python3 run.py --freeze | python3 run.py [--model M] [--only task,...] [--jobs 3] [--brief FILE]
--brief FILE: text put in front of every task (the RSI Examiner compares a seat brief this way; the tasks themselves never change).
Each task: copy tasks/<id>/work to a fresh temp dir, hand task.md to the model as a Codex job sandboxed to that dir, then run
checks/<id>.py on the dir (the checks live outside the dir, so a builder can't edit them; L12). Refuses to run if tasks/ or
checks/ no longer match HASH (frozen set). Every run is kept (L14): results/<run>.jsonl."""
import concurrent.futures as cf, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import agent
B = os.path.dirname(os.path.abspath(__file__))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d

def digest():
    h = hashlib.sha256()
    for root in ('tasks', 'checks'):
        for d, _, fs in sorted(os.walk(os.path.join(B, root))):
            for f in sorted(fs):
                if '__pycache__' in d: continue
                p = os.path.join(d, f); h.update(os.path.relpath(p, B).encode()); h.update(open(p, 'rb').read())
    return h.hexdigest()

def tokens(jsonl):
    n = 0
    for l in jsonl.splitlines():
        try: e = json.loads(l)
        except ValueError: continue
        u = e.get('usage') or (e.get('msg') or {}).get('usage') or {}
        if e.get('type') in ('turn.completed', 'token_count') or u:
            n = max(n, sum(v for k, v in u.items() if isinstance(v, int) and k in ('input_tokens', 'output_tokens')))
    return n

def one(task, model, run_id):
    T = tempfile.mkdtemp(prefix=f'bench-{task}-'); W = os.path.join(T, 'work'); shutil.copytree(os.path.join(B, 'tasks', task, 'work'), W)
    brief = open(os.path.join(B, 'tasks', task, 'task.md')).read()
    guild = re.search(r'guild:\s*(.+)', brief).group(1).split(' (')[0].strip()
    prompt = BRIEF + brief + "\n\nWork only inside the current folder. Do the whole task, write the files, then stop. Do not ask questions."
    t0 = time.time()
    try:
        if agent.is_claude(model):
            _, ctok, rc = agent.run(model, W, prompt); out = ''
        else:
            p = subprocess.run(['codex', 'exec', '-m', model, '-c', 'model_reasoning_effort="high"', '-s', 'workspace-write', '-C', W, '--skip-git-repo-check', '--json',
                                '-o', os.path.join(T, 'last.txt'), prompt], capture_output=True, text=True, timeout=1200, stdin=subprocess.DEVNULL)
            out, rc, ctok = p.stdout, p.returncode, None
    except subprocess.TimeoutExpired as e:
        out, rc = (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else (e.stdout or ''), 'timeout'
    secs = round(time.time() - t0)
    c = subprocess.run([sys.executable, os.path.join(B, 'checks', task + '.py'), W], capture_output=True, text=True, timeout=300)
    try: r = json.loads(c.stdout.strip().splitlines()[-1])
    except Exception: r = {'pass': False, 'score': 0, 'items': [{'item': 'check crashed: ' + c.stderr[-200:], 'ok': False}]}
    row = {'run': run_id, 'hash': HASH[:12], 'task': task, 'guild': guild, 'model': model, 'pass': r['pass'], 'score': r['score'],
           'failed': [i['item'] for i in r['items'] if not i['ok']], 'items': len(r['items']), 'secs': secs, 'tokens': ctok if ctok is not None else tokens(out),
           'exit': rc, 'dir': W}
    with open(os.path.join(B, 'results', run_id + '.jsonl'), 'a') as f: f.write(json.dumps(row) + '\n')
    print(f"{'PASS' if r['pass'] else 'FAIL'} {task:16} {r['score']:.2f} {secs:4}s {row['tokens']:>8} tok  {'; '.join(row['failed'])[:150]}", flush=True)
    return row

HASH = digest()
if '--freeze' in sys.argv:
    open(os.path.join(B, 'HASH'), 'w').write(HASH + '\n'); print('frozen', HASH); sys.exit(0)
if '--rescore' in sys.argv:   # re-check a saved run's output dirs after a recorded check fix (CHANGES.md); the model is not re-run
    src = arg('--rescore'); out = os.path.join(B, 'results', src + '-rescored-' + HASH[:12] + '.jsonl')
    for r in map(json.loads, open(os.path.join(B, 'results', src + '.jsonl'))):
        c = subprocess.run([sys.executable, os.path.join(B, 'checks', r['task'] + '.py'), r['dir']], capture_output=True, text=True, timeout=300)
        x = json.loads(c.stdout.strip().splitlines()[-1])
        r.update(run=src + '-rescored', hash=HASH[:12], **{'pass': x['pass'], 'score': x['score']}, failed=[i['item'] for i in x['items'] if not i['ok']])
        open(out, 'a').write(json.dumps(r) + '\n'); print(f"{'PASS' if r['pass'] else 'FAIL'} {r['task']:16} {r['score']:.2f} {'; '.join(r['failed'])}")
    sys.exit(0)
if HASH != open(os.path.join(B, 'HASH')).read().strip():
    sys.exit(f'bench changed since it was frozen: {HASH[:12]} != HASH. Re-freeze only with a recorded reason.')
BRIEF = open(arg('--brief')).read() + '\n\n' if arg('--brief') else ''
model = arg('--model', 'sonnet'); tasks = arg('--only', '').split(',') if arg('--only') else sorted(os.listdir(os.path.join(B, 'tasks')))
os.makedirs(os.path.join(B, 'results'), exist_ok=True)
run_id = time.strftime('%Y%m%dT%H%MZ', time.gmtime()) + '-' + model
if any(t not in os.listdir(os.path.join(B, 'tasks')) for t in tasks):
    sys.exit('unknown task: ' + ','.join(tasks))
with cf.ThreadPoolExecutor(int(arg('--jobs', 3))) as ex:
    rows = list(ex.map(lambda t: one(t, model, run_id), tasks))
print(f"\n{run_id}: {sum(r['pass'] for r in rows)}/{len(rows)} pass, mean score {sum(r['score'] for r in rows) / len(rows):.2f}, "
      f"{sum(r['tokens'] for r in rows):,} tokens, {sum(r['secs'] for r in rows)}s of model time (bench {HASH[:12]})")
print(json.dumps({'run': run_id, 'hash': HASH[:12], 'mean': sum(r['score'] for r in rows) / len(rows), 'passed': sum(r['pass'] for r in rows), 'tasks': len(rows)}))
