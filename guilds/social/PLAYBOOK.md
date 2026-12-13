# Social guild playbook
Delivers drafted posts, campaigns and what-worked reports for the owner's connected accounts; every post is a draft until the owner approves it, and nothing publishes without that tap.

## Plan template
```markdown
# Plan: <campaign or post batch>
the owner's ask (verbatim): "<paste his words>"
Goal: <one sentence: network, audience, the one action viewers take>
Networks: <Instagram @ai.dan_pierce | TikTok @aidan.pierce21 | others only if connected>
Route: Post for Me (draft in Posts queue). Paid only: Higgsfield meta_ads.
Reference to beat: <3 real top posts in the same niche and network, links>
Rollback: unpublish via Post for Me; drafts are deleted, not edited in place
Posting window and cadence: <days/times from the Social skill cadence table>
Done when:
- [ ] Every post exists as a DRAFT in the Posts queue, none published: proof/queue.json
- [ ] Each caption within platform limits, hook in first 3 seconds / first line: proof/captions.md
- [ ] Any video passed QC (see Video guild) and is 9:16 where needed: proof/qc-findings.md
- [ ] the owner's approve tap recorded per post: proof/approvals.md
- [ ] After publish: Post for Me analytics read back for each post: proof/outcomes.md
Proof paths: <project>/proof/social/
Spend cap: organic $0. Paid (meta_ads) = a separate dollar-quoted OK per campaign; openshorts uses its own paid key, ask first.
Needs the owner's OK: every publish/schedule, every paid campaign, connecting a new network.
```

## Skills (invoke in this order)
| Step | Skill | Why |
|---|---|---|
| 1 | content-strategy | Picks topics and scores ideas (searchable vs shareable); feeds the idea stage. |
| 2 | social | Platform formats, hook formulas, short-form video scripts, scheduling cadence. |
| 3 | copywriting | Tightens captions and CTAs; specific over vague. |
| 4 | openshorts | Cuts long video into 9:16 clips with subtitles when source footage exists. |
| 5 | ad-creative | Paid variations only, and only after a dollar OK; checks Meta character limits. |

## Protocol
1. Plan from the template; read the previous week's what-worked note. Output: `plan.md`.
2. Run content-strategy for the idea list and rank it. Output: `proof/ideas.md`.
3. Script each post with social (hook, body, CTA); copy-edit with copywriting. Output: `proof/captions.md`.
4. If video: hand the idea to the Studio guild (guilds/studio/PLAYBOOK.md: storyboard sign-off and credit cap first; it returns a QC-passed master as a draft); or run openshorts on existing footage after `get_quota`. Output: clips + `proof/qc-findings.md`.
5. Create each post as a draft in the Posts queue through Post for Me. Output: `proof/queue.json` with status "draft".
6. Show drafts on the phone approval page. Wait. Output: `proof/approvals.md` with the owner's approve per post. Anything not approved stays a draft.
7. Herald publishes only approved posts via Post for Me. Output: published URLs, curled 200.
8. Read back analytics per post and write the weekly what-worked (top and bottom 3). Output: `proof/outcomes.md`.
9. Paid: draft ad copy with ad-creative, quote the dollars, wait for the OK, then use `meta_ads`. Output: the owner's reply quoted + campaign id.

## Quality bar + grader
- Pass line: fresh grader >= 8/10 on each caption/clip against 3 real top posts in the same niche; no sample or placeholder text.
- Written captions: regression gate, must beat the previous best post of the same type and not run longer.
- Video: video-qc-reviewer findings with no open S1/S2 at phone size.
- Hard gate: 0 posts published without a recorded approve; 0 links in a draft until curled 200.
- Grader: a fresh subagent given the ask and the spec, not the builder's opinion.
- Report: queue state, approvals, and outcomes together; worst finding first.

## Do / Don't
- Do route every post through Post for Me and keep it a draft until the owner approves on the phone page. Source: guilds/social/spec.md (section 4, Posts).
- Don't build direct network apps now; TikTok Direct Post excludes a tool built only for accounts you manage, and unaudited posts are private-only. Source: guilds/social/research-apis.md (TikTok rows).
- Do treat Higgsfield `meta_ads_*` as paid only; each campaign needs its own dollar OK. Source: guilds/social/spec.md (section 4, Campaigns).
- Do write a hook for the first 3 seconds and avoid slow build-ups. Source: ~/.claude/skills/social/SKILL.md (short-form video, Hook Formulas).
- Do check every ad against platform limits (Meta primary text 125 chars visible, headline 40) before delivery. Source: ~/.claude/skills/ad-creative/SKILL.md (platform limits table).
- Don't leave vague words ("streamline", "optimize", "innovative"); be specific. Source: ~/.claude/skills/copywriting/SKILL.md (Copywriting Principles).
- Do check `get_quota` before big openshorts jobs and work async; the key is paid, so ask the owner first. Source: ~/.claude/skills/openshorts/SKILL.md (The core loop); guilds/social/spec.md (section 5).
- Don't post, send or spend without the owner's OK for that specific action. Source: LAWS.md (Branches and shipping, Spend).

## Skill stewardship hook (the Specialist, research/core-design.md 8b)
- Every task the Specialist assigns to this guild names the skills in the Skills table above.
- On done, put `skills-used.txt` next to the proof: one skill per line, or `skip: <skill> <why>`. A table skill missing with no skip line is flagged to the Sheriff.
- This table is the Specialist's to change: adopted skills are added here, retired ones removed (archive-first), every change logged in the weekly skill report.
