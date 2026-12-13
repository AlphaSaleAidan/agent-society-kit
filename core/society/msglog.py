"""Message log with delivery acks (L17, L19), read-only over today's tab outbox files (msg / sent / ack / resend / replay events)."""
import glob, json, os
from .timeparse import iso

ACK_DEADLINE_S = 300   # L19: no ack in 5 min = late

def deliveries(outbox_dir, now):
    """One row per message to a tab: id, tab, text, sent, acked, state (acked | late | pending | unsent), resends."""
    rows = {}
    for p in glob.glob(os.path.join(outbox_dir, '*.jsonl')):
        with open(p) as f:
            for line in f:
                try:
                    e = json.loads(line)
                except ValueError:
                    continue
                r = rows.setdefault(e.get('id'), {'id': e.get('id'), 'tab': None, 'text': '', 'sent': None, 'acked': None, 'resends': 0})
                t = iso(e.get('t'))
                if e.get('type') == 'msg':
                    r.update(tab=e.get('tab'), text=e.get('text', ''), queued=t)
                elif e.get('type') == 'sent':
                    r['sent'] = r['sent'] or t
                elif e.get('type') == 'ack':
                    r['acked'] = r['acked'] or t
                elif e.get('type') in ('resend', 'replay'):
                    r['resends'] += 1
    out = []
    for r in rows.values():
        if not r['tab']:
            continue
        if r['acked']:
            r['state'] = 'acked'
        elif not r['sent']:
            r['state'] = 'unsent'
        else:
            r['state'] = 'late' if now - r['sent'] > ACK_DEADLINE_S else 'pending'
        out.append(r)
    return sorted(out, key=lambda r: r.get('queued') or r['sent'] or 0)

def save_message(path, channel, text, at):
    """L17: append one incoming message verbatim with time + channel."""
    with open(path, 'a') as f:
        f.write(json.dumps({'at': at, 'channel': channel, 'text': text}) + '\n')
