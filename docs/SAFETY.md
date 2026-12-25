# Safety: what the kit enforces, and what is on you

[docs/RULES.md](RULES.md) is the full sheet. This page says which rules a tool enforces and how to switch on the optional hooks.

| Rule | Enforced by |
|---|---|
| Every ask is an order; plan has a test; done has proof; grader is not the builder | `society` itself (L1-L5) |
| No stuck work goes unnoticed | `society stuck`, `society check` |
| Nothing typed over the owner | `society say`, `society type`, `bin/safe-type` |
| At most N heavy jobs, low priority, RAM floor | `society heavy` |
| Links work for the person who gets them | `bin/link-check` plus the optional `hooks/send-guard.sh` |
| No double posts | `bin/post-once` for scripts; `hooks/send-guard.sh` for send tools |
| No keys in chat | `bin/secret-in` |
| Money apps are reviewed before a restart | optional `hooks/review-gate.sh` |
| Mail tool that rewrites links | optional `hooks/mail-no-links.sh` |
| Sends, deploys, spend, `pkill` | the rules only; nothing technical stops an agent |

## Make the "agents follow them" rules sturdier
- Do not run seats with blanket permission skipping, so sends and deploys still prompt.
- Add `permissions.deny` entries in Claude Code settings for commands you never want run unattended (for example `git push origin main`).
- Keep secrets in one `chmod 700` folder; give agents the path, never the value.

## Switching on the hooks
The hooks need `jq`. Add them to `~/.claude/settings.json` (paths are wherever you cloned the kit):
```json
{ "hooks": {
  "PreToolUse":  [ { "matcher": "<your send tool names, e.g. mcp__chat__post_message>",
                     "hooks": [ { "type": "command", "command": "<kit folder>/hooks/send-guard.sh" } ] },
                   { "matcher": "Bash", "hooks": [ { "type": "command", "command": "<kit folder>/hooks/review-gate.sh" } ] } ],
  "PostToolUse": [ { "matcher": "<the same send tool names>",
                     "hooks": [ { "type": "command", "command": "<kit folder>/hooks/send-guard.sh" } ] } ] } }
```
`send-guard.sh` must be on both PreToolUse (checks) and PostToolUse (records). `SEND_DUP_MIN` and `LINK_FRESH_MIN` tune the windows;
`REVIEW_GATED` (a regex of app names) switches the review gate on. State lives in `$SOCIETY_HOME` (default `~/.agent-society`).
