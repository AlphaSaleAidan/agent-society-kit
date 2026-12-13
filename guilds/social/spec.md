# Guild "Social" section: spec (#954, 12-02)

**Recommendation:** Build Social on top of **Post for Me** ($10 a month). It already covers Instagram and TikTok, and it has passed TikTok's audit. Our Instagram connector is already written against it, so the only missing step is creating the account and storing its key. Going direct to the networks only pays off later, and TikTok's rules block a one-person direct app anyway (see row 2).

Sources: every API claim links to the official page in `research-apis.md` (GPT research, 52 of 54 links checked live, two dead links noted below). The facts about the owner's accounts and our existing tools come from the knowledge base and are cited inline.

## 1. Networks the owner uses (from the knowledge base, not guessed)
| Network | Handle | Evidence |
|---|---|---|
| Instagram | @ai.dan_pierce | orders.tsv #180 (10-28); ops data export 11-05 (reports.tsv L2746) |
| TikTok | @aidan.pierce21 | orders.tsv #180 (10-28) |
| YouTube, Facebook Page, X, LinkedIn | none found for the owner personally | did_we/recall 12-02 found no records (researchchem-youtube.env is a client project, not his) |

## 2. How each network connects
| Network | Official route | What it allows | Catch | Source |
|---|---|---|---|---|
| Instagram | Instagram API with Instagram Login (Graph API) | Posts, reels and carousels. Stories need a Business account. Insights include views, reach, likes and follows, kept 90 days. Limit is 100 posts a day. | Needs a Business or Creator account. Standard Access works for an account you own, with no app review. | [publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing), [insights](https://developers.facebook.com/documentation/instagram-platform/insights) |
| TikTok | Content Posting API (Direct Post) plus Display API | Posts video and photos. Can read views, likes, comments, shares and follower count. | Until the app passes TikTok's audit, posts are private (`SELF_ONLY`), and TikTok **rejects apps made only for the developer's own accounts**. A home-made direct app is not viable, so we post through a service that has already passed the audit. | [guidelines](https://developers.tiktok.com/docs/en/content-sharing-guidelines), [direct post](https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post) |
| YouTube (later) | Data API v3 plus Analytics API | Upload videos and Shorts (up to 3 minutes, vertical). Analytics include views, watch time, retention and subscribers. | Since 11-02-2026, unverified projects can post publicly within the default quota of 100 uploads a day. | [revision history](https://developers.google.com/youtube/data/revision_history), [quota](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits) |
| Facebook Page (later) | Pages API | Feed posts, Reels and Stories. Insights are capped at 90 days per query. | Needs a Page. The FAQ that says posting to your own Page is exempt from review returned 404, so that exemption is **unconfirmed**. | [page feed](https://developers.facebook.com/docs/graph-api/reference/page/feed/) |
| X (later) | X API v2 | Posts with media. Metrics cover the last 30 days. | Pay per use: $0.015 per post, so 100 posts cost $1.50. | [pricing](https://docs.x.com/x-api/getting-started/pricing) |
| LinkedIn (later) | Share on LinkedIn | Member posts and post statistics. | Free under the current terms. Analytics need Community Management access. | [share](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin), [terms](https://developer.linkedin.com/legal) |

## 3. What we already have on the box (reuse first)
| Tool | Does | State |
|---|---|---|
| `instagram` MCP (an Instagram connector) | draft, approve, schedule, queue, insights, plus a phone page for one-tap approval | Built, 12/12 tests pass, registered for every session. **Post for Me key never added** (no `your secrets folder`). The browser-robot backend is blocked by an Instagram 429 against this server's IP. |
| Higgsfield `tiktok_*` (connect, prepare_publish, publish_status, accounts, music_trending) | posts to TikTok through Higgsfield | Available. Generation inside Higgsfield costs credits. |
| Higgsfield `meta_ads_*` (connect, read, write) | Meta paid ads: read and write campaigns | Available. This is for paid campaigns only, not organic posts. |
| `openshorts` skill | cuts long video into 9:16 clips with subtitles, publishes to TikTok, Reels and Shorts | Skill installed; needs `OPENSHORTS_API_KEY` (paid). |
| `social`, `ad-creative`, `ads`, `copywriting`, `content-strategy`, `launch`, `video-use`, `hyperframes`, `remotion`, `kinetic-type-physics` skills | drafting, campaigns and video production | Installed; these fill the Skills screen. |

## 4. The five screens
1. **Connect:** one card per network showing its status and route. Connecting goes through Post for Me's connect link (the owner taps it once per network). Guild never stores passwords.
2. **Posts:** queue and calendar plus a composer. **Every post stays a draft until the owner approves it** on the phone page; scheduling and publishing go through Post for Me.
3. **Outcomes:** per-network views, reach, likes and follows, a 30-day trend, and the top and bottom 3 posts. Data comes from Post for Me analytics, with the Instagram and TikTok numbers above as fallback. A weekly review agent writes "what worked".
4. **Campaigns:** a goal, a date range, its posts and its results. Organic campaigns cost $0. Paid campaigns go through Higgsfield `meta_ads_*` and need a dollar OK for each one.
5. **Skills:** the library above. "Run" hands the job to the right agent, and the result lands back on Posts as drafts.

## Production (UPDATE 1): how a post gets made
The **Studio** screen (6th tab) shows the production flow. The Studio guild runs it (see `../studio-guild-1202/brainstorm.md`). Social owns the idea at the start and the approval and posting at the end.

| Stage | Seat | Existing tool on the box | Gate |
|---|---|---|---|
| Idea | Social guild | `social`, `content-strategy` skills; a top post from Outcomes | |
| Script | Copywriter | `copywriting` and `social` (hook formulas) | |
| Storyboard | Director | `commercial-production-pipeline` (SHOTLIST.md, reference breakdown) | **the owner signs off**, and the credit cap is set |
| Shoot / generate | Generator | Real footage first. Higgsfield MCP (`generate_video`/`generate_image`, routed by `higgsfield-production-routing`) or studio MCP (`studio_generate_*`, with spend tracked by `studio_wallet`/`studio_spend`) | **Credits:** stop at the cap (`credit-discipline-for-generation`) |
| Edit | Editor | `video-use` (cut, grade), `ffmpeg-skill`, `openshorts` (long video to 9:16 clips), `studio-vfx` | |
| Voice | Voice lead | `performance-voice-conversion` (Seed-VC); `lip-sync-and-gaze-qc` | **Consent on file** before any cloning |
| Captions | Editor | `video-use` subtitles, `ffmpeg-skill` (max 2 lines, 3-5 words a line) | |
| QC | QC reviewer | `video-qc-reviewer` (contact sheets, frame-by-frame) | **QC pass** on the real export |
| To Posts | Producer | `handoff.json`, which lands in Posts as a draft | **the owner approves** before it posts |

**Cost:** about $0 for real footage. Generated shots cost Higgsfield or studio credits, capped per piece once the storyboard is signed off. The mockup's sample cap is $10 a week. Openshorts needs its own paid key; its price is not checked.

## 5. Cost per month
| Option | $/mo | Covers |
|---|---:|---|
| **Post for Me (pick)** | **10** | Instagram, TikTok, YouTube, Facebook, X, LinkedIn, Pinterest, Bluesky and Threads; unlimited accounts, 1,000 posts, analytics ([pricing](https://www.postforme.dev/pricing), [FAQ](https://www.postforme.dev/faq)) |
| Upload-Post | 24 | 5 profiles; the free tier excludes TikTok ([pricing](https://www.upload-post.com/pricing/)) |
| Ayrshare | 149 | 1 profile ([pricing](https://www.ayrshare.com/pricing/)) |
| Direct APIs | 0 (X about $1.50 per 100 posts) | Our own TikTok app is a dead end (see row 2), and we would have to build and maintain the OAuth for each network |
| Optional extras | OpenShorts key (price not checked); Higgsfield credits per generation; Meta ad spend per campaign | |

## 6. Out of scope for this order
No account was connected and nothing was posted or bought. This is a spec and mockup only (D1).
