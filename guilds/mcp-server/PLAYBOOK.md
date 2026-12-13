# MCP server guild playbook
Delivers MCP servers our agents call (tool list, schemas, a working server, registered in the client config) to the owner's agent tabs.

## Plan template
```markdown
# Plan: <service> MCP server
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: which agent does which job through which tools>
Tool list: <name, one-line purpose, read-only | write | destructive> (prefix = service_, action-first)
Transport: stdio (local, our box) | streamable HTTP (remote)
Done when (each has a command or file):
- [ ] npm run build (or python -m py_compile) exits 0: proof/build.txt
- [ ] MCP Inspector lists every tool with schema and annotations: proof/inspector.png
- [ ] A real client call per tool on real input, output pasted: proof/calls.md
- [ ] 10 read-only evaluation questions, each with a string-comparable answer: proof/eval.xml + score
- [ ] Registered in the client config; a fresh session lists the tools: proof/registered.txt
Grader: a fresh session with no build context re-runs the checks above (never the builder).
Report: "ready-for-check" with the proof folder path and each check's result.
Proof paths: <repo>/proof/mcp/
Spend cap: $0 (local server, test mode / read-only keys). Any metered API call = dollar-quoted OK from the owner.
Needs the owner's OK: registering on a shared/prod config, any write or destructive tool against live data, any spend.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | mcp-builder | The four-phase build guide: research, implement, review/test with Inspector, write 10 evaluations. |
| 2 | tdd | One failing test per tool at the tool boundary, then the minimal handler. |
| 3 | security-review | Tool inputs are attacker-controlled text; checks injection, auth and secret handling. |
| 4 | ponytail-review | Plain-English review of the diff: bugs, load, missing tests, code to delete. |
| 5 | verification-before-completion | Blocks "done" until the build, Inspector and client call outputs are fresh and read. |

## Protocol
1. Read the target API's docs and list every tool with its inputs, outputs and read/write class. Output: tool list in the plan.
2. Pick the transport and SDK (TypeScript or Python); copy the structure from the nearest existing server on the box. Output: skeleton path.
3. Write a Zod / Pydantic input schema per tool with constraints and a described example; add outputSchema where the SDK supports it. Output: schema files.
4. Write one failing test per tool, then implement; every error returns an actionable message ("try X"), not a stack trace. Output: red-then-green test log.
5. Set readOnlyHint / destructiveHint / idempotentHint / openWorldHint on each tool; add pagination to list tools. Output: annotations in the Inspector.
6. Keys come from your secrets folder by path in env, never in code or logs; stdio servers log to stderr only. Output: grep of repo for key values = 0 hits.
7. Run the Inspector and call every tool once with real input. Output: proof/inspector.png, proof/calls.md.
8. Write 10 independent, read-only, verifiable evaluation questions, solve them yourself, then run an agent against them. Output: proof/eval.xml and score.
9. Run security-review and ponytail-review; fix Must-fix items. Output: review notes.
10. Register in the client config on a branch; open a fresh session and list the tools. Output: proof/registered.txt. Registering on shared config: the owner's OK first.
11. Report ready-for-check with the proof folder; a fresh grader session marks it done.

## Quality bar + grader
- Every tool called once on real input with output pasted; Inspector shows no schema errors.
- Evaluation: at least 8 of 10 questions answered correctly by a fresh agent using only the server.
- ponytail-review shows 0 Must-fix; security-review shows 0 high-confidence findings.
- Grader: a fresh Fable session (no build context) re-runs the Inspector and 3 random tool calls from proof/calls.md.

## Do / Don't
- Do name tools with a service prefix and an action first (`github_create_issue`), and keep descriptions short. Source: ~/.claude/skills/mcp-builder/SKILL.md (Tool Naming and Discoverability).
- Do return errors that tell the agent what to try next. Source: ~/.claude/skills/mcp-builder/SKILL.md (Actionable Error Messages).
- Do validate every tool input, rate limit invocations and sanitize outputs; keep a human able to deny tool calls. Source: https://modelcontextprotocol.io/specification/2025-06-18/server/tools (Security Considerations).
- Do report tool failures as a result with isError true so the model can recover, not as a protocol crash. Source: same MCP spec page (Error Handling).
- Do use stateless streamable HTTP for remote servers and stdio for local ones. Source: ~/.claude/skills/mcp-builder/SKILL.md (Transport).
- Don't call it done on "should work"; run the command, read the output, then claim. Source: ~/.claude/plugins/cache/claude-plugins-official/superpowers/7.0.2/skills/verification-before-completion/SKILL.md (Iron Law).
- Don't write tests against internals or recompute the expected value the same way the code does. Source: ~/.claude/skills/tdd/SKILL.md (Anti-patterns).
- Don't paste key values anywhere; reference by path. Source: LAWS.md (Before you code, secrets line).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
