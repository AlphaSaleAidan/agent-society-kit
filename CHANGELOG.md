# Changelog

Version numbers here are this kit's (Agent Society). The older Pierce Skill Kit that `upgrade.sh` can bring up to date is a
separate project with its own numbers.

## v0.6.0 (unreleased — awaiting owner)
Day-to-day tools that the society uses in practice, in a new `society_tools.py` (stdlib only) and `bin/`:
- `society say` / `society inbox [--follow]`: a message channel to the leader that never types into anyone's window.
  Agents leave a line in `~/.agent-society/inbox.log`; the leader reads new lines (a cursor keeps its place).
- `society type <tmux-target> "<text>"` (`bin/safe-type`): types into another agent's pane only when that is safe: refuses
  while a yes/no, menu or login prompt is on screen, saves any half-typed text to `drafts.log` first, waits for a person
  who is typing, and checks the line really went in.
- `society decide add|list|serve`: a decision page. Each question shows the answer the team expects as the first (blue)
  button, the other options, "Note only" and a note box. Every click lands in the inbox, marked as matching the expected
  answer or not. Localhost only; a post from another site is refused.
- `society stuck [--tmux] [--say]`: stuck audit. Blocked orders waiting 20 min+, orders with no news for 3 h+, done but
  never graded, and (with `--tmux`) panes that have sat on a yes/no permission prompt for 10 min+.
- `society projects [--html FILE]`: a project board: one card per project in five columns (Needs you, Working, Checking,
  Done this week, Parked), each with a plain "Next" line. `society order --project NAME` sets the project; otherwise it is
  the folder the order was made in.
- `society heavy <cmd>` (`bin/heavy`): a queue for heavy jobs (3 slots, waits for CPU and RAM, nice 15), with `--remote`
  to run a job on another machine you own, `--gpu` for a GPU machine and `--gpu-line` for a one-line GPU status.
- `seats/subagent-brief.md`: a six-line brief for handing work to a subagent.
- `guilds/photo-clip-tour/`: a playbook for property pages that look like a real photo but stay clickable.
- `tests/test_tools.py` covers all of the above.

From the archived Pierce Skill Kit, as generic pieces (map and reasons: `docs/MIGRATING-FROM-PIERCE-KIT.md`):
- `bin/link-check` (a link answers before it goes in a message), `bin/secret-in` (put a key into a file without it showing
  in a transcript), `bin/post-once` (the same message is never sent twice). State in `$SOCIETY_HOME`.
- Optional hooks: `hooks/send-guard.sh`, `hooks/mail-no-links.sh`, `hooks/review-gate.sh` (setup in `docs/SAFETY.md`).
- `docs/RULES.md` (rules sheet), `docs/ROUTING.md` (which seat, guild, skill or model takes a job), `docs/SAFETY.md`,
  `docs/REPORT-PROTOCOL.md`, `deploy/cloud-init.example.yaml` (placeholders only). Tests: `tests/test_foldin.py`.
- `tests/clean-install.sh`: install as a new user on a fresh Debian and run every suite
  (`docker run --rm -v "$PWD:/kit:ro" debian:stable-slim sh /kit/tests/clean-install.sh`).

Changed: the order state `waiting-aidan` is now `waiting-owner`. Ledgers that still say `waiting-aidan` load as
`waiting-owner`; nothing needs editing.

Fixed: the README now says which version this is and keeps this kit's numbers apart from the older Pierce Skill Kit's.

## v0.5.0 (2026-12-13)
First release for owners: the ledger, eight laws enforced by the `society` command, fresh-session grading, Sloth checks,
the papercraft world and flow map, `society share` / `export`, themes, self-repair, RSI on a frozen bench, six starter
templates, and an in-place upgrade of an older Pierce Skill Kit with one undo line.
