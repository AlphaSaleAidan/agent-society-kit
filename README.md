<p align="center"><img src="docs/img/banner.jpg" alt="The Agent Society: a papercraft world where Claude Code agents plan, build, grade and police each other" width="100%"></p>

# The Agent Society

**Claude Code agents that check each other's work, so "done" means someone else tested it.**

It is for people who already use Claude Code and want its work to be checked before they trust it.

One agent working alone tends to grade its own homework. The Agent Society splits the job. You ask for something and it is
filed as an **order** (a task with a record, kept in a shared list you can read). One agent writes the plan with the check (called an "acceptance test") written first, another builds it, and a third that did not build it gives it a score out of 10. A watchdog called the **Sheriff**
catches lazy or faked work. You can watch all of it in a small papercraft world in your browser.

Version 0.6.0. What changed: [CHANGELOG.md](CHANGELOG.md).

<table>
<tr>
<td width="50%"><img src="docs/img/world.jpg" alt="The world view: every seat is a building, orders show their status"><br><sub><b>The world</b> (<code>society view</code>): each role is a building; the orders panel shows status and grade.</sub></td>
<td width="50%"><img src="docs/img/flow.jpg" alt="The flow map: how an order moves from the owner's ask to a verified result"><br><sub><b>The flow map</b>: from your ask to a verified result (build, then a fresh grader; 8 out of 10 or more passes).</sub></td>
</tr>
</table>

## Install (3 steps)
You need:
- Mac or Linux, Python 3.9+, git, and Node 18+ (a JavaScript runtime, for the world view and templates).
- Claude Code, signed in. Run `claude` once and log in. Without that, `society lead`, `society grade` and `society rsi` stop with a "not signed in" line.

1. Get the kit:
   ```sh
   git clone https://github.com/AlphaSaleAidan/agent-society-kit.git
   cd agent-society-kit
   ```
2. Install it:
   ```sh
   bash install.sh
   ```
3. Check it:
   ```sh
   society board
   ```
   If it says `command not found`, run `export PATH="$HOME/.local/bin:$PATH"` and try again.

