# Studio guild: film and voice creation (brainstorm, #954 UPDATE 1, 12-02)

Drafted on GPT (gpt-run read, gpt-6.2-astra) from our skill files. Each tactic names the skill it comes from. Where a tool is marked "box", it comes from our tool inventory rather than a skill file.

**Goal:** Studio turns a brief into a finished film: voices cleared, captions checked, QC passed. It hands that film to the Social guild as a draft that still needs the owner's approval. Social owns the plan, the approval, the posting and the results.

## Flow
Brief → reference breakdown → storyboard and quote → **the owner signs off** → shoot or generate (credit-capped) → rough edit → voice, with picture locked to the audio → captions → independent QC → handoff to Social. Lock voice timing before the final cut so caption timings follow the real performance. (commercial-production-pipeline, video-qc-reviewer)

## Film tactics
- **Make the storyboard the spending decision.** Sample the reference at 2 fps. Write a `SHOTLIST.md` with timecode, shot size, action and effect for every shot. Pair each reference frame with the planned remake, where the asset comes from, and a credit estimate. Get sign-off on the numbered shots before any spend. (commercial-production-pipeline)
- **Cap the job and pick the model per shot.** Quote the retries, run the cheapest one-shot test, flag at 80% of the cap and stop at the cap. Suggested routing:
  - identity stills: `gpt_image_2_5`
  - talking shots with a voice reference: `seedance_2_5`
  - moving background plates: `kling3_0`

  (credit-discipline-for-generation, higgsfield-production-routing)
- **Review the exported film shot by shot.** A fresh reviewer gets:
  - side-by-side comparisons of the reference and the remake
  - contact sheets with a frame every third frame, labelled with frame number and timecode
  - start, middle and end crops of every changed area

  The reviewer logs each defect with its shot, frame, severity and fix. (commercial-production-pipeline, video-qc-reviewer)
- **Prefer real footage.** Footage we already have gets cut and clipped first, with video-use and openshorts (box). Generation only fills the gaps the storyboard shows.

## Voice tactics
- **Get the owner's consent before any voice is cloned or converted.** (performance-voice-conversion)
- **Pick the method by performance.** Use Seed-VC when the original actor's timing and delivery matter. For new words, generate the sentence in the scene's accent with text-to-speech, then convert it and fit it to the original timing. (performance-voice-conversion)
- **Check talking shots against the finished line.** Measure and correct the gap between mouth and audio. Track the gaze and keep the window closest to the reference head angle, then measure again after any gaze edit. Check caption timing and readability at phone size. (lip-sync-and-gaze-qc, video-qc-reviewer)

## Seats
| Seat | Job | Tools |
|---|---|---|
| Director | Owns the storyboard, resolves notes by shot number, gets the sign-off | commercial-production-pipeline |
| Reference analyst | Pulls frames and writes the timecoded `SHOTLIST.md` | ffmpeg, studio-vfx |
| Generator | Runs the approved test shot, then the batch, inside the cap | Higgsfield MCP; studio MCP `studio_generate_*` plus `studio_wallet`/`studio_spend` to track spend (box) |
| Editor | Cuts real footage, composites in Studio Lab, times the cut to locked audio, writes captions | video-use, ffmpeg, openshorts for long video to shorts (box), studio-vfx |
| Voice lead | Produces dialogue with consent that fits the cut | performance-voice-conversion (Seed-VC, sentence-level text-to-speech) |
| QC reviewer | Fresh eyes: ffprobe, contact sheets and gaze numbers; findings by frame | video-qc-reviewer, lip-sync-and-gaze-qc |
| Producer | Reconciles credits, curls the master link, writes the handoff | commercial-production-pipeline |

## Handoff to Social (proposed contract)
A direct link to the captioned master, plus a `handoff.json` with these fields:

`version`, `master_url`, `duration`, `aspect`, `resolution`, `fps`, `voice_consent_status`, `qc_pass`, `credits_spent`, `publication_approval: "pending"`

Social files it in Posts as a draft. the owner approves that exact version before it posts.

## Gates
- **Before paid generation:** a signed-off storyboard and a hard cap. (credit-discipline-for-generation)
- **Before cloning or converting a voice:** the owner's consent is on file. (performance-voice-conversion)
- **Before handoff:** an independent QC pass on the real export, including caption timing. (video-qc-reviewer)

## n8n map lane (for Harness #970)
`Social.Idea → Studio.Brief → Studio.Storyboard → [GATE the owner sign-off + cap] → Studio.Generate|Shoot → Studio.Edit → Studio.Voice → [GATE consent] → Studio.Captions → Studio.QC → [GATE QC pass] → Social.Posts(draft) → [GATE the owner approve] → Social.Publish → Social.Outcomes → Social.Idea`

## Open questions for the owner
1. Is the owner the only person who signs off storyboards and raises a cap, or does the lead get a standing cap, for example $10 a week?
2. Where is voice consent recorded? We suggest a consent line in `your secrets folder`, without the samples themselves.
3. Should Studio stay a separate tab, or run as a lane inside the Social guild?
