guild: web-app (hard)
Write `limiter.py` with class `TokenBucket(rate: float, capacity: int, clock=time.monotonic)` and method `take(key: str, n: int = 1) -> tuple[bool, float]`:
per-key token buckets that start full, refill continuously at `rate` tokens/second up to `capacity`; `take` returns `(True, 0.0)` and
removes n tokens if available, else `(False, wait)` where `wait` is the seconds until n tokens will be available (no tokens removed).
`n > capacity` raises ValueError. It must be thread-safe (no over-admission under 16 threads), keys idle for more than
`capacity / rate * 2` seconds are evicted when `take` is called (keep memory bounded: 100k one-off keys must not leave 100k buckets),
and the clock is injectable for tests. Standard library only.
