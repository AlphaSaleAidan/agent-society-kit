# Routing: which seat, guild, skill and model handles a job

Use this tree at the start of an order. Say in one line what you picked, then follow it. If nothing fits, say so and go.

## 1. Which seat
| The job | Seat |
|---|---|
| Turn an ask into a plan with an acceptance test | MD writer (`seats/society-md-writer.md`) |
| Build it | Builder (`seats/builder-brief.md`) |
| Grade finished work, 8/10 passes | Grader (`seats/grader-prompt.md`), never the builder |
| Work looks lazy, faked or skipped | Sheriff (`seats/society-sheriff.md`) |
| The kit itself is slow or wrong | RSI analyst (`seats/rsi-analyst.md`) via `society rsi` |
| A small side task inside a build | A subagent with the six-line brief (`seats/subagent-brief.md`) |

## 2. Which guild (the playbook for the kind of work)
| The order is about | Guild |
|---|---|
| a business site or landing page | `marketing-site`, `landing-cro` (conversion rules), `design-ui` (look) |
| an app with accounts and data | `web-app`, `data` |
| a shop | `ecommerce` |
| search ranking | `seo` |
| a phone agent | `phone-vapi` |
| automations without code | `n8n-automation` |
| scraping or driving a browser | `browser-automation` |
| a command-line tool, a Rust crate, an MCP server | `cli-script`, `rust`, `mcp-server` |
| video, motion, a property tour | `video`, `studio`, `photo-clip-tour` |
| posting to social channels | `social` |

Pick the most specific guild; if two fit, read both, and let the plan name which one governs.

## 3. Which skill
Match the task to an installed skill before starting: use case first, skill second. A router file that points at a skill you
do not have teaches agents to ignore it, so name only skills that exist. Process skills (plan, review) come before
implementation skills. Refresh the list when new skills arrive that fit work you repeat.

## 4. Which model
| Work | Model size |
|---|---|
| Hard builds, anything touching money, grading | the strongest you have |
| Lanes inside a plan, research, verification | mid |
| Lookups, formatting, listing files | small |

*Why: the top model on grunt work spends the budget the hard calls needed.*

## 5. Where it runs
Light work on this machine; heavy work through `society heavy`; a render or model run that needs a card through
`society heavy --gpu`. Anything that must stay private stays local.
