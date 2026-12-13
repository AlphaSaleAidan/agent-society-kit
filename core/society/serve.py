"""Run the board: take the leader lock, rebuild from the real files every 60 s, serve the page. python3 -m society.serve [port]"""
import http.server, json, os, sys, threading, time
from . import board, page, sloth
from .ledger import Ledger
from .lock import Leader

M = os.environ.get('SOCIETY_MONITOR', os.path.expanduser(os.environ.get('LK_HOME', '~/.pierce-skill-kit')))   # his skill kit's orders.tsv + reports.tsv
DATA = os.environ.get('SOCIETY_DATA', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data'))

def tick(ledger, leader, out):
    now = time.time()
    rows = board.build(f'{M}/orders.tsv', f'{M}/reports.tsv', f'{M}/outbox', now)
    moved = board.sync(ledger, rows, os.path.join(DATA, 'board-state.json'))
    live = {'nudge'} if os.path.exists(os.path.join(DATA, 'sloth-live-nudges')) else set()   # touch the file to go live for nudges only
    sloth.run(ledger, rows, owners=sloth.owners_by_project(board._tsv(f'{M}/orders.tsv')), live=live, log=os.environ.get('SLOTH_LOG', os.path.join(DATA, 'sloth.log')), now=now)
    grades = list(ledger.events('grade.result'))
    for name, body in (('index.html', page.render(rows, now, leader.holder(), grades)), ('board.json', json.dumps(rows))):
        with open(os.path.join(out, name + '.tmp'), 'w') as f:
            f.write(body)
        os.replace(os.path.join(out, name + '.tmp'), os.path.join(out, name))
    return rows, moved

def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8973
    ledger = Ledger(DATA)
    leader = Leader(ledger, os.path.join(DATA, 'leader.lock'))
    if leader.acquire() is None:
        sys.exit(f'another Agent Society leader holds the lock: {leader.holder()}')
    out = os.path.join(DATA, 'site')
    os.makedirs(out, exist_ok=True)
    def loop():
        while True:
            rows, moved = tick(ledger, leader, out)
            print(time.strftime('%H:%M:%S'), f'{len(rows)} jobs, {len(moved)} state changes', flush=True)
            time.sleep(60)
    threading.Thread(target=loop, daemon=True).start()
    time.sleep(2)
    handler = lambda *a: http.server.SimpleHTTPRequestHandler(*a, directory=out)
    http.server.ThreadingHTTPServer(('127.0.0.1', port), handler).serve_forever()

if __name__ == '__main__':
    main()
