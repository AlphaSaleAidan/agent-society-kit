# Manifest

What is in this kit, where each part came from, and whether it was reused as it was or written new for this kit.
"Reused" parts come from the Agent Society repo; the only changes to them are private details taken out (our server paths,
people's and clients' names) and the glue that points them at your own ledger.

| Folder / file | What it is | Source | Reused or new |
|---|---|---|---|
| `world/` | the papercraft three.js world: town, guild halls, seats, the god in the sky (Hitogami), heaven | Agent Society repo, world (papercraft-heaven branch) | **Reused.** Glue: reads your ledger (`SOCIETY_LEDGER_DIR`), serves `/flow/` and `/theme/`, the god's edit and chat tools off unless you set a key, private details removed, the bake pipeline left out (the world runs without it) |
| `world/themes/` | `default` (today's look) and `night` (example that swaps palette, the god's robe, one building's art, one hall's model) | new | **New** (theme glue: one folder drives each element) |
| `flow/` | the n8n-style flow map of one job from ask to live | Agent Society repo, flow | **Reused**, private details removed; opens from the world's Flow map button |
| `core/` | the first version of the society: ledger, single-leader lock, message log with acks, grader seat, Sloth seat, skill steward, live board (reads a skill kit's `orders.tsv` / `reports.tsv`) | Agent Society repo, core v0 | **Reused.** Glue: default data folder is your skill kit's `LK_HOME`; our server paths removed; our own verify script left out |
| `guilds/` | 17 guild playbooks (plan template, skills, protocol, quality bar, do/don't) | Agent Society repo, guilds | **Reused**, private details removed; grader commands point at `society grade`; a "starting point in this kit" line added to the marketing-site and studio playbooks; `photo-clip-tour` written new for 0.6 |
| `laws/`, `plugin/` | the law book and plugin folders | Agent Society repo | **Reused** as they were |
| `research/` | 10 design documents: core design, RSI, Sloth signals, single-leader lock, competition, orchestrators, code review, auto-merge canary, Rust bench, Rust harness | Agent Society repo, research | **Reused**, private details removed. Left out: our internal migration plan, inventory, post-mortem and usage notes |
| `bench/` | the frozen bench: 26 tasks with hidden checks and a hash lock; the RSI Examiner's test set | Agent Society repo, bench | **Reused.** Glue: runs on your own `claude` login; `--brief` option so the Examiner can compare two builder briefs; our GPT-only pipeline mode left out |
| `society.py` | the `society` command: ledger, laws as refusals, grade, Sloth check, board, view/share/export, themes, repair, RSI, changes/undo | new; its ledger class is the one from `core/society/ledger.py` | **New** (glue that makes the society run on its own) |
| `society_tools.py`, `bin/` | 0.6 day-to-day tools: inbox (`say` / `inbox`), safe typing with a draft saver (`type`, `bin/safe-type`), decision page (`decide`), stuck audit (`stuck`), project board (`projects`), heavy-job queue with remote / GPU lines (`heavy`, `bin/heavy`) | new, generic versions of tools we run every day | **New** |
| `bin/link-check`, `bin/secret-in`, `bin/post-once`, `hooks/`, `docs/RULES.md`, `docs/ROUTING.md`, `docs/SAFETY.md`, `docs/REPORT-PROTOCOL.md`, `deploy/cloud-init.example.yaml` | link check, key entry without echo, send-once guard, optional safety hooks, rules sheet, routing tree, cloud-init example | the archived Pierce Skill Kit | **Ported**, made generic: no fixed paths, hosts or names; see `docs/MIGRATING-FROM-PIERCE-KIT.md` |
| `LAWS.md` | the 8 laws, each with what enforces it | new, from the law list in `research/core-design.md` section 5 | **New** |
| `seats/` | MD writer, Sheriff, grader prompt, builder brief, RSI Analyst, subagent brief | new, from the seat table in `research/core-design.md` section 2 | **New** |
| `skills/agent-society/`, `skills/agent-society-setup/` | the work loop, and setup / upgrade / link / theme / repair with checks | new | **New** |
| `install.sh`, `upgrade.sh` | one-command install; finds an older Pierce Skill Kit, backs it up, upgrades it, keeps your files, prints one undo | new | **New** |
| `templates/` | 6 starters: bakery-landing, restaurant-onepage, construction-3d-route, portfolio-coverflow-3d, threejs-dashboard-bg, papercraft-diorama | our own site builds, de-branded with made-up businesses; papercraft-diorama from the MIT `papercraft` project | **Reused + cleaned** (see `templates/README.md` for licences) |
| `tests/` | society laws, repair / RSI / themes, 0.6 tools, upgrade path | new | **New** |
| `LICENSE` | MIT for the kit | new | **New** |
| `docs/img/` | the README banner and screenshots | new | **New** |
| `AGENTS.md`, `CLAUDE.md`, `MANIFEST.md`, `README.md`, `CHANGELOG.md`, `VERSION` | for your agent, and for you | new | **New** |

Not included: anything that needs our servers or keys (the world's bake service, Hitogami's own model loop and chat backend),
our order history, and client work.
