"""Sloth monitor seat (v0.2): acts on the board's flags.
  building, no report 3 h+   -> nudge the owner tab (lead-say)
  not acked in 5 min (L19)   -> re-send the unread message
  no owner after 15 min (L18)-> propose an owner to the lead
Dry-run logs what it would do. Live is per action kind (LIVE set); v0.2 goes live for nudges only.
Each (order, action, mode) fires at most once per COOLDOWN_S, remembered in the ledger."""
import os, subprocess, time
from .timeparse import iso

TAB_SAY = os.path.expanduser('~/.local/bin/lead-say')   # the skill kit's way to type into a tab
COOLDOWN_S = 6 * 3600
FLAG_ACTION = {'building, no report for 3 h+': 'nudge', 'last message to the tab not acked in 5 min (L19)': 'resend',
               'no owner after 15 min (L18)': 'propose-owner'}

def owners_by_project(orders_rows):
    """Most frequent owner tab per project in the order history; 'lead' asks (chores, mail, calls) go to Ops, the Hands seat (core-design 20)."""
    from collections import Counter
    c = {}
    for o in orders_rows:
        t = (o.get('tab') or '').strip()
        if t and t not in ('auto', 'lead', '?'):
            c.setdefault(o.get('project'), Counter())[t] += 1
    m = {p: n.most_common(1)[0][0] for p, n in c.items()}
    m['lead'] = 'Ops'
    return m

def plan(row, owners=None):
    """(action, target, text, key) for each flag on one board row; key dedups (a re-send is per message, not per order)."""
    out = []
    for f in row['flags']:
        a = FLAG_ACTION.get(f)
        if a == 'nudge':
            out.append((a, row['owner'], f"Sloth check (Agent Society v0): #{row['id']} is building with no report for 3 h+. "
                        f"Report where it stands now: report <project> progress \"#{row['id']} ... NEXT: ...\" (or blocked / needs the owner).", row['id']))
        elif a == 'resend':
            ack = row['ack'] or {}
            sent = time.strftime('%m-%dT%H:%MZ', time.gmtime(ack['sent'])) if ack.get('sent') else '?'
            out.append((a, row['owner'], f"re-send message {ack.get('id')} to {row['owner']} (sent {sent}, still unread)", ack.get('id')))
        elif a == 'propose-owner':
            who = (owners or {}).get(row['project'], 'the lead decides')
            out.append((a, 'lead', f"#{row['id']} has no owner after 15 min: \"{row['ask'][:120]}\". Proposed owner: {who}.", row['id']))
    return out

def run(ledger, rows, live=(), log=None, now=None, say=None, owners=None):
    now = now or time.time()
    say = say or (lambda tab, text: subprocess.run([TAB_SAY, tab, text], capture_output=True, text=True, timeout=120))
    recent = {(e['data'].get('key', e['order']), e['data'].get('action'), e['data'].get('mode')) for e in ledger.events('sloth.action') if iso(e['at']) > now - COOLDOWN_S}
    done = []
    for r in rows:
        for action, target, text, key in plan(r, owners):
            mode = 'live' if action in live else 'dry-run'
            if (key, action, mode) in recent:   # going live is not blocked by the dry-run log
                continue
            recent.add((key, action, mode))
            data = {'action': action, 'target': target, 'text': text, 'mode': mode, 'key': key}
            if mode == 'live':
                p = say(target, text)
                data.update(exit=p.returncode, out=(p.stdout + p.stderr).strip()[-300:])
            e = ledger.append('sloth.action', 'sloth', order=r['id'], data=data)
            done.append(e)
            if log:
                with open(log, 'a') as f:
                    f.write(f"{e['at']} {mode:7} #{r['id']} {action:13} -> {target}: {text}" + (f" [exit {data['exit']}]" if 'exit' in data else '') + '\n')
    return done
