# Agent Society kit: for the agent setting it up or running it

This folder is the Agent Society: a ledger + law-enforcing command (`society.py`), seats (subagent prompts in `seats/`),
skills (`skills/`), the world view (`world/`, served by `society view`), the flow map (`flow/`), guild playbooks (`guilds/`),
a frozen bench (`bench/`), self-repair + self-improvement (`society repair`, `society rsi`), starter templates (`templates/`)
and day-to-day tools (`society_tools.py`, `bin/`: inbox, safe typing, decision page, stuck audit, project board, heavy queue).

- **Set up / upgrade / link / theme / repair:** follow `skills/agent-society-setup/SKILL.md` step by step.
- **Doing work for the owner:** follow `skills/agent-society/SKILL.md` (order -> plan with acceptance test -> build -> proof -> grade -> check).
- **Laws:** `LAWS.md`. A `society` command that answers "refused" names the law; do what it asks, never work around it.
- **Never edit by hand:** the ledger (`~/.agent-society/ledger/`), `LAWS.md`, `seats/grader-prompt.md`, `bench/tasks|checks|HASH|run.py`.
  `society repair` restores them if they change.
- **Ask the owner first** before anything leaves the machine or costs money: emails, posts, payments, deploys to a live domain,
  deleting data, and the first `society rsi` run. The `society share` link puts the view on the internet: ask once before making it.
- **Tests:** `python3 tests/test_society.py`, `python3 tests/test_repair_rsi.py`, `python3 tests/test_tools.py`, `bash tests/test_upgrade.sh`.
- **Map of what's here and where it came from:** `MANIFEST.md`.
