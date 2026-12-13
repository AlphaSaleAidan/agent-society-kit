// Builds council-flow.json (n8n workflow, map v3) from a compact seat list. Run: node gen.mjs
// Columns/rows are absolute grid cells (X by Y px). Each node note: Does / Gets / Passes [/ Playbook] [/ Cannot touch] / Lane.
import { writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const X = 260, Y = 150;
const nodes = [], conns = {};
const at = (c, r) => [Math.round(c * X), Math.round(r * Y)];
let lane = 'seat';   // set before each block; the page colours nodes by it

function seat(name, c, r, does, gets, passes, extra = {}) {
  const { type = 'n8n-nodes-base.noOp', typeVersion = 1, parameters = {}, playbook } = extra;
  const notes = [`Does: ${does}`, `Gets: ${gets}`, `Passes: ${passes}`, playbook && `Playbook: ${playbook}`, `Lane: ${lane}`].filter(Boolean).join('\n');
  nodes.push({ parameters, id: randomUUID(), name, type, typeVersion, position: at(c, r), notes, notesInFlow: false });
  return name;
}
const cond = (left, right, operator) => ({ options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
  conditions: [{ id: randomUUID(), leftValue: `={{ $json.${left} }}`, rightValue: right, operator }], combinator: 'and' });
function check(name, c, r, left, right, does, gets, passes) {   // If node: output 0 = true, 1 = false
  const op = typeof right === 'number' ? { type: 'number', operation: 'gte' } : { type: 'boolean', operation: 'true', singleValue: true };
  return seat(name, c, r, does, gets, passes, { type: 'n8n-nodes-base.if', typeVersion: 2.2, parameters: { conditions: cond(left, right, op), options: {} } });
}
function switcher(name, c, r, field, keys, does, gets, passes) {   // Switch node, one named output per key
  return seat(name, c, r, does, gets, passes, { type: 'n8n-nodes-base.switch', typeVersion: 3.2, parameters: {
    rules: { values: keys.map(k => ({ conditions: cond(field, k, { type: 'string', operation: 'equals' }), renameOutput: true, outputKey: k })) }, options: {} } });
}
function trigger(name, c, r, every, does, passes) {
  const iv = { 'every 5 min': { field: 'minutes', minutesInterval: 5 }, hourly: { field: 'hours' }, weekly: { field: 'weeks' }, daily: { field: 'days' } }[every];
  return seat(name, c, r, does, every, passes, { type: 'n8n-nodes-base.scheduleTrigger', typeVersion: 1.2, parameters: { rule: { interval: [iv] } } });
}
const wait = (name, c, r, does, gets, passes) => seat(name, c, r, does, gets, passes,
  { type: 'n8n-nodes-base.wait', typeVersion: 1.1, parameters: { amount: 1, unit: 'hours' } });
function edge(from, to, out = 0) {
  conns[from] ??= { main: [] };
  const m = conns[from].main;
  while (m.length <= out) m.push([]);
  m[out].push({ node: to, type: 'main', index: 0 });
}
const chain = (...ns) => ns.slice(1).forEach((n, i) => edge(ns[i], n));
const sticky = (content, c, r, w, h, color) => nodes.push({ parameters: { content, width: Math.round(w * X), height: Math.round(h * Y), color },
  id: randomUUID(), name: 'Note ' + nodes.length, type: 'n8n-nodes-base.stickyNote', typeVersion: 1, position: [c * X - 60, Math.round(r * Y - 90)] });

// ================= Spine: ask to live (row 0) =================
const ask = seat('Owner asks', 0, 0, 'starts a job from the owner\'s words', 'a message (terminal, chat, mail)', 'the raw ask', { type: 'n8n-nodes-base.manualTrigger' });
const intake = seat('Intake Clerk', 1, 0, 'turns every incoming message into a clean order with the owner\'s exact words; checks freshness (source read < 1 h) before any ask', 'the raw ask', 'one clean order on the ledger');
const leader = seat('Leader', 2, 0, 'the one locked leader; owns the order and routes it', 'clean order, Architect proposals, escalations', 'the order to Researcher and MD Writer');
const research = seat('Researcher', 3, 0, 'graded research with sources; anti-lazy questionnaire; caches one answer per question', 'the order\'s open questions', 'sourced facts + "looked for, didn\'t find" to MD Writer');
const md = seat('MD Writer', 4, 0, 'writes the plan MD and the runnable acceptance test first, then splits the job into small tasks and attaches the job type\'s playbook', 'order + facts + Specialist advice', 'small tasks, each with a proof check and a playbook');
const spec = seat('Specialist', 5, 0, 'picks model + technique per task from the model map; reads the guild leaderboard', 'small tasks (or a failed grade / stuck tab)', 'each task tagged with job type, model and guild');
const highValue = check('High-value task?', 6, 0, 'highValue', true, 'gate on task value', 'a tagged task', 'true: Competition. false: one guild agent');
const router = switcher('Guild by job type', 7, 0, 'jobType', ['Website', 'Tool', 'SEO', 'Design / UI', 'Video', 'Phone / Vapi', 'Data', 'Rust', 'Social'],
  'sends each task to the lane or guild built for that job type', 'tagged tasks', 'the task to one lane or guild agent');
const builders = seat('Builder', 12, 0, 'build the small chunk following its playbook; subagents allowed', 'a task from a guild, or a fix request', 'a small PR + proof to the Grader');
const grader = seat('Grader', 13, 0, 'runs the acceptance test first, then grades blind', 'the PR + proof', 'a score');
const gradeOk = check('Grade 8 or more?', 14, 0, 'grade', 8, 'gate on the grade', 'score', 'true: on to review. false: technique change');
const reviewer = seat('Code Reviewer', 15, 0, 'CodeRabbit-style review of the small PR', 'a PR that passed the grade', 'review verdict + comments');
const reviewOk = check('Review passed?', 16, 0, 'reviewPassed', true, 'gate on the review', 'review verdict', 'true: Sloth audit. false: fix');
const sloth = seat('Sloth Monitor', 17, 0, 'scans the reviewer\'s and builder\'s work for lazy AI: claims with no proof, tests not run, truncated reads, "should work", self-grading', 'the reviewed PR + its report', 'lazy or clean');
const lazy = check('Lazy work found?', 18, 0, 'lazy', true, 'gate on the sloth scan', 'sloth result', 'true: Sheriff arrests. false: Rust');
const rust = seat('Rust Rewriter', 19, 0, 'rewrites every PR in Rust', 'a clean PR (or a slower rewrite)', 'the Rust version to the bench');
const bench = seat('Benchmark', 20, 0, 'bench test old vs Rust version', 'both versions', 'speed + correctness numbers');
const faster = check('Faster and still correct?', 21, 0, 'faster', true, 'gate on the bench', 'bench numbers', 'true: merge. false: back to Rust');
const merge = seat('Safe-PR merge', 22, 0, 'merges to prod with no owner wait, by risk tier, with a second-seat check, daily caps and a digest', 'a benched PR or a hotfix', 'the merge to Release Keeper (and Homeland Security scans it)');
const keeper = seat('Release Keeper', 23, 0, 'canary, real-use test on live, auto-rollback', 'the merged change', 'healthy or broken');
const healthy = check('Healthy on live?', 24, 0, 'healthy', true, 'gate on the live check', 'canary + real-use result', 'true: live. false: roll back');
const live = seat('Live', 25, 0, 'the job is done and proven on live', 'a healthy release', 'the result to Herald and Scribe');
const herald = seat('Herald', 26, -0.8, 'the only seat that sends to people: second-seat check, caps, daily digest', 'live results and any sends', 'messages + the owner\'s daily digest');
const scribe = seat('Scribe', 26, 0.8, 'keeps lessons, decisions, post-mortems and handoffs so nothing is lost on restart', 'every finished job, arrest and exception', 'the lesson / decision files');
chain(ask, intake, leader, research, md, spec, highValue); edge(highValue, router, 1);
chain(builders, grader, gradeOk); edge(gradeOk, reviewer, 0);
chain(reviewer, reviewOk); edge(reviewOk, sloth, 0); edge(reviewOk, builders, 1);
chain(sloth, lazy); edge(lazy, rust, 1); chain(rust, bench, faster); edge(faster, merge, 0); edge(faster, rust, 1);
chain(merge, keeper, healthy); edge(healthy, live, 0); edge(live, herald); edge(live, scribe);

// ================= Core guilds (router outputs 2-7) =================
lane = 'guild';
[
  ['SEO guild', 'audits, schema, content briefs, rank checks', 'crawl audit -> keyword + intent map -> brief -> on-page + schema -> rank/CWV check'],
  ['Design / UI guild', 'brand palette from config, layout, motion, screenshots at real sizes', 'real brand tokens -> structure first -> motion pass -> 390 + 1440 screenshots -> grade-clean'],
  ['Video guild', 'storyboard first, generation + timeline edits, frame QC', 'storyboard sign-off -> credit quote -> generate -> edit on timeline -> frame QC'],
  ['Phone / Vapi guild', 'voice agents, prompts, call simulations', 'prompt -> tools -> simulation suite -> test call -> transcript grade'],
  ['Data guild', 'pipelines, numbers traceable to source', 'read real rows -> pipeline -> sample-check vs source -> every number cited'],
  ['Rust guild', 'hot-path rewrites and benchmarks', 'profile -> rewrite hot path -> same tests pass -> benchmark'],
].forEach(([n, d, pb], i) => { seat(n, 10, i - 2.5, d, 'one task of its job type', 'built work to the Builder', { playbook: pb }); edge(router, n, i + 2); edge(n, builders); });

// ================= Website lane (router output 0) =================
lane = 'website';
const webPb = seat('Website playbook', 8, -5, 'fixes the path every website job follows so no step is skipped', 'a Website task', 'the task + its step list to the site-type switch',
  { playbook: 'direction -> real brand palette -> assets -> build (React/Vite/Tailwind) -> real-use test -> grade-clean >= 8 -> preview link -> merge' });
const webType = switcher('Website type?', 9, -5, 'siteType', ['Marketing site', 'Ecommerce', 'Web app', 'Landing + CRO'], 'picks the website guild for this kind of site', 'a website task', 'the task to one website guild');
[
  ['Marketing site guild', 'multi-page brand sites that do not read as AI-made', 'website-build recipe: direction -> assets -> sections -> motion -> SEO basics'],
  ['Ecommerce guild', 'stores: catalog, cart, checkout, shipping', 'catalog data -> product pages -> cart -> test-mode checkout -> order email check'],
  ['Web app guild', 'apps with login, data and dashboards', 'data model -> auth -> screens -> real-shaped data -> real-use on every control'],
  ['Landing + CRO guild', 'one-page offers and conversion tests', 'offer + copy -> page -> analytics events -> A/B plan'],
].forEach(([n, d, pb], i) => { seat(n, 10, i - 6.5, d, 'one website task', 'the built site to the website test', { playbook: pb }); edge(webType, n, i); });
const webTest = seat('Website real-use test', 11, -5, 'clicks every control on the preview with real-shaped data; fails on crashes, dead links, stale data', 'a built site', 'a passing preview to the Builder for the PR');
edge(router, webPb, 0); edge(webPb, webType); ['Marketing site guild', 'Ecommerce guild', 'Web app guild', 'Landing + CRO guild'].forEach(n => edge(n, webTest)); edge(webTest, builders);

// ================= Tool lane (router output 1) =================
lane = 'tool';
const toolPb = seat('Tool playbook', 8, 5.5, 'fixes the path every tool job follows', 'a Tool task', 'the task + its step list to the tool-type switch',
  { playbook: 'spec + acceptance test -> build -> smoke test -> README with one example -> secret scan -> merge' });
const toolType = switcher('Tool type?', 9, 5.5, 'toolType', ['MCP server', 'CLI / script', 'Browser automation', 'n8n automation'], 'picks the tool guild for this kind of tool', 'a tool task', 'the task to one tool guild');
[
  ['MCP server guild', 'MCP servers our agents call', 'tool list + schemas -> server -> test client call -> register'],
  ['CLI / script guild', 'command-line tools and box scripts', 'usage line -> script -> self-check test -> install path'],
  ['Browser automation guild', 'scrapers and site-driving bots', 'target pages -> selectors -> run headless -> rate limits + robots'],
  ['n8n automation guild', 'n8n workflows for repeat business tasks', 'trigger -> nodes -> error branch -> pinned-data test -> publish'],
].forEach(([n, d, pb], i) => { seat(n, 10, i + 4, d, 'one tool task', 'the built tool to the smoke test', { playbook: pb }); edge(toolType, n, i); });
const toolTest = seat('Tool smoke test', 11, 5.5, 'runs the tool once end to end on real input and checks its output', 'a built tool', 'a working tool to the Builder for the PR');
edge(router, toolPb, 1); edge(toolPb, toolType); ['MCP server guild', 'CLI / script guild', 'Browser automation guild', 'n8n automation guild'].forEach(n => edge(n, toolTest)); edge(toolTest, builders);

// ================= Competition =================
lane = 'seat';
const compete = seat('Competition', 7, 3, 'for high-value tasks 2-3 guild agents build the same task in parallel', 'a high-value task', '2-3 entries to the blind grade');
const blind = seat('Blind grade, pick winner', 12, 3, 'grades the entries blind (no builder names); the winner moves on', '2-3 entries', 'the winner to the grade gate; every score to the leaderboard');
const board = seat('Guild leaderboard', 12, 4.6, 'keeps win rates per guild agent, model and job type', 'blind-grade scores', 'rankings the Specialist reads when assigning');
edge(highValue, compete, 0); chain(compete, blind); edge(blind, gradeOk); edge(blind, board); edge(board, spec);

// ================= Exceptions: the reliable paths when a job changes mid-flight =================
lane = 'exception';
const event = seat('Mid-job event', 13, -5.5, 'anything that changes a job already in flight', 'a new message, a third-party block, a usage alert or a prod alarm', 'the event to the exception switch', { type: 'n8n-nodes-base.manualTrigger' });
const exType = switcher('Exception type?', 14, -5.5, 'exception', ['Scope change', 'Client feedback', 'Blocked on 3rd party', 'Hotfix', 'Usage pause', 'Prod broken'],
  'sends each exception down its fixed path, so a change never derails the job silently', 'a mid-job event', 'the event to one exception path');
const replan = seat('Re-plan (scope change)', 15.5, -8, 'MD Writer rewrites the plan and its tests; finished tasks stay, changed ones reopen', 'a scope change in the owner\'s words', 'the new plan to the MD Writer');
const fbTasks = seat('Feedback to fix tasks', 15.5, -7, 'turns client feedback into small fix tasks, each quoting the client\'s words', 'client feedback', 'fix tasks to the Specialist');
const park = wait('Park + chase 3rd party', 15.5, -6, 'parks the task, chases the vendor/processor on a timer; other tasks keep moving', 'a blocked task', 'the task back when the timer fires');
const unblocked = check('Unblocked?', 16.5, -6, 'unblocked', true, 'gate on the third party', 'the chase result', 'true: back to the Builder. false: Leader escalates');
const hotfix = seat('Hotfix build', 15.5, -5, 'smallest possible fix for a live break; skips Competition and Rust', 'a prod break, a rollback or a critical breach', 'a hotfix PR to the fast check');
const fastCheck = seat('Fast grade + review', 16.5, -5, 'acceptance test + one reviewer, minutes not hours', 'a hotfix PR', 'the hotfix to Safe-PR merge; a backfill task');
const backfill = seat('Backfill full path', 17.5, -5, 'reopens the hotfix as a normal task so it gets the full grade, Rust and review later', 'a shipped hotfix', 'a normal task to the MD Writer');
const pause = seat('Pause queue (usage)', 15.5, -4, 'stops starting new tasks when usage passes 90%; running tasks finish', 'a usage alert', 'the paused queue to the wait');
const resume = wait('Wait for usage reset', 16.5, -4, 'waits for the weekly reset or the owner\'s go', 'a paused queue', 'the queue back to the Leader');
const technique = seat('Technique change (failed grade)', 14, 2.2, 'after a failed grade the Specialist must change the model, technique or split, never just repeat', 'grade < 8 + grader\'s FIX FIRST', 'a new plan for the task back to the Specialist');
const rollback = seat('Auto-rollback', 24, 2.2, 'reverts the merge and sends the break to the hotfix lane', 'a broken live check or a prod alarm', 'the failure to Hotfix build');
edge(event, exType); [replan, fbTasks, park, hotfix, pause, rollback].forEach((n, i) => edge(exType, n, i));
edge(replan, md); edge(fbTasks, spec); chain(park, unblocked); edge(unblocked, builders, 0); edge(unblocked, leader, 1);
chain(hotfix, fastCheck); edge(fastCheck, merge); edge(fastCheck, backfill); edge(backfill, md);
chain(pause, resume); edge(resume, leader);
edge(gradeOk, technique, 1); edge(technique, spec); edge(healthy, rollback, 1); edge(rollback, hotfix);

// ================= Law lane =================
lane = 'law';
const sheriff = seat('Sheriff', 18, 4, 'enforces the laws on every edge; arrests a failing agent (stop + charge file); writes a new law + hook when a new crime appears', 'lazy work, overspend, stuck tabs, security breaks, any broken law', 'an arrest');
const appeal = check('Agent appeals?', 19, 4, 'appealed', true, 'gate on appeal', 'the arrest', 'true: Judge. false: jail');
const judge = seat('Judge', 20, 3, 'hears appeals on the Sheriff\'s arrests', 'the charge + evidence', 'upheld or overturned');
const jail = seat('Jail + replace agent', 21, 4, 'jails the agent in the world; builds a replacement made to avoid the same arrest; repeat offender seat gets reworked', 'an upheld arrest', 'the task back to the Builder with the new law');
const laws = seat('Law book', 18, 5.6, 'every law and charge; each law is also a hook or test', 'new laws from the Sheriff', 'rules every seat runs under');
edge(lazy, sheriff, 0); chain(sheriff, appeal); edge(appeal, judge, 0); edge(appeal, jail, 1); chain(judge, jail, builders); edge(sheriff, laws);

// ================= Watchers =================
lane = 'seat';
const tick = trigger('Every 5 min', 8, -12.5, 'every 5 min', 'wakes the Monitor', 'a tick');
const monitor = seat('Monitor', 9, -12.5, 'checks tabs alive, load, finishing, right skills, best technique', 'tab heartbeats + box load', 'problems found');
const stuck = check('Tab stuck or overloaded?', 10, -12.5, 'problem', true, 'gate on tab health', 'Monitor findings', 'true: Specialist reassigns + Sheriff told');
chain(tick, monitor, stuck); edge(stuck, spec, 0); edge(stuck, sheriff, 0);
const hourly = trigger('Hourly spend count', 13, -12.5, 'hourly', 'wakes the Treasurer', 'a tick');
const treasurer = seat('Treasurer', 14, -12.5, 'counts spend vs revenue and caps per tool', 'usage + Stripe numbers', 'spend report to Architect; overspend to Sheriff; usage alert to the exception lane');
const over = check('Over a cap?', 15, -12.5, 'overCap', true, 'overspending is a crime', 'spend report', 'true: Sheriff arrests + usage pause');
chain(hourly, treasurer, over); edge(over, sheriff, 0); edge(over, pause, 0);
const daily = trigger('Daily', 0, -12.5, 'daily', 'wakes the Architect', 'a tick');
const architect = seat('Architect', 1, -12.5, 'above the council, no body; builds the world; wealth = real revenue + $25/wk; steers through the council as his apostles; challenges the owner with evidence', 'Treasurer numbers + ledger', 'business ideas and challenges to the Leader');
chain(daily, architect, leader); edge(treasurer, architect);

// ================= RSI lane =================
lane = 'rsi';
const rsiTick = trigger('Weekly RSI cycle', 12, 8.5, 'weekly', 'wakes the RSI Analyst', 'a tick');
const analyst = seat('RSI Analyst', 13, 8.5, 'reads metrics, leaderboard, charges, post-mortems and Intel finds; picks the weakest spot in the harness', 'leaderboard, charges, Scribe post-mortems, Treasurer numbers, Intel tools', 'one upgrade proposal');
const engineer = seat('RSI Engineer', 14, 8.5, 'builds the upgrade on a branch of the harness', 'the upgrade proposal', 'a harness branch to the Examiner');
nodes.at(-1).notes += '\nCannot touch: Law book, Sheriff, Judge, Grader, RSI Examiner';
const examiner = seat('RSI Examiner', 15, 8.5, 'runs the frozen benchmark A/B (current harness vs branch); independent, never builds or proposes', 'the harness branch', 'A/B scores');
const better = check('Better on frozen benchmark?', 16, 8.5, 'better', true, 'gate on the A/B', 'A/B scores', 'true: review + merge. false: discard');
const hreview = seat('Harness review + merge', 17, 8.5, 'the upgrade goes through Code Reviewer, Sloth scan and Safe-PR merge like any PR', 'a winning branch', 'a merged harness change');
const version = seat('New harness version', 18, 8.5, 'the council runs on the upgraded harness; Scribe logs what changed and why', 'the merged change', 'the new version to every seat');
const discard = seat('Discard upgrade', 17, 10, 'drops the branch and records why it lost', 'a losing branch', 'the result back to the Analyst');
chain(rsiTick, analyst, engineer, examiner, better); edge(better, hreview, 0); edge(better, discard, 1); chain(hreview, version); edge(discard, analyst);
[board, sheriff, scribe, treasurer].forEach(n => edge(n, analyst));

// ================= Intelligence Agency (under RSI, UPDATE 4) =================
lane = 'intel';
const intelTick = trigger('Daily tool scan', 12, 13, 'daily', 'wakes the Tool Scout', 'a tick');
const scout = seat('Intel: Tool Scout', 13, 13, 'monitors new tools, model releases, repos and changelogs; looks for tools worth integrating', 'GitHub, release notes, research feeds', 'a short list with sources');
const worth = check('Worth integrating?', 14, 13, 'worth', true, 'gate on fit + evidence (benchmarks, adoption, licence)', 'the short list', 'true: Tool Lab. false: logged by the Scribe');
const lab = seat('Intel: Tool Lab', 15, 13, 'builds or wraps the tool for the society\'s stack; also develops new tools we need', 'a tool worth integrating', 'an integration proposal to the RSI Analyst; the tool to the impressiveness check');
const impressive = check('Blind grade 9 or more?', 16, 13, 'grade', 9, 'blind grade by the Grader; the Lab never grades its own tool', 'the built tool', 'true: publish gate. false: internal use only');
const pubGate = seat('Publish gate (Examiner + Sheriff)', 17, 13, 'auto, no per-tool OK: the RSI Examiner proves the tool works on a clean run, the Sheriff scans for secrets and private data; both must pass', 'a tool graded 9+', 'a cleared tool to publish; a failed scan goes to the Sheriff');
const post = seat('Post to the owner\'s GitHub', 18, 13, 'publishes the tool on the owner\'s GitHub', 'an approved tool', 'the public link to the Herald digest');
chain(intelTick, scout, worth); edge(worth, lab, 0); edge(lab, analyst); edge(lab, impressive); edge(impressive, pubGate, 0); chain(pubGate, post);

// ================= Homeland Security =================
lane = 'security';
const hsTick = trigger('Nightly red-team run', 20, 9, 'daily', 'wakes Homeland Security (also runs on every merge)', 'a tick');
const hs = seat('Homeland Security', 21, 9, 'red-team agent: probes the society\'s apps, keys, tunnels and agents for breaches and holes', 'every merge + a nightly run', 'findings with proof');
const breach = check('Breach or hole found?', 22, 9, 'found', true, 'gate on findings', 'red-team findings', 'true: severity switch. false: clean report to the Scribe');
const severity = switcher('Severity?', 23, 9, 'severity', ['Critical', 'Normal', 'Agent caused it'], 'routes a finding by how bad it is', 'a finding', 'critical: lock down. normal: fix task. agent-caused: Sheriff');
const lockdown = seat('Lock down + hotfix', 24, 8, 'pauses merges on the hit system; key rotation goes to the owner; the fix goes to the hotfix lane', 'a critical finding', 'a hotfix task');
const secFix = seat('Security fix task', 24, 9.5, 'a normal task with the finding as its acceptance test', 'a normal finding', 'a task to the MD Writer');
edge(merge, hs); chain(hsTick, hs, breach); edge(breach, severity, 0);
edge(severity, lockdown, 0); edge(severity, secFix, 1); edge(severity, sheriff, 2); edge(lockdown, hotfix); edge(secFix, md);

// ================= Social guild lane =================
lane = 'social';
const socPb = seat('Social playbook', 8, 9.5, 'fixes the path every social job follows: nothing posts without the owner\'s approve tap', 'a Social task', 'the task + its step list to the screen switch',
  { playbook: 'skills draft -> Posts queue (draft) -> the owner approves on the phone page -> Herald publishes via the posting service -> Outcomes read back -> weekly what-worked' });
const socType = switcher('Social screen?', 9, 9.5, 'socialScreen', ['Connect', 'Posts', 'Outcomes', 'Campaigns', 'Skills'], 'picks the Social screen this task belongs to', 'a social task', 'the task to one Social seat');
const socConnect = seat('Social: Connect', 10, 8.5, 'one card per network (Instagram, TikTok now; YouTube, Facebook, X, LinkedIn later) via the posting service\'s connect links; never stores passwords', 'a connect task', 'connected accounts to Posts');
const socSkills = seat('Social: Skills', 10, 12.5, 'runs social, ad-creative, copywriting, video-use, hyperframes, openshorts; results land on Posts as drafts', 'a skill run', 'drafts to Posts');
const socPosts = seat('Social: Posts', 10, 9.5, 'queue, calendar and composer; every post stays a draft until the owner approves', 'drafts from Skills, connected accounts', 'a draft to the approval gate');
const socApproved = check('Owner approved post?', 11, 9.5, 'approved', true, 'gate: one-tap approve on the phone page', 'a draft', 'true: Herald publishes. false: back to Posts');
const socOutcomes = seat('Social: Outcomes', 10, 10.5, 'views, reach, likes, follows per network; 30-day trend; top and bottom 3; weekly what-worked', 'published posts + posting-service analytics', 'what-worked to the Scribe and RSI Analyst');
const socCampaigns = seat('Social: Campaigns', 10, 11.5, 'goal, dates, posts, results; organic $0; paid ads need a dollar OK each', 'a campaign task', 'campaign posts to Posts; paid spend to the Treasurer');
edge(router, socPb, 8); edge(socPb, socType);
[socConnect, socPosts, socOutcomes, socCampaigns, socSkills].forEach((n, i) => edge(socType, n, i));
edge(socConnect, socPosts); edge(socSkills, socPosts); edge(socCampaigns, socPosts); edge(socCampaigns, treasurer);
edge(socPosts, socApproved); edge(socApproved, herald, 0); edge(socApproved, socPosts, 1); edge(herald, socOutcomes);
edge(socOutcomes, scribe); edge(socOutcomes, analyst);

// ================= Lane notes =================
sticky('## Watchers\nRun on a clock, not per job. Monitor watches every tab; Treasurer counts money; Architect steers.', 0, -13.9, 16.6, 2.6, 5);
sticky('## Exceptions: reliable paths when a job changes\nScope change, client feedback, blocked 3rd party, hotfix, usage pause, prod broken. Failed grade -> technique change and rollback -> hotfix sit on the main line.', 13, -9.5, 5.6, 7.2, 4);
sticky('## Website lane\nPlaybook first, then the guild for that kind of site, then a real-use test.', 8, -8, 3.9, 5.6, 7);
sticky('## Tool lane\nPlaybook first, then the guild for that kind of tool, then a smoke test.', 8, 3.4, 3.9, 4.8, 7);
sticky('## Social guild lane (v3)\nConnect, Posts, Outcomes, Campaigns, Skills. Every post is a draft until the owner taps approve; the Herald is the only seat that publishes.', 8, 8.3, 3.9, 5.5, 4);
sticky('## Law lane\nThe Sheriff watches every edge, not only the ones drawn. Each arrest adds a law + hook.', 18, 2.4, 4.4, 3.9, 3);
sticky('## RSI lane (self-improvement)\nAnalyst picks, Engineer builds, Examiner tests. The dashed red line: RSI cannot change the Law book, Sheriff, Judge or the scorer.', 12, 7.2, 7.4, 3.6, 6);
sticky('## Intelligence Agency (under RSI)\nScouts new tools, builds the useful ones, feeds RSI; tools graded 9+ that the Examiner proves and the Sheriff clears go public on the owner\'s GitHub, no per-tool OK.', 12, 11.7, 7.4, 2.7, 6);
sticky('## Homeland Security\nRed-team on every merge and nightly. Critical -> hotfix lane; agent-caused -> Sheriff.', 20, 7.2, 5.6, 3.6, 2);

const wf = { name: 'Agent Society flow: one job from ask to live', nodes, connections: conns, active: false,
  settings: { executionOrder: 'v1' }, pinData: {}, meta: { templateCredsSetupCompleted: true }, id: 'agentsocietyflow', tags: [] };
// self-check: every edge points at a real node, no two nodes share a cell, every switch output is wired
const names = new Set(nodes.map(n => n.name)), cells = new Set();
for (const [f, c] of Object.entries(conns)) { if (!names.has(f)) throw Error('bad source ' + f); c.main.flat().forEach(e => { if (!names.has(e.node)) throw Error('bad target ' + e.node); }); }
for (const n of nodes.filter(n => !n.type.endsWith('stickyNote'))) { const k = n.position.join(); if (cells.has(k)) throw Error('overlap at ' + n.name); cells.add(k); }
for (const n of nodes.filter(n => n.type.endsWith('.switch'))) n.parameters.rules.values.forEach((_, i) => { if (!conns[n.name]?.main[i]?.length) throw Error(`unwired output ${i} on ${n.name}`); });
writeFileSync(new URL('./council-flow.json', import.meta.url), JSON.stringify(wf, null, 2));
console.log(`nodes=${nodes.length} edges=${Object.values(conns).flatMap(c => c.main.flat()).length}`);
