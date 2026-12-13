# n8n automation guild playbook
Delivers n8n workflows for repeat business tasks (trigger, nodes, error branch, tested on pinned data, published) to the owner and the tabs that call them.

## Plan template
```markdown
# Plan: <workflow name>
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: when X happens, do Y, then Z>
Trigger: schedule | webhook | app event  Inputs/outputs: <fields>
Credentials: <n8n credential names, created in n8n, never pasted>
Anything that sends (email, text, DM) or spends? yes/no. If yes: draft-only until the owner OKs that send.
Done when (each has a command or file):
- [ ] validate_workflow clean, then get_workflow_details shows every connection: proof/validate.txt
- [ ] test_workflow on pinned sample data passes: proof/test-run.json
- [ ] Error branch fires on a forced failure and the alert arrives: proof/error-run.json
- [ ] Workflow has a description of why it exists and sticky notes on non-obvious nodes: proof/details.json
- [ ] Published (only after the owner's OK) and one live execution checked: proof/exec.json
Grader: a fresh session with no build context re-runs the checks above (never the builder).
Report: "ready-for-check" with the proof folder path and each check's result.
Proof paths: <repo>/proof/n8n/
Spend cap: $0 plus n8n execution limits; any paid API node = dollar-quoted OK first.
Needs the owner's OK: publishing, any node that sends to a person, any live prod write.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | using-n8n-skills-official | The always-on protocol: routes to the right n8n skill, lists every n8n MCP tool, three non-negotiable rules. |
| 2 | security-review | Webhooks are public inputs; checks auth on the trigger and that no token sits in a text field. |
| 3 | diagnosing-bugs | A failing execution gets a red-capable replay with pinned data before any node is changed. |
| 4 | ponytail-review | Flags nodes that should not exist (a Set node feeding one consumer, a Code node an expression can do). |
| 5 | verification-before-completion | Validation passing is not done; the test run and the connections check must be read. |

Note: the per-topic n8n skills it routes to (lifecycle, expressions, error handling, credentials) sit in ~/.claude/skills-off and are not in the live list; read them there if needed.

## Protocol
1. Invoke using-n8n-skills-official before any n8n action; search existing workflows and sub-workflows first. Output: search result in the plan.
2. Call get_workflow_sdk_reference and get_workflow_best_practices; do not rely on remembered node parameters. Output: notes.
3. Search nodes, then get_node_types before configuring any node. Output: node list with exact parameters.
4. Build with expressions first, Edit Fields next, a Code node only as last resort. Output: workflow code.
5. Add an error branch on every fallible node and an error workflow (starts with an Error Trigger) in workflow settings. Output: settings in details.json.
6. Credentials only through n8n's credential system; none in text fields. Output: list_credentials ids used.
7. validate_workflow, create, then get_workflow_details and read the connections object. Output: proof/validate.txt.
8. prepare_workflow_pin_data, then test_workflow on sample data; force one failure to see the error branch. Output: proof/test-run.json, proof/error-run.json.
9. Ask the owner before publish_workflow and before any node that sends or writes live. Output: his OK.
10. Publish, watch one real execution. Output: proof/exec.json. Report ready-for-check; a fresh grader session marks it done.

## Quality bar + grader
- Validate clean, connections read back, pinned test and forced-failure test both attached.
- No secrets in node text; every send node behind the owner's OK.
- ponytail-review 0 Must-fix; no single-consumer Set nodes.
- Grader: fresh Fable session reads get_workflow_details and re-runs test_workflow.

## Do / Don't
- Do invoke the matching n8n skill before any n8n action, even a "simple" workflow. Source: ~/.claude/skills/using-n8n-skills-official/SKILL.md (Non-negotiables).
- Do validate and then fetch the workflow back to check connections before publishing. Source: ~/.claude/skills/using-n8n-skills-official/SKILL.md (rule 2).
- Do trust live tools (get_node_types, get_workflow_sdk_reference) over memory. Source: ~/.claude/skills/using-n8n-skills-official/SKILL.md (Lean on skills, not training data).
- Do set an error workflow that begins with the Error Trigger. Source: https://docs.n8n.io/flow-logic/error-handling/.
- Do keep tokens in n8n credentials, never in text fields. Source: ~/.claude/skills/using-n8n-skills-official/SKILL.md (rule 3).
- Don't reach for a Code node before an expression. Source: ~/.claude/skills/using-n8n-skills-official/SKILL.md (Strong defaults).
- Don't publish or send on "validation passed"; read the test output. Source: ~/.claude/plugins/cache/claude-plugins-official/superpowers/7.0.2/skills/verification-before-completion/SKILL.md (Common Failures).
- Don't let a workflow message a client or partner without the owner's OK for that send. Source: LAWS.md (Branches and shipping).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
