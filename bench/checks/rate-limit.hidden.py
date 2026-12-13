import threading, pytest
from limiter import TokenBucket
class C:
    def __init__(s): s.t = 1000.0
    def __call__(s): return s.t
def test_burst_then_deny():
    c = C(); b = TokenBucket(2, 5, clock=c)
    assert all(b.take('a')[0] for _ in range(5)); ok, w = b.take('a'); assert not ok and abs(w - 0.5) < 1e-6
def test_refill():
    c = C(); b = TokenBucket(2, 5, clock=c); [b.take('a') for _ in range(5)]; c.t += 1.0
    assert b.take('a', 2) == (True, 0.0) and not b.take('a')[0]
def test_cap(): 
    c = C(); b = TokenBucket(2, 5, clock=c); c.t += 100; assert b.take('a', 5)[0] and not b.take('a')[0]
def test_keys_independent():
    c = C(); b = TokenBucket(1, 1, clock=c); assert b.take('a')[0] and b.take('b')[0] and not b.take('a')[0]
def test_wait_n():
    c = C(); b = TokenBucket(4, 10, clock=c); b.take('a', 10); ok, w = b.take('a', 6); assert not ok and abs(w - 1.5) < 1e-6
def test_deny_takes_nothing():
    c = C(); b = TokenBucket(1, 3, clock=c); b.take('a', 2); assert not b.take('a', 3)[0]; assert b.take('a', 1)[0]
def test_too_big():
    with pytest.raises(ValueError): TokenBucket(1, 3).take('a', 4)
def test_threads():
    c = C(); b = TokenBucket(0.000001, 100, clock=c); got = []
    def w():
        for _ in range(50): got.append(b.take('k')[0])
    ts = [threading.Thread(target=w) for _ in range(16)]; [t.start() for t in ts]; [t.join() for t in ts]
    assert sum(got) == 100
def test_evict():
    c = C(); b = TokenBucket(10, 10, clock=c)
    for i in range(100000): b.take(f'k{i}'); c.t += 0.001
    sizes = [len(v) for v in vars(b).values() if isinstance(v, dict)]
    assert sizes and max(sizes) < 5000
