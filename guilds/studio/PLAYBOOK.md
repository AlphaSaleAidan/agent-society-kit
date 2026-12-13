# Studio guild playbook

Studio turns a brief into a finished film or still set. It builds the world in three.js first and makes it real with Higgsfield. It hands Social a captioned master that has passed QC; the owner still approves it before anything is posted.

## Plan template
```markdown
# studio: <job>
the owner's ask (verbatim, date): > ...
Goal: <the film the owner sees: length, aspect (9:16 / 16:9 / 1:1), where it posts>
Credit cap: <N Higgsfield credits> (balance at approval <N>) | approved by the owner <date, channel>
Done when:
- [ ] storyboard signed off | proof: storyboard/BOARD.md + panels/*.png + the owner's OK line
- [ ] three.js layout world: every shot's camera, blocking and motion | proof: world/ + frames/<shot>-{key,mid}.png
- [ ] plates + depth per shot | proof: plates/<shot>.png + depth/<shot>.png (or .npy)
- [ ] Higgsfield pass inside the cap | proof: credit-log.md (every job, running total <= cap)
- [ ] voice with consent, cut locked to the audio, captions | proof: consent line + edit/master.mp4 + captions.srt
- [ ] QC pass on the real export | proof: qc/QC.md (findings by frame, all fixed) + ffprobe.txt
- [ ] handoff.json to Social (publication_approval: "pending")
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | `commercial-production-pipeline` | brief -> storyboard -> sign-off -> delivery rules; keeps versions straight |
| 1, 4 | `credit-discipline-for-generation` | storyboard before spend, quote, cheapest probe, credit log, stop at the cap |
| 2 | `papercraft` | three.js pop-up world: `popup-3d` template, scripted camera (`H.setCameraController`, `H.cue`), deterministic `capture.py` frames and clips |
| 2 (alt) | `hyperframes:hyperframes` | HTML/GSAP compositions when the shot is motion graphics or type, not a 3D world |
| 3 | `blender-set-from-storyboard` | when a shot needs a solved camera against a board, continuity checks, or depth exported as .npy |
| 4 | `higgsfield-production-routing` | which model per job: `gpt_image_2_5` edit to turn a layout render into a photoreal frame, `seedance_2_5` / `kling3_0` image-to-video, `ad_multiplier` for green screen |
| 5 | `performance-voice-conversion` | consented voice: sentence-level TTS or Seed-VC conversion, line timing locked before the final cut |
| 5 | `video-use` | cuts, grade, captions with ffmpeg on the box |
| 6 | `video-qc-reviewer`, `lip-sync-and-gaze-qc` | frame-by-frame QC, contact sheets, lip-lag and gaze measured, not eyeballed |

## Protocol
1. **Storyboard and sign-off.** Pull reference frames at 2 fps if there is a reference video. Then write `BOARD.md` with one row per shot: what happens, the camera, the plan (three.js only / three.js + Higgsfield / real footage), and estimated credits. Add the quote: jobs x unit cost, plus 30% for retries, and a hard cap. Send it to the owner. **No paid job before his OK with the cap written down.** Output: BOARD.md, the panels, and his OK line in the plan.
2. **Build the world in three.js.** Start from the papercraft `popup-3d` template with your own `scene.js`, built on the subject's own pieces and palette, never the example countryside. Put one camera per board shot on the camera controller and move it with `H.cue` / `H.fold`. Drive all motion from the fixed clock, so every frame can be reproduced (`restart(); step(T)`). Prove the material on one test card first. Output: `frames/<shot>-key.png` and `-mid.png` for every shot, at the deliverable size (`capture.py --size reel|square|4k`).
3. **Render plates and depth.** Export a sharp plate per shot (no baked blur) plus a depth pass. A headless server can't render WebGL depth, so use Blender's `depth` tool (`blender-set-from-storyboard` step 5) when the shot needs exact depth. Output: plates/ and depth/, one pair per shot.
4. **Make it real with Higgsfield, inside the cap.** Order: `balance`, then `get_workflow_instructions`, then **one** cheapest probe, and read the balance change before any batch. Stills come before video. Use `gpt_image_2_5` edit with the plate as the only reference ("a real photograph... 35 mm... imperfections"), get the still approved, then image-to-video (`seedance_2_5` start image, or `kling3_0` for ambient plates with the camera locked off). Blur by depth afterwards on our own plate, never by prompting for aperture. Log every job the moment it is submitted. At 80% of the cap, tell the owner what's left; stop at the cap. Output: `credit-log.md` plus the downloaded clips with their `ffprobe` output.
5. **Voice, edit, captions.** Record the voice owner's consent before any clone or conversion. Make the line with sentence-level TTS or Seed-VC, lock its timing, then cut picture to it. Mux audio back into silent generations. Captions follow the real performance and must be readable at phone size. Output: `edit/master.mp4` and `captions.srt`.
6. **QC on the real export.** A fresh reviewer who did not build it makes contact sheets, checks zoom crops, and measures lip lag and gaze per talking shot. Every finding is listed by frame and fixed locally (logo swap, a delay with an ease-in, a different gaze window), never by re-rolling the whole clip. Output: `qc/QC.md` with zero open findings.
7. **Hand off.** Write `handoff.json` (version, master_url, duration, aspect, resolution, fps, voice_consent_status, qc_pass, credits_spent, `publication_approval: "pending"`). Social puts it on Posts as a draft, and the owner approves it there.

## Quality bar + grader
- QC pass from `video-qc-reviewer` on the real export (not the timeline), lip lag within 2 frames on every talking shot, and captions in sync.
- `society grade <rubric> <frames, contact sheet> --static`, scoring 8 or higher against the reference the brief names (or the closest papercraft gallery world for a paper look). The rubric includes "reads as filmed, not AI". At most 3 fix rounds, then report the honest score.
- Credits spent are no more than the cap, and the log matches the Higgsfield balance change.

## Do / Don't
- Do get the storyboard signed off and the cap set before any paid job; a "let me try one more variant" after two misses means change the method. (`~/.claude/skills/credit-discipline-for-generation/SKILL.md`, gates 1-2 and red flags)
- Do make stills before video: approve the about-3-credit still before the about-48-credit 4-second clip. (`credit-discipline-for-generation`, gate 4)
- Do use the three.js layout render as the only reference for the photoreal pass. (`~/.claude/skills/higgsfield-production-routing/SKILL.md`, the "photoreal background from a layout render" row)
- Don't prompt aperture or depth of field into a plate; blur by depth afterwards. Don't animate a pre-blurred still, because it freezes. (`higgsfield-production-routing`, "What FAILED")
- Do drive every capture from the fixed clock and seed every random choice, so a frame can be reproduced for QC. (`~/.claude/skills/papercraft/SKILL.md`, section 5 step 6)
- Don't build the world from the papercraft example parts or the gallery palette; design this subject's own pieces. (`papercraft`, section 4 "Write your own pieces" and the section 8 checklist)
- Don't trust audio-referenced lip-sync as delivered: measure it and delay the picture with an ease-in. (`higgsfield-production-routing` "What FAILED"; `~/.claude/skills/lip-sync-and-gaze-qc/SKILL.md` section 1)
- Don't clone or convert anyone's voice without their consent on file. Never generate a real person from a text prompt; edit real photos instead. (`~/.claude/skills/performance-voice-conversion/SKILL.md`; `higgsfield-production-routing` "What FAILED")

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.

## Starting point in this kit
For a three.js scene, start from `templates/construction-3d-route` (scroll-driven route), `templates/papercraft-diorama` (pop-up world) or `templates/threejs-dashboard-bg` (animated background).
