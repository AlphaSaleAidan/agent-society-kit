# core: The Agent Society v0 (#878)
Runs today, read-only over the live system: nothing here writes orders.tsv or reports.tsv, and nothing replaces the current harness yet.

| Piece | File | Law |
|---|---|---|
| Ledger: append-only JSONL per day, one flock, leader writes fenced by epoch | society/ledger.py | core-design 3 |
| Single leader: flock -n for the life of the process, epoch+1 on win | society/lock.py | L1, core-design 4 |
| Message log with acks: every message to a tab, sent / read / late (5 min) / resent | society/msglog.py | L17, L19 |
| Job board: every order one row, state, owner, last report, ack, flags; state changes written to the ledger | society/board.py | L18 |
| Grader seat: grades ready-for-check orders with society grade, writes grade.result (advisory) | society/grader.py | |
| Sloth seat: acts on board flags (nudge, re-send, propose owner); dry-run first | society/sloth.py | L18, L19 |
| Skill steward (the Specialist): skills-used check, adopt/retire, weekly report `python3 -m society skills <out.md>` | society/skills.py | core-design 8b |

Run the board: `cd core && python3 -m society.serve 8973` (rebuilds every 60 s). Grade one order: `python3 -m society grade <id>`.
Tests: `python3 tests/test_v0.py`.
