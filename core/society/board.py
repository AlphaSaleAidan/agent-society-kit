"""Job board (L18): every order one row with state, owner, last report, delivery ack and flags.
Reads orders.tsv / reports.tsv / outbox read-only; records each state change it sees as a ledger event so jobs are seen moving."""
import csv, json, os, sys
from pathlib import Path
from .pipeline import check
from .msglog import deliveries
from .timeparse import short

csv.field_size_limit(sys.maxsize)
OPEN = ['new', 'planned', 'building', 'waiting-owner', 'waiting-3p', 'waiting', 'parked', 'ready-for-check', 'verified', 'done']
# Old names still load: ledgers written before 0.6 used 'waiting-aidan' for 'waiting-owner'.
STATE_ALIASES = {'waiting-aidan': 'waiting-owner'}
OWNER_DEADLINE_S = 15 * 60       # L18: owner + next step within 15 min
STALE_S = 3 * 3600               # building with no report for 3 h
VERIFIED_SHOWN_S = 3 * 86400     # verified rows stay on the board 3 days

REPORT_COLS = ['time_utc', 'project', 'status', 'message', 'proof', 'tab', 'order']   # the file's header names only the first 6

def _tsv(path, cols=None):
    with open(path, newline='') as f:
        r = csv.DictReader(f, fieldnames=cols, delimiter='\t', quoting=csv.QUOTE_NONE)
        if cols:
            next(r, None)
        return list(r)

def build(orders_path, reports_path, outbox_dir, now, jobs_dir=None):
    jobs_dir = Path(jobs_dir or Path(orders_path).parent / 'jobs')
    last = {}
    for r in _tsv(reports_path, REPORT_COLS):
        if r.get('order'):
            last[r['order']] = r
    acks = {}
    for d in deliveries(outbox_dir, now):
        acks[d['tab']] = d          # latest delivery per tab
    rows = []
    for o in _tsv(orders_path):
        st = (o.get('status') or '').strip()
        st = STATE_ALIASES.get(st, st)
        if st not in OPEN:
            continue
        opened = short(o.get('opened'), now)
        rep = last.get(o['id'])
        rep_t = short(rep['time_utc'], now) if rep else None
        if st in ('done', 'verified') and (rep_t or opened or 0) < now - VERIFIED_SHOWN_S:
            continue
        tab = (o.get('tab') or '').strip()
        owned = tab and tab not in ('auto', 'lead', '?')
        d = acks.get(tab) if owned else None
        flags = []
        if not owned and opened and now - opened > OWNER_DEADLINE_S and st in ('new', 'planned'):
            flags.append('no owner after 15 min (L18)')
        if st == 'building' and now - (rep_t or opened or now) > STALE_S:
            flags.append('building, no report for 3 h+')
        if d and d['state'] == 'late':
            flags.append('last message to the tab not acked in 5 min (L19)')
        evidence = jobs_dir / o['id'] / 'pipeline.json'
        missing = check(evidence, allow_dry=False) if Path(o['id']).name == o['id'] and o['id'] not in ('', '..') else ['decompose']
        pipeline = 'green' if not missing else 'grey'
        if missing and st in ('done', 'verified'):
            pipeline = 'red'
            flags.append('pipeline missing or failed: ' + ', '.join(missing))
        rows.append({'id': o['id'], 'state': st, 'project': o.get('project', ''), 'owner': tab or '-', 'ask': o.get('ask', ''),
                     'opened': opened, 'report': rep and {'at': rep_t, 'status': rep['status'], 'msg': rep['message'][:400]},
                     'ack': d and {'id': d['id'], 'state': d['state'], 'sent': d['sent'], 'acked': d['acked'], 'resends': d['resends']},
                     'pipeline': pipeline, 'flags': flags})
    return rows

def sync(ledger, rows, state_path):
    """Append order.state events for every row whose state changed since the last sync; returns the events written."""
    try:
        with open(state_path) as f:
            seen = json.load(f)
    except (OSError, ValueError):
        seen = {}
    out = []
    for r in rows:
        if seen.get(r['id']) != r['state']:
            out.append(ledger.append('order.state', 'board', order=r['id'], data={'from': seen.get(r['id']), 'to': r['state'], 'owner': r['owner']}))
            seen[r['id']] = r['state']
    tmp = state_path + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(seen, f)
    os.replace(tmp, state_path)
    return out
