# Guaranteeing exactly one leader process (research for the council)

Accessed 2026-11-30 unless a date is given. Statements marked "Design" are my recommendation, not a source claim.

## 1. What the primary sources say

**Leases need fencing** — Kleppmann, "How to do distributed locking" (2016-02-08) https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html
- A lease holder can pause (garbage collection, page faults, CPU starvation, network delay) past its expiry, another client takes over, then the first resumes and writes stale data.
- You cannot fix this by checking the expiry just before writing, because a pause can fall between the check and the write.
- Fix: a fencing token, a number that rises on every acquire. Every write carries it and the storage rejects any token lower than one already seen.
- His verdict on Redlock: not safe enough when correctness depends on the lock; it lacks fencing and relies on timing assumptions. For best-effort locks use a single Redis; for correctness use a consensus system plus fencing.

**The counter-argument** — antirez, "Is Redlock safe?" reply (about 2016-02-09; page shows only "3947 days ago", date inferred from the text) http://antirez.com/news/101
- Disputes that tokens are needed ("if mutual exclusion is violated, you already lost"), prefers a random unique token with check-and-set, and concedes Kleppmann "has a point" about monotonic clocks.

**Redis's own docs** https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/
- Single instance: `SET key random NX PX ttl`, release only if the stored value is yours. Mutual exclusion holds only while the holder finishes within the validity time. The page itself now tells readers who care about correctness to implement fencing tokens and warns Redis TTLs use a non-monotonic clock. It links both the critique and the reply.

**Kubernetes leases** — https://kubernetes.io/docs/concepts/architecture/leases/ and client-go source https://raw.githubusercontent.com/kubernetes/client-go/master/tools/leaderelection/leaderelection.go
- A Lease object (holder identity, renew time, duration) is used so only one instance of a component such as kube-scheduler is active; others stand by. The source comment says it tolerates clock skew but not clock skew rate, and states: "This implementation does not guarantee that only one client is acting as a leader (a.k.a. fencing)."
- An alpha gate lets the controller manager release its lock on exit rather than wait for the TTL, shortening hand-over.

**etcd leases** — https://etcd.io/docs/v3.5/learning/api/
- A lease expires if no keep-alive arrives within the TTL; keys attached to it are deleted. etcd keeps a global 64-bit revision that rises on every change, usable as an ordering number.

**Consul sessions** — https://developer.hashicorp.com/consul/docs/automate/session
- TTL is a lower bound; renewing early is advised. On invalidation locks are released (default) or keys deleted. "Lock-delay" (default 15 s, range 0-60) blocks re-acquiring after invalidation so a possibly live old leader can notice and stop. Locks are advisory: nothing forces a client to take one before acting.

**flock on one machine** — flock(2) https://man7.org/linux/man-pages/man2/flock.2.html ; flock(1) https://man7.org/linux/man-pages/man1/flock.1.html
- Locks belong to an open file description. They are released on explicit unlock or when all duplicate descriptors close. Descriptors duplicated by fork share the one lock, so any child holding the fd keeps the lock alive. Locks survive execve.
- `LOCK_NB` / `flock -n` fails at once if held. `flock -o` closes the lock fd before running the command so children do not hold it. `-E` sets the exit code on conflict.
- NFS: flock was not supported over NFS before Linux 2.6.12 and is emulated by byte-range locks after. Keep the lock file on local disk.

**PID files and PID reuse** — systemd.service https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html ; pidfd_open(2) https://man7.org/linux/man-pages/man2/pidfd_open.2.html
- systemd: "PID files should be avoided in modern projects"; it never writes the file itself and warns that if the main PID cannot be determined, failure detection and restart do not work reliably. The page says nothing about enforcing a single instance of a unit.
- pidfd_open page: once a process is reaped its PID can be recycled, so a bare number may later point at a different process; a pidfd refers to the specific process. (The page implies this rather than describing a "race" outright.)

**tmux** — https://man7.org/linux/man-pages/man1/tmux.1.html
- `new-session -A -s NAME` behaves like attach-session if NAME exists; `has-session -t` exits 0 if it exists, 1 if not; `attach-session -d` detaches other clients; `switch-client -t` moves a client to another session.

## 2. What goes wrong, in plain terms

- A PID file says "someone was leader once". After a crash or reboot it points at nothing, or at an unrelated process that reused the number. Never trust it alone.
- A TTL lease alone fails both ways: too short and a slow-but-alive leader loses it; too long and a crashed leader blocks everyone. And a paused leader can still write after losing it (Kleppmann). So write-side checking is needed, not just acquire-side.
- flock on one box is released by the kernel when the holder's descriptors all close, which makes crash recovery automatic, but a forked helper that inherited the fd keeps the lock held after the leader dies (flock(2)). That is a stale-lock bug that looks like a live leader.
- A hung leader (alive, not working) still holds a flock forever. flock cannot tell "alive" from "working"; only a heartbeat can.

## 3. Recommended design for one Linux box (Design)

What to lock: one lock file on local disk, for example `/run/council/leader.lock`, plus a small state file `/run/council/leader.json` and an epoch number in the ledger.

