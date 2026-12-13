"""Single leader (L1): flock -n held for the life of the process, epoch+1 written to the ledger as the fencing token (core-design 4)."""
import fcntl, json, os

class Leader:
    def __init__(self, ledger, lock_path, session='society-leader'):
        self.ledger, self.lock_path, self.session = ledger, lock_path, session
        self.fd = None
        self.epoch = None

    def acquire(self):
        """Returns the new epoch, or None when another process holds the lock (holder() says who)."""
        fd = os.open(self.lock_path, os.O_RDWR | os.O_CREAT | os.O_CLOEXEC, 0o644)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            os.close(fd)
            return None
        self.fd = fd
        self.epoch = self.ledger.max_epoch() + 1
        self.ledger.append('leader.acquired', 'leader', data={'pid': os.getpid(), 'session': self.session}, epoch=self.epoch)
        with open(self.lock_path + '.json', 'w') as f:
            json.dump({'pid': os.getpid(), 'session': self.session, 'epoch': self.epoch}, f)
        return self.epoch

    def holder(self):
        try:
            with open(self.lock_path + '.json') as f:
                return json.load(f)
        except (OSError, ValueError):
            return None

    def write(self, type, **kw):
        return self.ledger.append(type, 'leader', epoch=self.epoch, **kw)

    def release(self):
        if self.fd is not None:
            os.close(self.fd)   # the kernel drops the flock with the fd
            self.fd = None
