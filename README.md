<p align="center"><img src="docs/img/banner.jpg" alt="The Agent Society: a papercraft world where Claude Code agents plan, build, grade and police each other" width="100%"></p>

# The Agent Society

A small society of Claude Code agents that plan, build, grade and police each other, and keep themselves working.
Every ask becomes an **order** in a shared ledger; a separate agent writes the plan with its test first; the work gets built;
a fresh agent that didn't build it grades it; a Sheriff catches lazy or faked work. Eight **laws** ([LAWS.md](LAWS.md)) are
enforced by the `society` command itself. You watch it all in a papercraft **world** with a **flow map**, on your own link.

**Version:** 0.6.0 (on this branch; it becomes the latest release once tagged). What changed: [CHANGELOG.md](CHANGELOG.md); why: [docs/CATCH-UP.md](docs/CATCH-UP.md).
Coming from the Pierce Skill Kit (archived)? Read [docs/MIGRATING-FROM-PIERCE-KIT.md](docs/MIGRATING-FROM-PIERCE-KIT.md).

## Quick start
```sh
git clone https://github.com/AlphaSaleAidan/agent-society-kit.git
cd agent-society-kit
bash install.sh
```
Or skip the commands: open the folder in Claude Code and say **"set this up"**. It follows [AGENTS.md](AGENTS.md) and does every
step below, with checks. (Got the zip instead? Unzip it, `cd agent-society`, same steps.)

<table>
<tr>
<td width="50%"><img src="docs/img/world.jpg" alt="The world view: every seat is a building, orders show their status"><br><sub><b>The world</b> (<code>society view</code>): each seat is a building; the orders panel shows status and grade.</sub></td>
<td width="50%"><img src="docs/img/flow.jpg" alt="The flow map: how an order moves from the owner's ask to a verified result"><br><sub><b>The flow map</b>: every step from your ask to a verified result (here: build, then a fresh grader, then 8 or more passes).</sub></td>
</tr>
</table>

## Six starter templates
Ready-made sites and three.js scenes the society builds from (all businesses are made up). Details: [templates/](templates/).

<table>
<tr>
<td width="33%"><a href="templates/bakery-landing"><img src="templates/bakery-landing/shots/1440-fold.jpg" alt="Crumb bakery landing page"></a><br><sub><b>bakery-landing</b> &middot; local business, static</sub></td>
<td width="33%"><a href="templates/restaurant-onepage"><img src="templates/restaurant-onepage/shots/1440-fold.jpg" alt="Pepperwood Pizza one-page site"></a><br><sub><b>restaurant-onepage</b> &middot; restaurant, static</sub></td>
<td width="33%"><a href="templates/portfolio-coverflow-3d"><img src="templates/portfolio-coverflow-3d/shots/1440-fold.jpg" alt="North Room studio portfolio with a 3D coverflow"></a><br><sub><b>portfolio-coverflow-3d</b> &middot; Next.js + R3F</sub></td>
</tr>
<tr>
<td><a href="templates/construction-3d-route"><img src="templates/construction-3d-route/shots/1440.jpg" alt="Tilt-shift miniature of a riverside water-main job"></a><br><sub><b>construction-3d-route</b> &middot; live miniature world, Vite + R3F</sub></td>
<td><a href="templates/threejs-dashboard-bg"><img src="templates/threejs-dashboard-bg/shots/1440-fold.jpg" alt="Pulseboard service status dashboard"></a><br><sub><b>threejs-dashboard-bg</b> &middot; status dashboard, three.js</sub></td>
<td><a href="templates/papercraft-diorama"><img src="templates/papercraft-diorama/shots/1440.jpg" alt="Paper Valley papercraft diorama"></a><br><sub><b>papercraft-diorama</b> &middot; walkable papercraft, three.js</sub></td>
</tr>
</table>

## What you need
Mac or Linux, Python 3.9+, Claude Code signed in, Node 18+ (for the world view and templates), git.

## Install, in detail
`bash install.sh` first looks for an older Pierce Skill Kit on this machine (a separate, earlier kit with its own version
numbers). If it finds one it backs it up, brings it to that kit's newest release,
keeps your own files (orders, reports, briefs, your own skills, your settings) and prints one undo line, e.g.
`bash ~/.agent-society/backups/20261213T040000Z/undo.sh`. To only look first: `bash upgrade.sh --dry-run`.
Done when it ends with `Agent Society installed` and `society board` prints `No orders yet.` (new terminal if "command not found").

## Your first order
```sh
mkdir -p ~/society-test && cd ~/society-test
society lead
```
Then tell it: *Use the agent society. Build me a one-page site for a bakery called Crumb from the bakery-landing template.*
It runs `society order` -> the MD writer's plan with its acceptance test -> the build -> `society report ... done <proof>` ->
`society grade` (a fresh session scores it; 8/10 passes) -> `society check`. Done when `society board` shows the order `verified`.
Without Claude you can walk the same steps by hand: `society order "<ask>"`, write a `plan.md` with an "Acceptance test"
section, `society plan <id> plan.md`, then `society report <id> done "<line>" <proof file>`; only the grade needs a Claude session.

