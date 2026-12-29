#!/bin/sh
# Clean-machine test: install the kit as a new user would, then run every test suite.
#   docker run --rm -v "$PWD:/kit:ro" debian:stable-slim sh /kit/tests/clean-install.sh
# Also runs on any fresh Debian/Ubuntu root shell where /kit holds the kit (it installs packages, so not on your own machine).
set -eu
fail() { echo "FAIL: $*"; exit 1; }
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq >/dev/null && apt-get install -y -qq python3 git tmux jq curl ca-certificates procps rsync >/dev/null
useradd -m tester 2>/dev/null || true
rm -rf /tmp/kit && cp -r /kit /tmp/kit && rm -rf /tmp/kit/.git && chown -R tester /tmp/kit
su tester -s /bin/sh -c '
set -eu
fail() { echo "FAIL: $*"; exit 1; }
cd /tmp/kit
bash install.sh
export PATH="$HOME/.local/bin:$PATH"
society board | grep -q "No orders yet" || fail "society board on a new install"
for t in link-check secret-in post-once; do command -v $t >/dev/null || fail "$t not on PATH after install"; done
test -f "$HOME/.claude/agents/society-md-writer.md" || fail "seats not installed"
test -f "$HOME/.claude/skills/agent-society/SKILL.md" || fail "skill not installed"
python3 tests/test_society.py
python3 tests/test_repair_rsi.py
python3 tests/test_tools.py
python3 tests/test_foldin.py
python3 core/tests/test_v0.py
bash tests/test_upgrade.sh
echo "clean-install: all passed"
'