You are done when the install ended with `Agent Society installed` and `society board` prints `No orders yet.` What the install changes on your machine: [Install notes](#install-notes-path-and-what-changes).

## Your first order
```sh
mkdir -p ~/society-test && cd ~/society-test
society lead
```
`society lead` starts a Claude Code session that acts as the leader. Tell it:

> Use the agent society. Build me a one-page site for a bakery called Crumb from the bakery-landing template.

What happens: the leader files an **order**, a writer agent adds a plan with an acceptance test, the work is built, a fresh
Claude session grades it (8 out of 10 passes), and `society check` looks for faked work.
Each step uses your Claude Code usage, so a first order is not instant. Done when `society board` shows the order as `verified` in its status column.

## What the board looks like
`society board` prints one entry per order: its number, its status, its age, the ask, the last report, and the grades. This example uses made-up orders:
```text
#1    verified        0m  One-page site for Crumb bakery
      last: Built the page; test passes
      grades: 9
#2    building        0m  Add a menu page to the Crumb site
      last: Menu layout started
#3    open            0m  Fix the contact form
```
Status words: `open` (asked, no plan yet), `planned` (plan written), `building` (work under way), `done` (builder says finished, not yet graded), `verified` (graded 8 or more by someone else), `grade-failed` (graded below 8).

If it did not work:
- `society: command not found`: open a new terminal, or add `~/.local/bin` to your `PATH`.
- The order stays at a low grade: run `society board` to read the grader's notes, then ask the leader to fix them.
- Stuck and unsure why: `society stuck` lists work that is waiting or blocked.
- No Claude available: walk the steps by hand with `society order "<ask>"`, write a `plan.md` with an "Acceptance test"
  section, `society plan <id> plan.md`, then `society report <id> done "<line>" <proof file>`. Only the grade needs Claude.

## Install notes: PATH and what changes
If you see `society: command not found`, the install put `~/.local/bin` on your PATH for new terminals only. Run this once in
the current terminal (`PATH` is the list of folders your terminal searches for commands) (or open a new one):
```sh
export PATH="$HOME/.local/bin:$PATH"
```

The install adds a `society` command in `~/.local/bin`, a few helper agents in `~/.claude/agents/` and a skill (a folder of instructions Claude reads) in
`~/.claude/skills/`. Your data goes in `~/.agent-society/`. To remove everything, see [Uninstall](#uninstall).
Prefer to let Claude do it? Open the folder in Claude Code and say **"set this up"**; it follows [AGENTS.md](AGENTS.md).

## Reference
Everything below is optional. You do not need it to install or run your first order.

### Words used here
- **Order**: one ask, tracked in the ledger (the shared list of orders) from request to verified result.
- **Ledger**: the shared list of orders, kept on your machine as a plain log file; you never edit it by hand.
- **Laws**: eight rules in [LAWS.md](LAWS.md). The `society` command enforces them, so no agent has to be trusted to follow them.
- **Role**: a job an agent plays: leader, plan writer, builder, grader, Sheriff and a few more. See [the roles table](#the-roles).
- **Grade**: a score out of 10 from a session that did not build the work. 8 or more passes.

### The roles
| Role | Who plays it |
|---|---|
| Leader | the Claude session you start with `society lead` (one at a time) |
| Plan writer | helper agent `society-md-writer` (writes the plan and its acceptance test) |
| Builder | the leader or any helper agent, given [seats/builder-brief.md](seats/builder-brief.md) |
| Grader | `society grade`: a fresh session with [seats/grader-prompt.md](seats/grader-prompt.md) |
| Progress monitor | `society check` (flags work that has stalled or been faked) |
| Sheriff | helper agent `society-sheriff` |
| Analyst, Engineer, Examiner | `society rsi` |
| Repair | `society repair` |

### Watch and share your society
| You want | Run |
|---|---|
| The world on this machine | `society view`, then open http://localhost:8970 (the **Flow map** button opens the map) |
| A temporary public link (anyone with it can open it) | `society share` (needs `cloudflared`, a free tool that makes a temporary public web address for your computer, no account; one link at a time; `society share --stop` ends it) |
| A lasting link on your own Vercel | the three steps below |

1. Make a free account at vercel.com (yours; no one else's account or keys are involved).
2. `society export ~/society-site` (writes the world, flow map, your theme and a snapshot of your order list).
3. `cd ~/society-site && npx vercel deploy --yes` (signs you in the first time, then prints your link).

To refresh it later, repeat steps 2 and 3 into an empty folder.

### Six starter templates
Ready-made websites and 3D scenes the society builds from (all businesses are made up). Details: [templates/](templates/).

<table>
<tr>
<td width="33%"><a href="templates/bakery-landing"><img src="templates/bakery-landing/shots/1440-fold.jpg" alt="Crumb bakery landing page"></a><br><sub><b>bakery-landing</b> &middot; local business, static</sub></td>
<td width="33%"><a href="templates/restaurant-onepage"><img src="templates/restaurant-onepage/shots/1440-fold.jpg" alt="Pepperwood Pizza one-page site"></a><br><sub><b>restaurant-onepage</b> &middot; restaurant, static</sub></td>
<td width="33%"><a href="templates/portfolio-coverflow-3d"><img src="templates/portfolio-coverflow-3d/shots/1440-fold.jpg" alt="North Room studio portfolio with a 3D coverflow"></a><br><sub><b>portfolio-coverflow-3d</b> &middot; a React web app, 3D</sub></td>
</tr>
<tr>
<td><a href="templates/construction-3d-route"><img src="templates/construction-3d-route/shots/1440.jpg" alt="Tilt-shift miniature of a riverside water-main job"></a><br><sub><b>construction-3d-route</b> &middot; live miniature world, a web app, 3D</sub></td>
<td><a href="templates/threejs-dashboard-bg"><img src="templates/threejs-dashboard-bg/shots/1440-fold.jpg" alt="Pulseboard service status dashboard"></a><br><sub><b>threejs-dashboard-bg</b> &middot; status dashboard, 3D background</sub></td>
<td><a href="templates/papercraft-diorama"><img src="templates/papercraft-diorama/shots/1440.jpg" alt="Paper Valley papercraft diorama"></a><br><sub><b>papercraft-diorama</b> &middot; walkable paper-style 3D world</sub></td>
</tr>
</table>

### Change the look
Everything you see comes from one theme folder: colours, the logo, each role, each building.
`society theme world/themes/night` applies the example night theme (works from any folder); `society theme default` goes back (restart `society view`).
A theme lists only what it changes ([world/themes/night/theme.json](world/themes/night/theme.json)): a colour, a picture for
one building, or a replacement model file. Your data is untouched.

### Repair and improve itself
- `society repair` finds broken or outdated parts and fixes them through one gate (back up, change, check, roll back if the
  check fails). It covers kit files that went missing or were changed, the installed command and agents, and outdated template
  packages (updated only if the project still installs and builds). `society repair --dry-run` only reports; `--timeout S` stops it after S seconds. It prints what it is waiting for and can take several minutes (it runs `npm install` in the templates). `society repair --schedule` runs it every 6 hours.
- `society rsi` (short for "recursive self-improvement") lets the society improve itself. An Analyst reads failed grades and proposes one
  change, an Engineer writes it, and an Examiner (runs the tests) runs the fixed [bench](bench/) (a set of test tasks that never changes) on the old and
  new versions. It ships only if the score rises by at least 0.05, and it can never touch the laws, the grader or the bench
  (law 8: nothing may change the rules or the way work is judged). The starting builder brief scores about 0.3 there, so early runs have room to improve it. Add your own tasks to
  `bench/tasks`, then run `python3 bench/run.py --freeze` and `society snapshot`.
- `society changes` lists every change; `society undo <id>` puts one back.

### Day-to-day commands (new in 0.6)
| You want | Run |
|---|---|
| Tell the leader something without typing into its window | `society say "<one line>"`; the leader reads `society inbox` (or `society inbox --follow`) |
| Type into another agent's terminal pane safely | `society type <session:window> "<text>"` (needs tmux, a free tool that splits one terminal window into several panes; refuses on a prompt, saves half-typed text to a drafts file, waits for a person typing) |
| Ask the owner yes/no questions with the expected answer one click away | `society decide add "<question>" --expect "<answer>" --opt "<other>"`, then `society decide serve` (http://localhost:8971) |
| Find work that is stuck or waiting | `society stuck` (`--tmux` catches panes sitting on a permission prompt, `--say` posts them to the inbox) |
| One card per project, in columns | `society projects` or `society projects --html board.html` (`society order --project NAME` sets the project) |
| Run a build, test suite or render without starving the machine | `society heavy <command>` (waits until the computer's processor has room and says why; `society heavy --now <command>` runs it at once); `--remote` / `--gpu` run it on a machine you own (`HEAVY_REMOTE`, `HEAVY_GPU`), `--gpu-line` shows its GPU load |

Handing work to a helper agent: fill in [seats/subagent-brief.md](seats/subagent-brief.md). Property pages that must look like a
photo but stay clickable: [guilds/photo-clip-tour/](guilds/photo-clip-tour/PLAYBOOK.md).

### Folder map
[templates/](templates/) six starter sites and 3D scenes - [guilds/](guilds/) a how-to guide per kind of job (17) -
[flow/](flow/) the flow map - [research/](research/) how the society was designed - [core/](core/) the first version of the
board, which reads a skill kit's orders and reports - [MANIFEST.md](MANIFEST.md) every folder and where it came from.
Rules, routing and safety hooks: [docs/RULES.md](docs/RULES.md), [docs/ROUTING.md](docs/ROUTING.md), [docs/SAFETY.md](docs/SAFETY.md).
Why 0.6 exists: [docs/CATCH-UP.md](docs/CATCH-UP.md).

### Where things live
Your ledger, grades, theme, backups, changes, inbox, drafts and decisions are in `~/.agent-society/`
(or the folder in `SOCIETY_HOME`).

### Help
There is no `--help` on most commands: the tables on this page are the full list. `society` with no arguments prints the command list.

### Tests
`python3 tests/test_society.py`, `python3 tests/test_repair_rsi.py`, `python3 tests/test_tools.py`, `python3 tests/test_foldin.py`,
`python3 core/tests/test_v0.py`, `bash tests/test_upgrade.sh`. All of them on a clean machine, after a fresh install:
`docker run --rm -v "$PWD:/kit:ro" debian:stable-slim sh /kit/tests/clean-install.sh`.

### Uninstall
```sh
society repair --unschedule
rm ~/.local/bin/society ~/.claude/agents/society-*.md
rm -r ~/.claude/skills/agent-society*
```
Add `rm -r ~/.agent-society` to delete your ledger too.

### If you used the older kit
If an earlier skill kit (an older, separate kit) is on the machine, `bash install.sh` finds it first, backs it
up, brings it to its newest release and keeps your own files (orders, reports, briefs, your skills, your settings). It
prints one undo line, for example `bash ~/.agent-society/backups/<timestamp>/undo.sh`. To only look first:
`bash upgrade.sh --dry-run`. The migration guide is [docs/MIGRATING-FROM-OLD-KIT.md](docs/MIGRATING-FROM-OLD-KIT.md).

### Licence
MIT ([LICENSE](LICENSE)). Each template lists its own licence and credits in [templates/README.md](templates/README.md).
