#!/usr/bin/env bash
# Finds an older Pierce Skill Kit install, backs it up, brings it to the newest release and keeps your own files.
#   bash upgrade.sh            upgrade, then print the one undo command
#   bash upgrade.sh --dry-run  show what it found and what it would do; changes nothing
# UPGRADE_REMOTE=<url or path> fetches releases from somewhere else (tests use a local clone).
set -eu
DRY=0; [ "${1:-}" = --dry-run ] && DRY=1
R=${UPGRADE_REMOTE:-https://github.com/AlphaSaleAidan/pierce-skill-kit}
CFG=$HOME/.config/pierce-skill-kit; BIN=$HOME/.local/bin; CL=${CLAUDE_CONFIG_DIR:-$HOME/.claude}
say() { echo "upgrade: $*"; }
t() { echo "${1/#"$HOME"/\~}"; }   # show paths as ~/...

# ---- 1. detect: the kit folder (where `lead update` pulls from), else the lead link, else the usual clone spots
kit=''
for c in "$(cat "$CFG/kit-dir" 2>/dev/null || true)" "$(readlink -f "$BIN/lead" 2>/dev/null | sed 's#/bin/lead$##')" \
         "$HOME/pierce-skill-kit" "$HOME/oss/pierce-skill-kit" "$HOME/src/pierce-skill-kit"; do
  [ -n "$c" ] && [ -d "$c/.git" ] && [ -f "$c/install.sh" ] && [ -f "$c/bin/lead" ] && { kit=$c; break; }
done
if [ -z "$kit" ]; then
  if [ -d "$CFG" ]; then say "found old kit settings in $(t "$CFG") but not the kit folder; nothing to upgrade"
  else say "no older kit found"; fi
  exit 0
fi
g() { git -C "$kit" "$@"; }
ver() { v=$(g show "$1:CHANGELOG.md" 2>/dev/null | grep -m1 -o '^## v[0-9][0-9.]*' | cut -c4-); echo "${v:-$(g describe --tags "$1" 2>/dev/null)}"; }
old_sha=$(g rev-parse HEAD); old_ref=$(g symbolic-ref -q --short HEAD || echo "$old_sha"); old=$(ver HEAD)
dirty=$(g status --porcelain)
mine=''; for d in "$CL"/skills/*/; do n=$(basename "$d"); [ -d "$d" ] && [ ! -d "$kit/skills/$n" ] && [ "${n%.bak}" = "$n" ] && mine="$mine $n"; done
say "found Pierce Skill Kit $old in $(t "$kit") (on $old_ref)"
say "  kit settings/hooks in settings.json: $(grep -c 'pierce-skill-kit' "$CL/settings.json" 2>/dev/null || true) lines"
say "  kit cron lines: $(crontab -l 2>/dev/null | grep -c 'pierce-skill-kit' || true) (left as they are)"
say "  your own skills (kept):${mine:- none}"
[ -n "$dirty" ] && say "  uncommitted changes in the kit folder: $(echo "$dirty" | wc -l) file(s) (will be stashed, never thrown away)"

# newest release tag on the public repo (ls-remote also tells us if we're offline)
tags=$(git ls-remote --tags "$R" 2>/dev/null) || { say "offline: can't reach $R. Nothing changed."; exit 1; }
new=$(echo "$tags" | sed -n 's#.*refs/tags/\(v[0-9][^^]*\).*#\1#p' | sort -uV | tail -1)
new_sha=$(echo "$tags" | awk -v t="refs/tags/$new" '$2==t"^{}"{p=$1} $2==t&&!p{q=$1} END{print p?p:q}')
[ -n "$new" ] || { say "no release tags at $R. Nothing changed."; exit 1; }
if g merge-base --is-ancestor "$new_sha" HEAD 2>/dev/null; then say "already at or past $new. Nothing to do."; exit 0; fi

# everything the kit's installer can write: kit tools (old + new names, and the .bak copies it makes), kit skills,
# its config folder, settings.json, the skill router/index, the lead's CLAUDE.md. Your LK_HOME data is never touched.
lead_dir=$( . "$CFG/config" >/dev/null 2>&1 || true; echo "${LK_LEAD_DIR:-$HOME/lead}")
refs="HEAD"; [ "$DRY" = 1 ] || { g fetch -q --tags "$R" || { say "fetch from $R failed. Nothing changed."; exit 1; }; refs="HEAD $new"; }
paths=$( { echo "$CFG"; echo "$CL/settings.json"; echo "$CL/skill-router.md"
  echo "$CL/skill-index.json"; echo "$lead_dir/CLAUDE.md"
  for r in $refs; do g ls-tree -r --name-only "$r" bin | sed "s#.*/##; s#^#$BIN/#"
    g ls-tree -r --name-only "$r" skills | sed "s#^skills/##; s#/.*##; s#^#$CL/skills/#"; done; } \
  | grep -v '/$' | sort -u | sed 'p; /\.bak$/d; s/$/.bak/' | sort -u)

if [ "$DRY" = 1 ]; then
  say "dry run, would:"
  say "  back up $(echo "$paths" | wc -l) paths (kit tools, kit skills, $(t "$CFG"), settings.json) to ~/.agent-society/backups/<stamp>/"
  [ -n "$dirty" ] && say "  stash your uncommitted kit changes"
  say "  check out $new in $(t "$kit") and run its install.sh --update ($old -> $new)"
  exit 0