## See your society
| You want | Run |
|---|---|
| The world on this machine | `society view` then open http://localhost:8970 (the **Flow map** button opens the map) |
| A private link to it, right now | `society share` (needs `cloudflared`, free, no account; one link at a time; `society share --stop` ends it) |
| A lasting link on your own Vercel | see below |

### Your own lasting link (Vercel, free)
1. Make a free account at vercel.com (yours; nobody else's account or keys are involved).
2. `society export ~/society-site` (writes the world + flow map + your theme + a snapshot of your ledger).
3. `cd ~/society-site && npx vercel deploy --yes` (signs you in the first time, then prints your link).
4. To refresh it with new orders: run steps 2 and 3 again into an empty folder.

## Change the graphics
Everything you see comes from one theme folder: colours, the logo, each seat, each building, the god in the sky.
`society theme world/themes/night` applies the example night theme; `society theme default` goes back (restart `society view`).
A theme only lists what it changes ([world/themes/night/theme.json](world/themes/night/theme.json)): a colour, a picture for one
building, or a replacement model file for one element. New graphics can be sent to you as a theme folder; your data is untouched.

## It keeps itself working
- `society repair` finds broken or outdated parts and fixes them through one gate (back up -> change -> check -> roll back
  if the check fails): kit files that went missing or were tampered with, the command and seats it installed, and outdated
  packages in the templates (updated only when the project still installs and builds). `society repair --schedule` runs it
  every 6 hours.
- `society rsi` improves the society: an Analyst reads failed grades and charges and proposes one change, an Engineer writes it,
  an Examiner runs the frozen [bench](bench/) on the old and new versions, and it ships only if the score goes up by at least 0.05. It can never
  touch the laws, the grader or the bench (L8). It is judged on three society tasks that check what the Grader checks (the work,
  plus proof for every acceptance check); the builder brief you start with scores about 0.3 there, so your first runs have room
  to improve it. Add your own tasks to `bench/tasks`, then `python3 bench/run.py --freeze` and `society snapshot`.
- `society changes` lists every change; `society undo <id>` puts one back.

## Day-to-day tools (new in 0.6)
| You want | Run |
|---|---|
| Tell the leader something without typing into its window | `society say "<one line>"`; the leader reads `society inbox` (or `society inbox --follow`) |
| Type into another agent's tmux pane safely | `society type <session:window> "<text>"` (refuses on a prompt, saves half-typed text to `drafts.log`, waits for a person typing) |
| Ask the owner yes/no questions with the expected answer one click away | `society decide add "<question>" --expect "<answer>" --opt "<other>"`, then `society decide serve` (http://localhost:8971) |
| Find work that is stuck or waiting | `society stuck` (add `--tmux` to catch panes sitting on a permission prompt, `--say` to post them to the inbox) |
| One card per project, in columns | `society projects` or `society projects --html board.html` (`society order --project NAME` sets the project) |
| Run a build, test suite or render without starving the machine | `society heavy <command>`; `--remote` / `--gpu` run it on a machine you own (`HEAVY_REMOTE`, `HEAVY_GPU`), `--gpu-line` shows its GPU load |

Handing work to a subagent: fill in [seats/subagent-brief.md](seats/subagent-brief.md). Property pages that must look like a
photo but stay clickable: [guilds/photo-clip-tour/](guilds/photo-clip-tour/PLAYBOOK.md).

## The seats
| Seat | Who plays it |
|---|---|
| Leader | the Claude session you start with `society lead` (one at a time) |
| MD writer | subagent `society-md-writer` |
| Builder | the leader or any subagent, given [seats/builder-brief.md](seats/builder-brief.md) |
| Grader | `society grade`: a fresh session with [seats/grader-prompt.md](seats/grader-prompt.md) |
| Sloth monitor | `society check` |
| Sheriff | subagent `society-sheriff` |
| Analyst, Engineer, Examiner | `society rsi` |
| Repair | `society repair` |

## What else is in here
[templates/](templates/) six starter sites and three.js scenes - [guilds/](guilds/) a playbook per kind of job (17) -
[flow/](flow/) the flow map - [research/](research/) how the society was designed - [core/](core/) the first version of the
board, which reads a skill kit's orders/reports - [MANIFEST.md](MANIFEST.md) every folder and where it came from.

## Where things live
Your ledger, grades, theme, backups, changes, inbox, drafts and decisions: `~/.agent-society/` (or `SOCIETY_HOME=/some/folder`).
Remove: `society repair --unschedule; rm ~/.local/bin/society ~/.claude/agents/society-*.md; rm -r ~/.claude/skills/agent-society*`
(and `~/.agent-society` to delete your ledger).

## Tests
`python3 tests/test_society.py`, `python3 tests/test_repair_rsi.py`, `python3 tests/test_tools.py`, `python3 tests/test_foldin.py`,
`python3 core/tests/test_v0.py`, `bash tests/test_upgrade.sh`. All of them on a clean machine, after a fresh install:
`docker run --rm -v "$PWD:/kit:ro" debian:stable-slim sh /kit/tests/clean-install.sh`.
Rules, routing and safety hooks: [docs/RULES.md](docs/RULES.md), [docs/ROUTING.md](docs/ROUTING.md), [docs/SAFETY.md](docs/SAFETY.md).

## Licence
MIT ([LICENSE](LICENSE)). Each template lists its own licence and credits in [templates/README.md](templates/README.md).
