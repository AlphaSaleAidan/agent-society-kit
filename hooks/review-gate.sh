#!/bin/sh
# OPTIONAL PreToolUse hook on Bash: restarting or reloading an app that handles money needs a recent review first.
# After an independent review passes:  touch "${REVIEW_MARKERS:-/tmp}/review-ok-<app>"   (valid REVIEW_MAX_AGE_MIN min, default 90)
# REVIEW_GATED = regex of app names, REVIEW_RESTART = regex of the restart command (default: pm2/systemctl restart|reload).
# Needs jq. With REVIEW_GATED unset it does nothing.
[ -n "$REVIEW_GATED" ] || exit 0
command -v jq >/dev/null || { printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"review-gate needs jq to check this: install jq (brew install jq / apt install jq)"}}'; exit 0; }   # fail closed
input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // ""')
re=${REVIEW_RESTART:-'(pm2|systemctl) +(restart|reload)'}
# any restart/reload that names a gated app anywhere after it (flags, .service, several apps), or `all`
app=$(printf '%s' "$cmd" | grep -oE "$re.*" | grep -oE "(^|[^A-Za-z0-9_-])(($REVIEW_GATED)|all)([^A-Za-z0-9_-]|$)" | grep -oE "[A-Za-z0-9_-]+" | grep -vx "restart\|reload" | head -1)
[ "$app" = all ] && app=$(printf '%s' "$REVIEW_GATED" | cut -d'|' -f1)   # `all` restarts every gated app: needs the first one's review at least
[ -z "$app" ] && exit 0
marker="${REVIEW_MARKERS:-/tmp}/review-ok-$app"
[ -f "$marker" ] && [ -n "$(find "$marker" -mmin "-${REVIEW_MAX_AGE_MIN:-90}" 2>/dev/null)" ] && exit 0
jq -n --arg app "$app" --arg m "$marker" '{ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny",
  permissionDecisionReason: ("BLOCKED: " + $app + " handles money and has no recent review. Run an independent reviewer on the current diff; if it passes, touch " + $m + ", then retry.") } }'
