# Moving from the Pierce Skill Kit

The Pierce Skill Kit was an earlier, separate project with its own version numbers (v0.4.x). The Agent Society replaces it.
`bash install.sh` finds an old install, backs it up, keeps your own files and prints one undo line (see the README; `bash upgrade.sh --dry-run` only looks).
This page is for people who knew the old kit: what each thing is called now, what moved over, and what did not.

## Concept mapping
| Pierce Skill Kit | Agent Society |
|---|---|
| lead (one coordinating window) | **leader**: `society lead` |
| project tabs | **seats** (`seats/`), plus the **guild** playbook for the kind of work (`guilds/`) |
| `order "<ask>"` | `society order [--project NAME] "<ask>"` |
| brief file per task | a **plan** with an Acceptance test: `society plan <id> plan.md` (L3) |
| `report <p> done\|progress\|blocked\|needs-human\|failed "<line>" proof` | `society report <id> progress\|done\|blocked "<line>" proof` |
| `report ... needs-human` | a question on the decision page: `society decide add "<question>" --expect "<answer>"` |
| `report ... failed` | `society report <id> blocked "<what broke>"`, then decide the next step |
| lead board | `society board`, `society projects`, the world view (`society view`) |
| `lead-say` / `lead-inbox` | `society say` / `society inbox` |
| `brief-send` + `draft-save` | `society type` / `bin/safe-type` (saves the draft first) |
| `stuck-audit` | `society stuck` |
| `heavy` | `society heavy` / `bin/heavy` |
| `skill-router.md` | [docs/ROUTING.md](ROUTING.md) |
| RULES.md, safety-rules.md | [docs/RULES.md](RULES.md), [docs/SAFETY.md](SAFETY.md) |
| `report-protocol.md`, `briefs.md` | [docs/REPORT-PROTOCOL.md](REPORT-PROTOCOL.md) |
| `deploy/cloud-init.yaml` | [deploy/cloud-init.example.yaml](../deploy/cloud-init.example.yaml) (placeholders) |

Two behaviours differ on purpose: the Agent Society refuses `plan`-less work and `done` without proof by itself (the Pierce kit relied
on its `report` command and the lead), and a different agent must grade finished work (L5).

## Note for Agent Society 0.5 users
The order state `waiting-aidan` is now `waiting-owner`. Old ledgers still load: `waiting-aidan` is read as `waiting-owner`, so nothing needs
changing. (The Pierce kit itself never had this state; its job board used `waiting-<owner>`.)

## What was ported
| Pierce kit piece | Now lives in |
|---|---|
| `link-check` | `bin/link-check` (state in `$SOCIETY_HOME`; `LINK_BROWSER`, `LINK_FRESH_MIN`) |
| `secret-in` | `bin/secret-in` (`SECRETS_DIR`, default `~/.secrets`) |
| `post-once` | `bin/post-once` |
| `send-guard`, `mail-no-links`, `review-gate` hooks | `hooks/` (optional; setup in [docs/SAFETY.md](SAFETY.md)) |
| Rules sheet | `docs/RULES.md`, rewritten for orders, seats and guilds |
| Skill and model routing | `docs/ROUTING.md`: one tree for seat, guild, skill, model, where it runs |
| Report protocol and briefs | `docs/REPORT-PROTOCOL.md` |
| Cloud-init | `deploy/cloud-init.example.yaml` |
| Inbox, draft saver, stuck audit, heavy queue, decision page, project board, subagent brief, photo-clip-tour | already in 0.6, see [CATCH-UP.md](CATCH-UP.md) |

Tests: `python3 tests/test_foldin.py`.

## What was left out
| Piece | Why |
|---|---|
| `lead-cap`, `lead-no-worker-agents` hooks | window-specific: they depend on one owner's window names |
| `tab-sweep`, `tab-view`, `tab-watch`, `claude-tab`, `claude-acct` | machine-specific: tied to one tab layout and account set |
| `macos/`, `windows/`, bridge docs | platform-specific: Mac and Windows tab tooling |
| `ssh-setup`, `lk-doctor`, `lk-config` | machine-specific: one owner's hosts and config |
| `go-live` | project-specific: assumes one deploy layout and host |
| `inbox-since`, `lead-recall`, `lead-history`, `lead-daily`, `lead-round` | owner-specific: bound to one owner's mail, memory and routines |
| `mods/` (job board, statusline, brain loop, projects hub, usage) | owner-specific or redundant with `society board`/`projects` |
| Client and media skills (video production, voice, deck, sales prep, website recipe, studio, phone QA, etc.) | client-specific or paid tooling; guilds cover the generic part |
| Skills copied from paid courses | licensed: not ours to republish |
| `install.sh` / `get.sh` of the old kit | superseded by this kit's `install.sh` and `upgrade.sh` |
