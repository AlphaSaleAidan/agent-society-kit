#!/usr/bin/env bash
# Upgrade path test: an old Pierce Skill Kit (v0.4.x) installed into a throwaway HOME, plus the user's own files,
# then upgrade.sh (detect -> backup -> upgrade) and undo.sh (everything back byte for byte). No network.
#   bash tests/test_upgrade.sh     KIT_SRC=<kit repo> OLD_REF=<branch/commit> to point elsewhere
set -u
kitdir=$(cd "$(dirname "$0")/.." && pwd)
SRC=${KIT_SRC:-https://github.com/AlphaSaleAidan/pierce-skill-kit}; OLD=${OLD_REF:-feat/1019-lead-fixes}
for t in git jq; do command -v $t >/dev/null || { echo "test_upgrade: needs $t (the old kit's installer uses it); install it and run again" >&2; exit 2; }; done
T=$(mktemp -d); [ -n "${KEEP:-}" ] || trap 'rm -rf "$T"' EXIT
export HOME=$T/home UPGRADE_REMOTE=$SRC; unset CLAUDE_CONFIG_DIR LK_CONFIG
mkdir -p "$HOME" "$T/stub"
# stubs: crontab writes a file in the temp dir (never the real crontab), no real claude/tmux needed
printf '#!/bin/sh\nf=%s/crontab; [ "$1" = -l ] && { cat "$f" 2>/dev/null; exit 0; }; t=$(cat); printf "%%s\\n" "$t" > "$f"\n' "$T" > "$T/stub/crontab"
# the user already has a cron line of his own (an empty crontab trips the old installer's set -e on a box without node)
printf '0 3 * * * true # my own nightly job\n' > "$T/crontab"
printf '#!/bin/sh\nexit 0\n' > "$T/stub/claude"; command -v tmux >/dev/null || cp "$T/stub/claude" "$T/stub/tmux"
chmod +x "$T/stub"/*; export PATH="$T/stub:/usr/local/bin:/usr/bin:/bin"   # no real ~/.local/bin on PATH
fails=0; ok() { if eval "$2"; then echo "PASS $1"; else echo "FAIL $1"; fails=$((fails+1)); fi; }
K=$HOME/pierce-skill-kit; S=$HOME/.claude/settings.json
snap() { ( cd "$HOME" && find . \( -path ./pierce-skill-kit/.git -o -path ./.agent-society \) -prune -o -printf '%y %m %p -> %l\n' | sort
  find . \( -path ./pierce-skill-kit/.git -o -path ./.agent-society \) -prune -o -type f -print0 | sort -z | xargs -0 sha256sum
  git -C "$K" rev-parse HEAD; git -C "$K" symbolic-ref -q HEAD; git -C "$K" status --porcelain; git -C "$K" diff --cached --stat ); }

# the old kit, the way get.sh leaves it: a clone in ~/pierce-skill-kit, installed with --defaults
git clone -q "$SRC" "$K" && git -C "$K" checkout -q "$OLD" && git -C "$K" tag -d v0.5.0 >/dev/null 2>&1
want=$(git ls-remote --tags --refs "$SRC" 'v*' | sed 's#.*refs/tags/##' | sort -V | tail -1)   # works for a URL or a local clone
(cd "$K" && sh ./install.sh --defaults && sh mods/install.sh hook lead-guard) > "$T/old-install.log" 2>&1
ok "old v0.4.x kit installed in the fake HOME (tools, hooks, cron)" '[ -f "$HOME/.local/bin/lead" ] && grep -q pierce-skill-kit "$S" && grep -q pierce-skill-kit "$T/crontab"'
cron=$(cat "$T/crontab")
# his own files
mkdir -p "$HOME/.claude/skills/my-own-skill" "$HOME/.pierce-skill-kit/briefs"
echo "my skill" > "$HOME/.claude/skills/my-own-skill/SKILL.md"
printf '1\t2026-10-20\towner\tmy own order\n' >> "$HOME/.pierce-skill-kit/orders.tsv"; echo "brief" > "$HOME/.pierce-skill-kit/briefs/b1.md"
jq '.myOwnKey = "keep me"' "$S" > "$S.tmp" && mv "$S.tmp" "$S"
sed -i 's/^LK_IDLE_MIN=.*/LK_IDLE_MIN=45/' "$HOME/.config/pierce-skill-kit/config"
echo "# my local note" >> "$K/README.md"; echo "untracked" > "$K/my-notes.txt"
before=$(snap); mine=$(cd "$HOME" && sha256sum .claude/skills/my-own-skill/SKILL.md .pierce-skill-kit/orders.tsv .pierce-skill-kit/briefs/b1.md)

bash "$kitdir/upgrade.sh" --dry-run > "$T/dry.log" 2>&1
ok "dry run detects v0.4.3 and changes nothing" 'grep -q "v0.4.3" "$T/dry.log" && [ "$(snap)" = "$before" ] && [ ! -d "$HOME/.agent-society" ]'

bash "$kitdir/upgrade.sh" > "$T/up.log" 2>&1; rc=$?
sed 's/^/  | /' "$T/up.log"
B=$(ls -d "$HOME"/.agent-society/backups/*/ 2>/dev/null | head -1)
ok "upgrade exits 0" '[ $rc = 0 ]'
ok "detected v0.4.3 in ~/pierce-skill-kit" 'grep -q "found Pierce Skill Kit v0.4.3 in ~/pierce-skill-kit" "$T/up.log"'
ok "backup + manifest + undo.sh exist" '[ -f "$B/manifest.tsv" ] && [ -f "$B/undo.sh" ] && [ -f "$B/files$S" ]'
ok "clone now at newest tag $want" '[ "$(git -C "$K" describe --exact-match --tags HEAD)" = "$want" ]'
ok "new tools installed (link-check)" '[ -x "$HOME/.local/bin/link-check" ]'
ok "his skill, orders, briefs intact" '[ "$(cd "$HOME" && sha256sum .claude/skills/my-own-skill/SKILL.md .pierce-skill-kit/orders.tsv .pierce-skill-kit/briefs/b1.md)" = "$mine" ]'
ok "his settings key + config value kept" '[ "$(jq -r .myOwnKey "$S")" = "keep me" ] && grep -q "^LK_IDLE_MIN=45" "$HOME/.config/pierce-skill-kit/config"'
ok "his uncommitted edits stashed, not lost" 'git -C "$K" stash list | grep -q "agent-society upgrade" && git -C "$K" stash show -p --include-untracked stash@{0} 2>/dev/null | grep -q "my local note"'
ok "cron lines detected and left alone" 'grep -q "my own nightly job" "$T/crontab" && grep -q "kit cron lines: $(grep -c pierce-skill-kit <<<"$cron")" "$T/up.log" && [ "$(cat "$T/crontab")" = "$cron" ]'
ok "one undo line printed" '[ "$(grep -c "bash ~/.agent-society/backups/.*/undo.sh" "$T/up.log")" = 1 ]'

bash "$B/undo.sh" > "$T/undo.log" 2>&1; rc=$?; sed 's/^/  | /' "$T/undo.log"
after=$(snap)
ok "undo exits 0" '[ $rc = 0 ]'
ok "undo: HOME + clone back byte for byte (branch, commit, edits)" '[ "$after" = "$before" ] || { diff <(echo "$before") <(echo "$after") | head -20; false; }'
ok "re-run detects the restored v0.4.3" 'bash "$kitdir/upgrade.sh" --dry-run 2>&1 | grep -q "v0.4.3"'
[ $fails = 0 ] && echo "ALL PASS (upgrade path)" || { echo "$fails FAILED"; exit 1; }
