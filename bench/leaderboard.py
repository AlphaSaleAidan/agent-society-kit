"""Leaderboard per guild x model from results/*.jsonl (core-design 10b). python3 leaderboard.py [out.md]
Pass rate and mean score per guild x model, plus a Bradley-Terry rating fitted on head-to-heads (same task, same bench hash, higher check
score wins, equal = tie) with a bootstrap spread over tasks; ranked by rating - 2 x spread so a new model can't jump the table on luck.
Only the latest run per model counts (every run stays on file, L14)."""
import glob, json, math, os, random, sys
from collections import defaultdict
random.seed(1010)
B = os.path.dirname(os.path.abspath(__file__))
rows = [json.loads(l) for p in sorted(glob.glob(f'{B}/results/*.jsonl')) for l in open(p) if l.strip()]
HASH = open(f'{B}/HASH').read().strip()[:12]
rows = [r for r in rows if r['hash'] == HASH]
last = {}
for r in rows: last[r['model']] = max(last.get(r['model'], ''), r['run'])
rows = [r for r in rows if r['run'] == last[r['model']]]

def bt(games, models, iters=200):
    """games: [(a, b, result_a)] with result 1 / 0.5 / 0. MM fit (Hunter 2004); returns log-strength, mean 0."""
    s = {m: 1.0 for m in models}
    for _ in range(iters):
        for m in models:
            w = sum(r if a == m else 1 - r for a, b, r in games if m in (a, b))
            d = sum(1 / (s[a] + s[b]) for a, b, _ in games if m in (a, b))
            if d: s[m] = max(w, 0.01) / d
        g = math.exp(sum(math.log(v) for v in s.values()) / len(s)); s = {m: v / g for m, v in s.items()}
    return {m: math.log(v) for m, v in s.items()}

def games_of(rs):
    by = defaultdict(dict)
    for r in rs: by[r['task']][r['model']] = r['score']
    out = []
    for t, sc in by.items():
        ms = sorted(sc)
        for i, a in enumerate(ms):
            for b in ms[i + 1:]: out.append((a, b, 1 if sc[a] > sc[b] else 0 if sc[a] < sc[b] else 0.5, t))
    return out

models = sorted({r['model'] for r in rows})
lines = [f"# Society bench leaderboard (bench {HASH}, latest run per model)\n", "| guild | model | tasks | pass | mean score | tokens | rating (BT) | rank score (rating - 2 x spread) | BT rank |", "|---|---|---|---|---|---|---|---|---|"]
if any(r.get('adjudication') for r in rows):
    lines.insert(1, "Mobile-form rows use the original browser result plus the audited form-visibility correction; Chromium could not launch in the audit worker.\n")
G = games_of(rows)
if len(models) > 1:
    tasks = sorted({g[3] for g in G}); rate = bt([g[:3] for g in G], models); boots = defaultdict(list)
    for _ in range(50):
        pick = [random.choice(tasks) for _ in tasks]; rb = bt([g[:3] for t in pick for g in G if g[3] == t], models, 60)
        for m in models: boots[m].append(rb[m])
    spread = {m: (sum((x - sum(v) / len(v)) ** 2 for x in v) / len(v)) ** .5 for m, v in boots.items()}
else:
    rate, spread = {}, {}
ranks = {m: 1 + sum(rate.get(n, 0) - 2 * spread.get(n, 0) > rate.get(m, 0) - 2 * spread.get(m, 0) + 1e-9 for n in models) for m in models}
for guild in sorted({r['guild'] for r in rows}) + ['ALL']:
    for m in models:
        rs = [r for r in rows if r['model'] == m and (guild == 'ALL' or r['guild'] == guild)]
        if not rs: continue
        rt = f"{rate[m]:+.2f} ± {spread[m]:.2f}" if guild == 'ALL' and m in rate else 'n/a (one model)' if not rate else '(overall only)'
        rk = f"{rate[m] - 2 * spread[m]:+.2f}" if guild == 'ALL' and m in rate else '-'
        lines.append(f"| {guild} | {m} | {len(rs)} | {sum(r['pass'] for r in rs)}/{len(rs)} | {sum(r['score'] for r in rs) / len(rs):.2f} | {sum(r['tokens'] for r in rs):,} | {rt} | {rk} | {ranks[m] if guild == 'ALL' and rate else '-'} |")
out = '\n'.join(lines) + '\n'
print(out)
if len(sys.argv) > 1: open(sys.argv[1], 'w').write(out)
