#!/bin/sh
# Agent Society kit installer. Safe to run again (it only updates its own files).
#   bash install.sh
# Puts `society` on your PATH, the seats in ~/.claude/agents, the flow skill in ~/.claude/skills.
set -e
kit=$(cd "$(dirname "$0")" && pwd)
bin="$HOME/.local/bin"

command -v python3 >/dev/null || { echo "install: python3 is missing. Install Python 3.9 or newer, then run this again." >&2; exit 1; }
python3 -c 'import sys; sys.exit(sys.version_info < (3, 9))' || { echo "install: Python 3.9 or newer is needed ($(python3 -V))." >&2; exit 1; }
command -v claude >/dev/null || echo "install: note: Claude Code (claude) is not on your PATH yet. Install it before 'society lead' / 'society grade'."

echo "install: checking for an older Pierce Skill Kit to upgrade (backs up first, prints one undo command)..."
bash "$kit/upgrade.sh" || echo "install: the older-kit upgrade did not finish (see above); the Agent Society install goes on. Retry later: bash upgrade.sh"

mkdir -p "$bin" "$HOME/.claude/agents" "$HOME/.claude/skills/agent-society" "$HOME/.agent-society"
chmod +x "$kit/society.py"
ln -sf "$kit/society.py" "$bin/society"
for t in link-check secret-in post-once; do ln -sf "$kit/bin/$t" "$bin/$t"; done   # the rules and send-guard tell agents to run these
cp "$kit/seats/society-md-writer.md" "$kit/seats/society-sheriff.md" "$HOME/.claude/agents/"
for s in "$kit"/skills/*/; do mkdir -p "$HOME/.claude/skills/$(basename "$s")"; cp "$s/SKILL.md" "$HOME/.claude/skills/$(basename "$s")/SKILL.md"; done

onpath=yes
case ":$PATH:" in *":$bin:"*) ;; *)
  onpath=
  for rc in "$HOME/.bashrc" "$HOME/.zshrc"; do
    [ -f "$rc" ] && ! grep -q 'agent-society-kit PATH' "$rc" && printf '\nexport PATH="$HOME/.local/bin:$PATH"  # agent-society-kit PATH\n' >> "$rc"
  done
  echo "install: added ~/.local/bin to your PATH for new terminals." ;;
esac

"$bin/society" snapshot >/dev/null   # a pristine copy: society repair restores broken kit files from it
"$bin/society" board >/dev/null
if command -v claude >/dev/null && claude auth status 2>/dev/null | grep -q '"loggedIn": *false'; then
  echo "install: note: Claude Code is not signed in: run \`claude\` once and log in before 'society lead', 'grade' or 'rsi'."
fi
echo "Agent Society installed. Check: society board   Start: cd <your project> && society lead"
if [ -z "$onpath" ]; then
  echo "To use society in THIS terminal, run:"
  echo "  export PATH=\"$bin:\$PATH\""
fi
