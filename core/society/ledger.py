"""Append-only JSONL ledger, one file per day; every write under one flock; leader writes fenced by epoch (core-design 3-4)."""
import fcntl, json, os, time, uuid
from contextlib import contextmanager

class StaleEpoch(Exception):
    pass

class Ledger:
    def __init__(self, root):
        self.root = root
        os.makedirs(root, exist_ok=True)

    @contextmanager
    def _locked(self):
        with open(os.path.join(self.root, 'ledger.lock'), 'a') as f:
            fcntl.flock(f, fcntl.LOCK_EX)
            yield

    def _files(self):
        return sorted(os.path.join(self.root, n) for n in os.listdir(self.root) if n.startswith('ledger-') and n.endswith('.jsonl'))

    def events(self, type=None):
        for p in self._files():
            with open(p) as f:
                for line in f:
                    if line.strip():
                        e = json.loads(line)
                        if type is None or e['type'] == type:
                            yield e

    def max_epoch(self):
        return max((e.get('epoch') or 0 for e in self.events()), default=0)

    def append(self, type, seat, order=None, data=None, epoch=None, cause=None, proof=None):
        """Leader-only writes pass epoch; one lower than the highest seen is refused (fencing token)."""
        with self._locked():
            if epoch is not None and epoch < self.max_epoch():
                raise StaleEpoch(f'epoch {epoch} < {self.max_epoch()}')
            now = time.time()
            e = {'id': uuid.uuid4().hex[:12], 'at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(now)), 'epoch': epoch,
                 'seat': seat, 'type': type, 'order': None if order is None else str(order), 'data': data or {},
                 'cause': cause, 'proof': proof or []}
            with open(os.path.join(self.root, time.strftime('ledger-%Y%m%d.jsonl', time.gmtime(now))), 'a') as f:
                f.write(json.dumps(e) + '\n')
            return e
