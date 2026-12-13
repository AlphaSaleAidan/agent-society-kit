---
name: agent-society-setup
description: Set up, upgrade, check or repair the Agent Society kit on this machine, give the owner a link to view their society, or swap its graphics. Use when the owner says "set this up", "install the society", "upgrade my old kit", "give me my link", "change the theme" or "fix the society".
---

# Agent Society setup

Every command here is idempotent, backs up before it changes anything, and ends with a clear success or fail line. One step
needs the owner: the share link in step 7 (ask once). Run the steps in order. A step is done only when its check passes; on a failed check, stop and tell
the owner the exact error and the one command that would fix it.

1. **Find the kit.** The folder holding `install.sh`, `society.py` and `AGENTS.md`. `cd` there.
2. **Prerequisites.** `python3 --version` (3.9+), `claude --version`, `node --version` (18+), `git --version`.
   Check: all four print a version. Missing one: tell the owner which, and how to install it; continue only without node
   (the view and templates then wait).
3. **Preview the upgrade of the older kit.** `bash upgrade.sh --dry-run`.
   Check: it prints either "no older kit found" or the list of what it would back up and replace.
4. **Install** (this also runs the upgrade for real, with a backup). `bash install.sh`.
   Check: the last line says `Agent Society installed`, and `~/.local/bin/society board` runs. Keep the upgrade's undo line
   (`bash ~/.agent-society/backups/<stamp>/undo.sh`) for the owner.
5. **Tests.** `python3 tests/test_society.py` and `python3 tests/test_repair_rsi.py`.
   Check: `all society tests passed` and `all repair / RSI / theme tests passed`.
6. **Repair.** `society repair --dry-run`, then `society repair`, then `society repair --schedule` (every 6 h; undo:
   `society repair --unschedule`). Check: `repair done` and `kit tests: pass`.
7. **The owner's link.**
   - On this machine: start the view in the background so it outlives this session:
     `setsid nohup society view 8970 > ~/.agent-society/view.log 2>&1 < /dev/null &`, then `curl -s -o /dev/null -w '%{http_code}' http://localhost:8970/` prints `200`.
   - A private link: this puts the view on the internet (read-only, unguessable address, ends when the share process stops),
     so ask the owner once: "Want a temporary link you can open from your phone?". On yes, if `cloudflared` is installed, `setsid nohup society share 8970 > ~/.agent-society/share.log 2>&1 < /dev/null &`, wait 10 s, then read the `https://...trycloudflare.com` line from the log and `curl` it for `200`. Tell the owner it ends with `society share --stop`
     (`society view --stop` stops the local view). If the view's port is taken, `society view` says so: pick another port.
   - A lasting link on the owner's own free Vercel: `society export ~/society-site && cd ~/society-site && npx vercel deploy --yes`
     (the owner signs in to Vercel once; never use anyone else's account). Re-run export + deploy to refresh the data.
   Check: the link answers `200`. Give the owner the link.
8. **Report to the owner** in five lines: installed (yes/no), the older kit (upgraded from -> to, undo command), tests,
   repair (problems found/fixed, schedule on), the link.

Graphics: `society theme <folder>` applies a theme (a folder with `theme.json`; see `world/themes/night/` for a small example
that swaps a few elements), `society theme default` goes back. Restart `society view` after a swap.

Self-improvement: `society rsi --dry-run` shows the Analyst's proposal; `society rsi` runs Analyst -> Engineer -> Examiner on the
frozen bench and ships only if the bench score goes up by at least 0.05 (several minutes of Claude use: ask the owner before the first run).