fi

# ---- 2. back up
stamp=$(date -u +%Y%m%dT%H%M%SZ); B=$HOME/.agent-society/backups/$stamp; mkdir -p "$B/files"
{ echo "# Agent Society upgrade backup $stamp. undo.sh replays this file. One line per path:"
  echo "#   copy<TAB>path    saved at files/<path>; restore: rm -rf <path>; cp -a files/<path> <path>"
  echo "#   absent<TAB>path  did not exist before; restore: rm -rf <path>"
  echo "#   git<TAB>folder<TAB>ref<TAB>stash  restore: git checkout <ref>; git stash pop --index <that stash>"; } > "$B/manifest.tsv"
while IFS= read -r p; do
  if [ -e "$p" ] || [ -L "$p" ]; then mkdir -p "$B/files$(dirname "$p")"; cp -a "$p" "$B/files$p"; printf 'copy\t%s\n' "$p"
  else printf 'absent\t%s\n' "$p"; fi
done <<< "$paths" >> "$B/manifest.tsv"
cat > "$B/undo.sh" <<'EOF'
#!/usr/bin/env bash
# Puts back everything the Agent Society upgrade changed (see manifest.tsv next to this file).
set -eu
B=$(cd "$(dirname "$0")" && pwd)
while IFS=$'\t' read -r what p ref stash; do case $what in
  git) git -C "$p" checkout -q "$ref"
       if [ -n "$stash" ]; then i=$(git -C "$p" stash list --format=%H | grep -n "^$stash" | cut -d: -f1)
         git -C "$p" stash pop -q --index "stash@{$((i-1))}"; fi;;
esac; done < "$B/manifest.tsv"
while IFS=$'\t' read -r what p; do case $what in
  copy) rm -rf "$p"; mkdir -p "$(dirname "$p")"; cp -a "$B/files$p" "$p";;
  absent) rm -rf "$p";;
esac; done < "$B/manifest.tsv"
echo "undo: put back $(grep -c '^copy' "$B/manifest.tsv") saved paths, cleared what the upgrade added, kit folder back on its old version"
EOF
trap 'say "FAILED part way. Undo with:  bash ~/.agent-society/backups/$stamp/undo.sh"' ERR
stash=''
if [ -n "$dirty" ]; then g stash push -q -u -m "agent-society upgrade $stamp"; stash=$(g rev-parse refs/stash); fi
printf 'git\t%s\t%s\t%s\n' "$kit" "$old_ref" "$stash" >> "$B/manifest.tsv"

# ---- 3. upgrade: newest release + the kit's own non-interactive refresh (tools, skills, mods, hooks, lead CLAUDE.md)
g checkout -q "$new"
( cd "$kit" && sh ./install.sh --update ) > "$B/install.log" 2>&1
# the kit's installer keeps <skill>.bak copies of the skills it replaced; Claude Code lists them as duplicate skills.
# They are already in this backup, so move them out of the skills folder (undo still clears them, as paths that were absent).
for d in "$CL"/skills/*.bak "$BIN"/*.bak; do { [ -d "$d" ] || [ -f "$d" ]; } && grep -qxF "absent	$d" "$B/manifest.tsv" && mkdir -p "$B/installer-bak" && mv "$d" "$B/installer-bak/" || true; done

# ---- 4. what changed
echo; say "Pierce Skill Kit $old -> $(ver HEAD) ($new)"
while IFS=$'\t' read -r what p; do case $what in
  copy) [ "$p" = "$CFG" ] && continue; [ -e "$p" ] || [ -L "$p" ] || { echo "  removed  $(t "$p")"; continue; }
        diff -rq "$B/files$p" "$p" >/dev/null 2>&1 || echo "  replaced $(t "$p")";;
  absent) { [ -e "$p" ] || [ -L "$p" ]; } && echo "  added    $(t "$p")";;
esac; done < "$B/manifest.tsv"
diff -rq "$B/files$CFG" "$CFG" 2>/dev/null | sed -n "s#^Files .* and \(.*\) differ\$#  replaced \1#p; s#^Only in \($CFG[^:]*\): \(.*\)#  added    \1/\2#p;
  s#^Only in $B/files\([^:]*\): \(.*\)#  removed  \1/\2#p" | sed "s#$HOME#~#"
if cmp -s "$B/files$CL/settings.json" "$CL/settings.json"; then say "settings.json: no entries changed"
else say "settings.json changed:"; diff "$B/files$CL/settings.json" "$CL/settings.json" | sed -n 's/^[<>]/  &/p'; fi
say "kept: your LK_HOME data (orders, reports, briefs), your config values, your other settings.json entries, skills:${mine:- none}"
[ -n "$stash" ] && say "kept: your uncommitted kit changes are in git stash (git -C $(t "$kit") stash list); undo puts them back"
say "new in $new: see $(t "$kit")/CHANGELOG.md ('Run this' lines name optional new hooks). Installer log: $(t "$B")/install.log"
echo; say "undo everything with:  bash ~/.agent-society/backups/$stamp/undo.sh"
