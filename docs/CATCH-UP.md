# Catch-up: what the kit gains in 0.6

v0.5.0 (2026-12-13) was cut from the society as it ran then. Since then the setup we run every day grew a set of small tools,
each one added after something went wrong. This page compares the two and ranks what is worth bringing into the public kit.
Rule for every item: generic and portable (no fixed paths, hosts, tab names, people or services), stdlib Python or POSIX
shell, and a test.

## Ranked

| # | Item | Why it is worth it | In 0.6 as |
|---|---|---|---|
| 1 | **Safe message channel to the leader** | Agents that type their updates into the leader's terminal wipe out whatever the owner was typing there, or answer a prompt by accident. A file inbox the leader reads removes the problem entirely: nothing is ever typed. | `society say`, `society inbox [--follow]` |
| 2 | **Draft saver + safe typing into another agent** | Some messages still have to go into another agent's pane. The safe way: refuse while a yes/no or login prompt is showing, copy any half-typed text to a drafts log before clearing it, wait while a person is typing, and check that the line went in. A lost long draft was the reason this exists. | `society type`, `bin/safe-type` |
| 3 | **Decision page with the expected answer** | Owners answer faster when each question shows the answer the team expects as one big button, with the alternatives and a note box beside it. Recording whether the answer matched also shows how well the team predicts the owner. | `society decide add/list/serve` |
| 4 | **Stuck audit** | Work stalls quietly: an order blocked on a question nobody saw, a pane waiting on a permission prompt for an hour, a "done" never graded. A single command that lists every such case (and can post them to the inbox) keeps the loop moving. The Sloth check already covered part of this; the audit adds blocked-too-long and waiting-on-prompt. | `society stuck [--tmux] [--say]` |
| 5 | **Heavy-job queue, with remote and GPU lines** | Several agents running builds, browser screenshots and renders at once can freeze a machine. A three-slot queue that waits for CPU and RAM fixes that; sending a job to a second machine (or one with a GPU) keeps the main one responsive, and a one-line GPU status helps decide where to send it. | `society heavy`, `bin/heavy` |
| 6 | **Project board** | The order board lists every order; an owner with several projects wants one card per project, sorted into "needs you / working / checking / done / parked", each with a plain next step and no internal codes. | `society projects [--html]`, `society order --project` |
| 7 | **Subagent brief** | Most bad subagent results trace back to a thin brief. Six fixed lines (goal, read first, ruled out, scope, done when, return) fix most of it. | `seats/subagent-brief.md` |
| 8 | **Photo clip tour guide** | A repeatable method for property pages that look like a real photo yet stay clickable: one fixed camera, a light-and-materials photo pass, floor outlines projected from that camera. Written fresh for the kit. | `guilds/photo-clip-tour/PLAYBOOK.md` |

## Looked at, left out (for now)

| Item | Why not |
|---|---|
| Multi-machine relay and a second standby leader | Depends on a specific pair of machines and their network; most owners run one box. `society heavy --remote` covers the useful part. |
| Simulated-user testing and the multi-round visual grader | Heavy, costly to run and tied to our own personas and graders. `society grade` stays the kit's grader. |
| The lead's own planning and monitoring skills | Written around one owner's tab layout; the MD writer seat and the agent-society skill already carry the core (plan with a test first, checkpoints, proof). |
| Usage-limit and idle-hold rules for messages | Useful at our scale (dozens of agents); noise for a small society. Worth adding if owners ask. |
| A live dashboard server for the board | `society projects --html` and the existing world view cover it without another long-running process. |

## Version clean-up
The README did not say which version it described, and the upgrade text and tests talked about the older Pierce Skill Kit's
numbers (v0.4.x) next to this kit's v0.5.0, which read as two "latest" versions. 0.6 adds `VERSION` and `CHANGELOG.md`,
puts one version line in the README (`0.6.0-dev`, unreleased; latest release v0.5.0), and says plainly that the Pierce Skill
Kit is a separate project with its own numbers.
