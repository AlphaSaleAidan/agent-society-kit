# Video guild playbook
Delivers storyboarded, QC-passed video (clips, ads, edits, captioned social cuts) to the owner or a client, with every credit logged and nothing sent without his OK.

## Plan template
```markdown
# Plan: <video name>
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: audience, length, aspect, where it plays>
Deliverable spec: <length, aspect e.g. 9:16, resolution, fps, loudness, captions y/n>
Reference (if any): <path/URL + SHOTLIST.md>
Reference to beat: <3 best real examples of this video type, links>
Rollback: previous version kept in a dated folder; never overwrite originals
Delivery link rule: direct file URL, no spaces, byte-range capable host
Done when:
- [ ] Storyboard signed off by the owner (his reply quoted): proof/storyboard.jpg
- [ ] ffprobe matches spec: proof/probe.json
- [ ] Contact sheets + zoom crops reviewed by a fresh reviewer, no open S1/S2: proof/qc-findings.md
- [ ] Captions legible at phone size: proof/phone-frame.png
- [ ] Credit log matches balance delta: proof/credit-log.md
Proof paths: <project>/proof/video/
Credit cap: <n> credits / $<n>, quoted per step with +30% retries. Zero spend before storyboard sign-off.
Needs the owner's OK: storyboard + cap, any send/post, voice cloning consent.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | commercial-production-pipeline | Brief, reference breakdown, storyboard gate, review rounds, delivery rules. |
| 2 | credit-discipline-for-generation | Quote, cap, cheapest probe, credit log; stops spend before sign-off. |
| 3 | higgsfield-production-routing | Picks the right Higgsfield model/MCP call per job and handles refusals. |
| 4 | video-use | Conversational cut, grade, subtitles on real footage (never regenerate what exists). |
| 5 | ffmpeg-skill | Deterministic reframe, captions, loudness and platform export checks (`check.py`). |
| 6 | video-qc-reviewer | Fresh-context frame-by-frame review with a findings table. |

## Protocol
1. Plan from the template; read all client material fully. Output: `plan.md`.
2. If a reference exists, extract frames at 2 fps and write SHOTLIST.md. Output: `SHOTLIST.md`.
3. Build the storyboard (per shot: reference frame, plan, source, credits). Send to the owner; stop. Output: `proof/storyboard.jpg`, then his sign-off and the cap.
4. Source assets in order: shoot, license, free source, generate. Output: asset list with source per shot.
5. Quote credits per step, run ONE cheapest probe, read the balance delta, log it. Output: `proof/credit-log.md`.
6. Approve stills before video; batch the rest, stopping at the cap (tell the owner at 80%). Output: clips + updated log.
7. Edit with video-use / ffmpeg-skill; audio first, picture to audio; captions last. Output: `final.mp4`, `proof/probe.json`.
8. Spawn a fresh reviewer with the video-qc-reviewer prompt. Output: `proof/qc-findings.md`; fix every S1/S2, re-review.
9. Hand a draft to the owner (preview link, curled 200/206, no spaces in filename). Any post or client send waits for his OK for that specific send.

## Quality bar + grader
- Pass line: fresh QC reviewer finds zero open S1/S2 on the real export; checked at delivery size and phone size.
- Visual polish against the reference or 3 best real examples in the category: society grade >= 8, no part under 7, by a fresh grader.
- Machine checks: ffprobe matches the spec; loudness measured; captions timed to speech.
- Grader: video-qc-reviewer's fresh subagent (never the builder), plus the grade file attached before the owner sees it.
- Report: credits spent vs cap, QC findings table, and the file link; worst finding first.

## Do / Don't
- Do not generate before the storyboard is signed off; a skipped board cost about 300 credits once. Source: ~/.claude/skills/credit-discipline-for-generation/SKILL.md (Overview, gates).
- Do approve a still (about 2.75 cr) before the image-to-video clip (about 48 cr per 4 s). Source: ~/.claude/skills/credit-discipline-for-generation/SKILL.md (gate 4).
- Don't disguise footage to beat an `ip_detected` refusal; stop and composite locally. Source: ~/.claude/skills/higgsfield-production-routing/SKILL.md (Refusals).
- Do ask for live model ids via `models_explore` and `balance` before multi-step jobs; audio uploads must be MP3. Source: ~/.claude/skills/higgsfield-production-routing/SKILL.md (MCP call patterns).
- Do apply subtitles last in the filter chain and never cut inside a word. Source: ~/.claude/skills/video-use/SKILL.md (Hard Rules 1, 6).
- Don't review your own shot at thumbnail size; use a fresh reviewer and 550 px+ zoom crops of the final file. Source: ~/.claude/skills/video-qc-reviewer/SKILL.md (Protocol, What FAILED).
- Don't overwrite originals; check the export with `check.py --platform` and report measured numbers. Source: ~/.claude/skills/ffmpeg-skill/SKILL.md (Workflow 5-7).
- Don't send, post or spend without the owner's dollar-quoted OK; "send" in a brief is not an OK. Source: LAWS.md (Spend, Branches and shipping).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
