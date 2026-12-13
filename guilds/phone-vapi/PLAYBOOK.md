# Phone / Vapi guild playbook
Delivers a Vapi voice agent (prompt, tools, phone number wiring) that has passed simulated and real test calls, to the owner or a client set, with every call dollar-approved.

## Plan template
```markdown
# Plan: <business> phone agent
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: who calls, what the agent must get done, what a good call ends with>
Agent shape: single assistant | squad (decide before drafting)
Reference to beat: <PHONE-BAR.md plus 2 best real receptionist calls or competitor agents>
Rollback: previous assistant config saved as build.py.bak-<mmdd> before any redeploy
Test persona list: <ids from personas-*.json, and which are hang-up-before-handoff>
Business facts (source for each): <hours, services, prices, escalation number>
Tools needed (real ones only): <endCall, transfer, calendar, apiRequest...>
Done when:
- [ ] Prompt reviewed with vapi-prompt-builder audit: proof/prompt-audit.md
- [ ] Smoke simulation + regression simulations ended, all required evaluations pass: proof/sim-runs.md
- [ ] phone-qa grade.py: zero auto defects, every rubric dimension >= 9, overall >= 9.0 on every persona: runs/<slug>-<ts>/
- [ ] One real call placed and answered (call SID recorded): proof/call.md
- [ ] Recording listened to, not just the transcript: proof/recording-notes.md
Proof paths: <set>/proof/phone/
Spend cap: $<n> (about $0.25 per test call; 12 personas about $3). Zero calls before the owner's dollar-quoted OK.
Needs the owner's OK: every paid test call batch, live number attach, any hand-off to a real business line.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | vapi-prompt-builder | Writes or audits the spoken-style system prompt; capability and trust-boundary passes. |
| 2 | create-tool | Picks the right tool type (native endCall/transfer vs apiRequest vs function) and builds the payload. |
| 3 | create-assistant | Assembles and validates the saved assistant config (model, voice, transcriber, first message). |
| 4 | simulations | Smoke and regression simulations with required pass/fail evaluations and mocked tools. |
| 5 | phone-qa | House grader: real-call grade, persona test calls, rubric judge, capped fix loop. |

## Protocol
1. Plan from the template; decide single assistant vs squad before drafting. Output: `plan.md`.
2. Write the prompt with vapi-prompt-builder; every promised action maps to a real tool or is listed as "Configuration needed". Output: `prompt.md`, `proof/prompt-audit.md`.
3. Build tools with create-tool and attach by saved id; attach native `endCall`. Output: tool JSON + attach confirmation (201).
4. Build the assistant with create-assistant; name under 40 characters. Output: `vapi.json` with ids (no keys).
5. Draft one smoke simulation plus a regression per known failure; mock every tool that writes, contacts or spends. Output: `proof/sim-plan.md`.
6. Run chat simulations first (cheap), one iteration, then check every item. Output: `proof/sim-runs.md`.
7. Dry-run `test-calls.py <slug>` to get the dollar figure; ask the owner; only then `--yes`. Output: the figure and his reply quoted.
8. Grade calls with `grade.py`, then one fresh Sonnet judge on calls.md plus the recordings. Output: `runs/<slug>-<ts>/` scores with quoted lines.
9. Fix with Opus (max 2 rounds), re-test only the failed personas (same dollar ask). Output: changed transcript evidence, one line appended to `LOG.md`.
10. One real call to the live path before any client link goes out. Output: call SID, answered, recording.

## Quality bar + grader
- Pass line: zero real auto defects and every rubric dimension >= 9, overall >= 9.0 on every persona (PHONE-BAR).
- Prompt: audited by vapi-prompt-builder; short spoken turns, one question at a time, no markdown in agent speech.
- Simulations: required evaluations pass with real items, never a queued/running run counted as a pass.
- Grader: phone-qa's fresh Sonnet judge (never the builder), calibrated to start each dimension at 7 and earn points with quoted evidence.
- Report: scores per persona with quoted lines, dollars spent, and the real-call SID; worst finding first.
- Code in `build.py`: ponytail review; a fix is done when the re-test transcript shows the changed behavior.

## Do / Don't
- Do ask the owner with the dollar figure before test calls, and never let a test persona reach the hand-off line. Source: ~/.claude/skills/phone-qa/SKILL.md (Never, steps 2).
- Do cap fix loops at 2 rounds per session, then list remaining issues. Source: ~/.claude/skills/phone-qa/SKILL.md (Caps).
- Don't judge from Vapi's bot-message text alone; it is a lossy transcription, so listen to the recording. Source: ~/.claude/skills/phone-qa/SKILL.md (Never).
- Do keep spoken turns to one or two sentences, one question at a time, spoken-friendly numbers, no bullets. Source: ~/.claude/plugins/cache/vapi-skills/vapi-voice-ai/1.2.0/vapi-prompt-builder/SKILL.md (voice-agent pass).
- Don't let a prompt promise an action no tool backs; list missing dependencies as "Configuration needed". Source: ~/.claude/plugins/cache/vapi-skills/vapi-voice-ai/1.2.0/create-assistant/SKILL.md (step 4).
- Don't use a custom `function` tool where a native Vapi tool exists, and never invent endpoints or ids. Source: ~/.claude/plugins/cache/vapi-skills/vapi-voice-ai/1.2.0/create-tool/SKILL.md (Safety, Select the Tool Family).
- Do mock any tool that writes, contacts people or spends; unmocked tools stay live in chat and voice runs. Source: ~/.claude/plugins/cache/vapi-skills/vapi-voice-ai/1.2.0/simulations/SKILL.md (step 6).
- Don't run paid calls or simulations without a dollar-quoted OK; Vapi/Telnyx/Twilio calls are metered. Source: LAWS.md (Spend).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