1. **Boot of any leader**: open the lock file with close-on-exec, `flock -n` it exclusively (the equivalent of `flock -n -E 75 file command`, or `LOCK_EX|LOCK_NB` in code). Hold it for the life of the process, and never pass the fd to children (use close-on-exec, or `flock -o` for wrappers).
2. **If the lock is taken**: the new process does not start a leader. It reads `leader.json` (pid, start time, tmux/dtach session name), checks the session exists with `tmux has-session -t NAME`, and brings it to the front with `tmux switch-client -t NAME` (inside tmux) or `tmux attach-session -t NAME` (outside). `new-session -A -s council-leader` does the same in one command, and as the launcher it means a second launch cannot create a second session of that name. Then it exits with a clear message.
   - dtach: I found no primary dtach manual page to cite (404), so the dtach attach command should be confirmed on the box before relying on it.
3. **After winning the lock**: under the lock, read the last epoch from the ledger, write epoch+1 as a `leader.acquired` event, and write `leader.json` (pid, process start time from `/proc/PID/stat`, session name, epoch). The epoch is the fencing token.
4. **Every ledger append carries the epoch.** The ledger writer rejects any append from a leader-only event type with an epoch lower than the highest it has seen. This closes the paused-or-zombie leader hole that Kleppmann describes and that client-go says it does not close.
5. **Heartbeat**: the leader appends a `leader.heartbeat` event (or touches a file) every 30 s. This covers the hung-but-alive case flock cannot see. The Sheriff seat treats no heartbeat for, say, 3 intervals as an expired lease.
6. **Crashed leader**: the kernel drops the flock when the process dies, so the next boot just wins it. Recovery is instant with no TTL wait. Guard against the inherited-fd case: on boot, if `flock -n` fails but `leader.json`'s pid is dead (check pid plus start time, not pid alone), report it and have the Sheriff find which process holds the file open before anything is killed.
7. **Hung leader takeover**: the Sheriff (not the new leader) decides, after the heartbeat has been missing past the lease, and an explicit human or Sheriff action kills the old process by verified pid and start time. Consul's lock-delay idea fits here: wait a short grace period (about 15 s) after declaring the lease dead before the new epoch starts, so a stalled old leader can notice. Never use `pkill` by name (house rule).
8. **Skip**: systemd single-instance (the systemd page does not describe it), Redis or etcd or Consul (extra service, and our case is one machine), and PID files as the primary lock.

Residual risk, stated plainly: the flock and epoch check protect the ledger and anything routed through it. A stale leader can still act on the outside world (send, deploy) in the moment between losing the lease and noticing. Outbound actions should therefore also go through a ledger event carrying the epoch, which a gate checks first.

## Searched for / not found / contradicting evidence

- Contradiction: Kleppmann (fencing tokens are required for correctness) versus antirez (tokens not needed, mutual exclusion violated means "you already lost"; prefers random token plus check-and-set). The Redis docs page now sides partly with Kleppmann by advising fencing tokens. I did not find a neutral third source that settles it. The client-go source comment confirms by example that production leader election ships without fencing.
- Not found: dtach manual page at man7.org (404), so no dtach-specific citation. No official page found stating how to detect a stale flock held by an inherited fd beyond the flock(2) fork note, which is my inference for the "stale lock looks like live leader" case.
- Not found: any systemd page statement that it enforces one instance of a unit (page covers instanced units only).
- Not read: Kubernetes "Coordinated Leader Election" page (the leases page defers to it for renew and expiry details), Consul's Leader Election guide, etcd concurrency/Lock API reference (the API page did not cover it), the Kleppmann follow-ups in his book, and any source on clock behaviour of `/run` files after reboot.
- Chubby / ZooKeeper primary papers were not searched. The knowledge MCP was unreachable, so no internal memory was consulted.

## What this means for the council

- **Leader**: first act on boot is `flock -n` on a local lock file; failing that, it hands over to the running leader's session and exits. Second leader is refused structurally, not by convention.
- **Leader**: stamps every event with its epoch; a re-booted leader reads the ledger, bumps the epoch, and treats anything older as read-only history.
- **Ledger (writer)**: rejects leader-class events with an epoch below the highest seen. This is the fencing step and is the main protection against a paused or hung old leader.
- **Sheriff**: owns lease expiry. Reads heartbeats, declares the lease dead after about three missed beats, waits a short grace period, then authorises exactly one takeover and the kill of the old pid (verified by start time, never by name).
- **Monitor**: watches the `leader.heartbeat` stream and the lock-holder pid, and raises the inherited-fd case (lock held, leader pid dead) to the Sheriff.
- **Merger / Specialist seats**: never take the leader lock; they only accept instructions whose epoch is current, so a stale leader's orders are ignored.
- **Sloth monitor**: flags a leader that heartbeats but appends no work events, since heartbeat proves alive, not useful.
- **Researcher**: confirm the dtach attach/refuse command on the box and test the inherited-fd case once before shipping; both are unverified here.
- **MD writer / Grader**: unaffected by the lock, but every plan and verdict they write carries the epoch so a post-takeover leader knows which were issued under which leader.
- **All outbound actions** (sends, merges, deploys): go through a ledger gate that checks the current epoch first, closing the gap flock alone leaves.
