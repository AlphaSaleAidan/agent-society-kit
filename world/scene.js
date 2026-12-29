// The Agent Society: the society's town as a pop-up paper diorama (xikhar/papercraft kit, MIT), with a cloudy heaven
// above it where the man god (the Leader) creates, moves and removes the town's pieces. Layout lives in world.json.
//
// PAPER SPEC
// BRIEF    the council: a leader, 7 guilds and their seats (flow map v3), a god in a cloudy heaven who builds it; civic, calm, daylight
// SUBJECT  a guild town round a plaza; the twist: the god's cloud deck floats above, and pieces fold up where he points
// STOCK    cream cardstock walls, coloured construction-paper roofs, kraft backs; fibre low
// PALETTE  ground #d9d0b0/#cfc49f, plaza #efe3c4, path #f3e8cc, greens #7f9462 #5f7a52, walls #efe2c4, ink #2e2216,
//          guild roofs (world.json), gold #c99a3a, cloud #f6f1e6/#dfe6ee, shadow tint #8a5a32
// LIGHT    warm key from the left 55 deg up, fill 1/4, warm amber shadows
// LENS     fov ~28, pitch 48 over the town; heaven: camera high behind the god, pitch ~57, softer blur
// LIFE     cloud shadows drifting from heaven, cream doves crossing, autumn leaves from the trees, gold motes over the
//          plaza, a gold paper burst where the god creates
// LAYOUT   plaza in the middle, halls round it, seats as figures in front of their hall, paths from the plaza, a ring of trees
// MOTION   rise on hinges in flat-stack order; a new piece folds up where the god's star lands; seats hop when their job moves
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { createHitogami, createHeaven, createRoam } from './hitogami.js';
import { loadBake, packBake } from './bake.js';
import { compassHall } from './compass-hall.js';
import { ticklerHall } from './tickler-hall.js';
import { slateStudio } from './slate-studio.js';
import { addGuildSortingDesk } from './guild-sorting-desk.js';
import { addBrowserHerbarium } from './browser-herbarium.js';
import { addSpecimenCrest } from './specimen-crest.js';
import { addSeedHatch } from './seed-hatch.js';
import { addStockPod } from './stock-pod.js';
import { addParcelPlaybook } from './parcel-playbook.js';
import { shuttlePath, shuttlePathPrinter } from './shuttle-path.js';
import { addKeyBench } from './key-bench.js';
import { bindersWalk, bindersWalkPrinter } from './binders-walk.js';
import { addEditionStall } from './edition-stall.js';
import { addSeedConcertina } from './seed-concertina.js';
import { addToolFieldGuide } from './tool-field-guide.js';
import { receiptWalk, receiptWalkPrinter } from './receipt-walk.js';
import { addCoinHourglass } from './coin-hourglass.js';
import { addCuckooClock } from './cuckoo-clock.js';
import { addMergeDrawbridge } from './merge-drawbridge.js';
import { addVerifiedPennant } from './verified-pennant.js';
import { addClaimPocket } from './claim-pocket.js';
import { addClaimDividers } from './claim-dividers.js';
import { addEventDrum } from './event-drum.js';
import { addLatchWorks } from './latch-works.js';
import { addLockdownCrossing } from './lockdown-crossing.js';
import { addReplacementTailor } from './replacement-tailor.js';
import { addFittingPattern } from './fitting-pattern.js';
import { addSunriseTheatre } from './sunrise-theatre.js';
import { addHarnessPass } from './harness-pass.js';
import { addHarnessRegister } from './harness-register.js';
import { addWeekFan } from './week-fan.js';
import { addDarningLoom } from './darning-loom.js';
import { addRewriteCase } from './rewrite-case.js';
import { addPennyTest } from './penny-test.js';
import { addOrderLoom } from './order-loom.js';
import { addSeedPacketTray } from './seed-packet-tray.js';
import { addDawnWatch } from './dawn-watch.js';
import { addResetRoom } from './reset-room.js';
import { addCrankTheatre } from './crank-theatre.js';
import { addFlightBrief } from './flight-brief.js';
import { addStoryboardCounter } from './storyboard-counter.js';
import { addStoryboardQuote } from './storyboard-quote.js';
import { addFramingCamera } from './framing-camera.js';
import { addLoftCrop } from './loft-crop.js';
import { addCapDial } from './cap-dial.js';
import { addSpliceBooth } from './splice-booth.js';
import { addCaptionLeaves } from './caption-leaves.js';
import { addContactViewer } from './contact-viewer.js';
import { addGazeRetake } from './gaze-retake.js';
import { plateRoad, plateRoadPrinter } from './plate-road.js';
import { addDepthTheatre } from './depth-theatre.js';
import { addTheatreKite } from './theatre-kite.js';
import { canaryWalk, canaryWalkPrinter } from './canary-walk.js';
import { workprintWalk, workprintPrinter } from './workprint-walk.js';
import { sheriffCourt } from './sheriff-court.js';
import { addLawLectern } from './law-lectern.js';
import { addSealSampler } from './seal-sampler.js';
import { proofBook } from './proof-book.js';
import { addArchitectEasel } from './architect-easel.js';
import { addPassingBay } from './passing-bay.js';
import { addChargeFile } from './charge-file.js';
import { addWatchLantern } from './watch-lantern.js';
import { addWatchBelfry } from './watch-belfry.js';
import { addPairingWheel } from './pairing-wheel.js';
import { addFinchSample } from './finch-sample.js';
import { addPigeonPost } from './pigeon-post.js';
import { addHandoffFeather } from './handoff-feathers.js';
import { addWaybillOffice } from './waybill-office.js';
import { addProofFolio } from './proof-folio.js';
import { addProofGauge } from './proof-gauge.js';
import { addCheckTicketBook } from './check-ticket-book.js';
import { addAnswerCard } from './answer-card.js';
import { addProofTray, updateWaitingProofs } from './proof-tray.js';
import { seedLetterWalk, seedLetterPrinter } from './seed-letter-walk.js';
import { addSeedProofPress } from './seed-proof-press.js';
import { addApprovalLoft } from './approval-loft.js';
import { socialPress } from './social-press.js';
import { addCallingCardCase } from './calling-card-case.js';
import { addCampaignPacket } from './campaign-packet.js';
import { audienceRoad, audienceRoadPrinter } from './audience-road.js';
import { addAudienceBooth } from './audience-booth.js';
import { addAudiencePortraits } from './audience-portraits.js';
import { addDraftCalendar } from './draft-calendar.js';
import { addDraftWindow } from './draft-window.js';
import { toolTote } from './tool-tote.js';
import { browserHall } from './browser-hall.js';
import { addBinderyFolio } from './bindery-folio.js';
import { binderyBookmark } from './bindery-bookmarks.js';
import { addBranchArchive } from './branch-archive.js';
import { addTrialPunches } from './trial-punches.js';
import { addProfileWorks } from './profile-works.js';
import { addMatchMoths } from './match-moths.js';
import { addTrialBalance } from './trial-balance.js';
import { addWingbeatDrum } from './wingbeat-drum.js';
import { addDrumDove } from './drum-dove.js';
import { addLendingLibrary } from './lending-library.js';
import { addFoldAtlas } from './fold-atlas.js';
import { addTownBirds } from './town-birds.js';
import { addTicketOffice } from './ticket-office.js';
import { addFairgoers } from './fairgoers.js';
import { addParcelShop } from './parcel-shop.js';
import { addTrackingCounter } from './tracking-counter.js';
import { addFeedbackEnvelope } from './feedback-envelope.js';
import { addCartReceipt } from './cart-receipt.js';
import { entryPost, entryPostPrinter } from './entry-post.js';
import { verdictWalk, verdictWalkPrinter } from './verdict-walk.js';
import { addScoreRibbons } from './score-ribbons.js';
import { addRibbonVane } from './ribbon-vane.js';
import { addBridgeWorkshop } from './bridge-workshop.js';
import { addBlindJudging } from './blind-judging.js';
import { parcelRoad, parcelRoadPrinter } from './parcel-road.js';
import { sampleHall } from './sample-hall.js';
import { addPhoneExchange } from './phone-exchange.js';
import { addExchangeTable } from './exchange-table.js';
import { addCallDrum } from './call-drum.js';
import { addRankFile } from './rank-file.js';
import { addRankSight } from './rank-sight.js';
import { addForwardingTickets } from './forwarding-tickets.js';
import { backfillWalk, backfillWalkPrinter } from './backfill-walk.js';
import { addBackfillDocket } from './backfill-docket.js';
import { addTurnTicket } from './turn-ticket.js';
import { addLampMender } from './lamp-mender.js';
import { addLampRays } from './lamp-rays.js';
import { lampProofLane, lampProofPrinter } from './lamp-proof-lane.js';
import { repairRoad, repairRoadPrinter } from './repair-road.js';
import { addRollbackWheel } from './rollback-wheel.js';
import { addSwatchTable } from './swatch-table.js';
import { addKingfisherProof } from './kingfisher-proof.js';
import { addReceiptAbacus } from './receipt-abacus.js';
import { addReceiptCarbon } from './receipt-carbon.js';
import { addParcelShopProof } from './parcel-shop-proof.js';
import { addIntakeCounter } from './intake-counter.js';
import { addIntakeDocket } from './intake-docket.js';
import { addIntakePocket } from './intake-pocket.js';
import { addLampCopybook } from './lamp-copybook.js';
import { addAskTypewriter } from './owner-typewriter.js';
import { carbonWalk, carbonWalkPrinter } from './carbon-walk.js';
import { addSourceCatalogue } from './source-catalogue.js';
import { citationWalk, citationWalkPrinter } from './citation-walk.js';
import { briefRoad, printBriefRoad, parkBriefCart } from './brief-road.js';
import { proofLane, proofLanePrinter } from './proof-lane.js';
import { addHeraldWindow } from './herald-window.js';
import { addDispatchSeal } from './dispatch-seal.js';
import { addReplyDial, waitingForOwner } from './reply-dial.js';
import { replyPost, replyPostPrinter } from './reply-post.js';
import { addReplyIndex } from './reply-index.js';
import { addReplyThumbTab } from './reply-thumb-tab.js';
import { addReplyEnvelope } from './reply-envelope.js';
import { addReplyTickets } from './reply-tickets.js';
import { addCountingHouse } from './counting-house.js';
import { addBuilderBench } from './builder-bench.js';
import { addBuilderFlags } from './builder-flags.js';
import { addBenchTicket } from './bench-ticket.js';
import { addPlanDesk } from './plan-desk.js';
import { addBellFoldout } from './bell-foldout.js';
import { addPlanCounter } from './plan-counter.js';
import { planLane, planLanePrinter } from './plan-lane.js';
import { addWitnessTicket } from './witness-ticket.js';
import { addAppealsCounter } from './appeals-counter.js';
import { addAppealDocket } from './appeal-docket.js';
import { addToolProofPress } from './tool-proof-press.js';
import { addScoutObservatory } from './scout-observatory.js';
import { addScoutOwl } from './scout-owl.js';
import { sampleTagRoad, sampleTagRoadPrinter } from './sample-tag-road.js';
import { sampleParcelRoad, sampleParcelPrinter } from './sample-parcel-road.js';
import { addToolLabPocket } from './tool-lab-pocket.js';
import { addCommaBook } from './comma-book.js';
import { addPublishSeal } from './publish-seal.js';
import { addReviewDesk } from './review-desk.js';
import { addBellProof } from './bell-proof.js';
import { addScribeInkwell } from './scribe-inkwell.js';
import { addCanaryHandoff } from './canary-handoff.js';
import { lessonWalk, lessonWalkPrinter } from './lesson-walk.js';
import { addCanaryLoft } from './canary-loft.js';
import { addCanaryLatch } from './canary-latch.js';
import { addLiveBell } from './live-bell.js';
import { roostAtBell } from './belfry-bat.js';
import { addChaseClock } from './chase-clock.js';
import { addChaseDrum } from './chase-drum.js';
import { addSignalBox } from './signal-box.js';
import { addWatchShutters } from './watch-shutters.js';
import { addIntakeAddressFlap } from './intake-address-flap.js';
import { addBellWitness } from './bell-witness.js';
import { queueWalk, queueWalkPrinter } from './queue-walk.js';
import { addUsageGate } from './usage-gate.js';
import { addLineReader } from './line-reader.js';
import { addLineLeaves } from './line-leaves.js';
import { addCartSpan } from './cart-span.js';
import { addRevisionBindery } from './revision-bindery.js';
import { addTimingBench } from './timing-bench.js';
import { docketRoad, docketRoadPrinter } from './docket-road.js';
import { typeWalk, typeWalkPrinter } from './type-walk.js';
import { addTimingSlips } from './timing-slips.js';
import { sealShrine } from './seal-shrine.js';
import { addVotiveStar } from './votive-star.js';
const Q = new URLSearchParams(location.search);
const API = window.API_BASE || '.';   // the live endpoints (board, chat, saves): this server, or the tunnel when the page is served from a CDN
let LOW = false;   // the low-power tier (set below, after the build)
window.__paperMaxDpr = Math.min(1.5, Math.sqrt(3.5e6 / (innerWidth * innerHeight)));   // full tier: at most ~3.5 Mpx drawn (a 5K iMac at DPR 1.5 would draw ~8)
const BAKE = await loadBake();   // baked paper prints (bake.js): replay from the WebP atlas when fresh, else print live
const W0 = await (await fetch('./world.json', { cache: 'no-store' })).json();
const world = structuredClone(W0);
const C = { ground: '#d9d0b0', wash: '#cdc39c', washB: '#c3c49a', plaza: '#efe3c4', path: '#f3e8cc', green: '#7f9462', greenB: '#5f7a52', greenC: '#93a26a',
  wall: '#efe2c4', timber: '#7a5534', stone: '#b9a888', ink: '#2e2216', window: '#ffc45a', skin: '#efc9a0', gold: '#c99a3a', cloud: '#f6f1e6', cloudB: '#dfe6ee', trunk: '#76502f' };
// ---- config + theme (the kit's glue) -------------------------------------------------------------------------------
// config.json: what this host allows (the server answers it live; a static copy ships the file: god/chat off, board.json).
// The theme: ./themes/default/theme.json is today's look; ./theme/theme.json (the server maps /theme/ to SOCIETY_THEME_DIR,
// a static export copies the active theme there) lists only what it changes. File names in a theme resolve to its folder.
const getJSON = (u) => fetch(u, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const CFG = (await getJSON('./config.json')) || { god: false, chat: false, board: './board.json' };
const inFolder = (o, base) => o && JSON.parse(JSON.stringify(o), (k, v) => (typeof v === 'string' && /\.(png|jpe?g|webp|svg|js)$/i.test(v) ? base + v : v));
const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(a[k] && typeof a[k] === 'object' ? a[k] : {}, b[k]) : b[k]; return a; };
const [T0, T1] = await Promise.all([getJSON('./themes/default/theme.json'), getJSON('./theme/theme.json')]);
const THEME = merge(merge({}, inFolder(T0, './themes/default/') || {}), inFolder(T1, './theme/') || {});
const EL = THEME.elements || {};   // per element: 'hall:<id>', 'seat:<key>', 'god', 'sky', 'ground'
Object.assign(C, THEME.palette); if (EL.ground?.color) C.ground = EL.ground.color;
for (const [g, col] of Object.entries(THEME.guilds || {})) if (world.guilds[g]) world.guilds[g].color = col;
const TEX = {}, MOD = {};   // element id -> decoded image / replacement module, loaded before anything is built
await Promise.all(Object.entries(EL).map(async ([id, e]) => {
  if (e.texture) { const im = new Image(); im.src = e.texture; TEX[id] = await im.decode().then(() => im, () => (console.warn('theme: no image', e.texture), null)); }
  if (e.module) MOD[id] = await import(e.module).then((m) => m.default, (err) => (console.warn('theme: bad module', e.module, err), null));
}));
// an image printed upright over the whole face of a card (y is up in print units)
const imagePaint = (im, under) => (P) => { if (under) P.fill(under); P.draw((g) => { const b = P.box; g.translate(b.x0, b.y1); g.scale(1, -1); g.drawImage(im, 0, 0, b.w, b.h); }); };
if (THEME.title) { document.getElementById('name').textContent = THEME.title; document.title = THEME.title; }
if (THEME.logo) { const lg = document.getElementById('logo'); lg.src = THEME.logo; lg.hidden = false; }
document.body.classList.toggle('god', !!CFG.god); document.body.classList.toggle('chat', !!CFG.chat);
document.documentElement.style.background = document.body.style.background = C.ground;
const CENTER = [0, -11];
const H = createHarness({ ground: C.ground, autoOpen: false, roam: true, crossTurn: 40, bounds: { x0: -70, x1: 70, z0: -64, z1: 40 },
  view: { pitch: 48, dist: 74, target: [CENTER[0], 1.5, CENTER[1]] }, light: { leak: '#8a5a32', mapSize: +(new URLSearchParams(location.search).get('shadow') || (innerWidth < 700 ? 2048 : 4096)) } });   // ?shadow=1024: software-GL review boxes
const { THREE } = H;
const D = P2.draw2;
let rnd = P2.rng(7);
const between = (a, b) => a + rnd() * (b - a);
const guildColor = (g) => world.guilds[g]?.color || C.gold;
// ---- the printed ground: meadow washes, the plaza, a torn district patch under each hall, paths from the plaza -----
const pathPts = (h) => { const a = [CENTER[0], CENTER[1] + 3], b = [h.x, h.z + 3.2], m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.18, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.12];
  return Array.from({ length: 24 }, (_, i) => { const t = i / 23, u = 1 - t; return [u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1]]; }); };
const strip = (line, w) => { const L = [], R = []; line.forEach(([x, z], i) => { const [x1, z1] = line[Math.min(i + 1, line.length - 1)], [x0, z0] = line[Math.max(i - 1, 0)], dx = x1 - x0, dz = z1 - z0, n = Math.hypot(dx, dz) || 1, ww = w * (1 + 0.12 * Math.sin(i * 1.3)); L.push([x - dz / n * ww, z + dx / n * ww]); R.push([x + dz / n * ww, z - dx / n * ww]); }); return [...L, ...R.reverse()]; };
const ellipse = (cx, cz, rx, rz, n = 40, wob = 0.06) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, w = 1 + wob * Math.sin(a * 3 + cx) + wob * 0.6 * Math.sin(a * 5 + cz); return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]; });
const cartRoad = briefRoad(world.halls);
const lines = world.halls.filter(h => h.guild !== 'leader' && !h.worship).map(pathPts);
const westHall = world.halls.find(h => h.guild === 'website');
const shrineLanes = world.halls.filter(h => h.worship).map(h => {
  if (!westHall) return pathPts(h);
  const start = pathPts(westHall).at(-1);
  return Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    return [start[0] + (h.x - start[0]) * t, start[1] + (h.z + 1.4 - start[1]) * t + Math.sin(t * Math.PI) * 0.45];
  });
});
const townSheet = H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, drifts, bandOf, line }) => {
  washes([C.wash, C.wash, C.washB, C.washB, '#ddd2ae'], { scales: [[28, 110, 290, 0.32], [90, 32, 95, 0.2], [260, 7, 22, 0.12]] });   // speed: ~1/5 of the default wash fill, sized for 14 px/unit
  for (const h of world.halls) torn(ellipse(h.x, h.z + 2.6, 7.4, 6.2), P2.rgba(P2.mix(guildColor(h.guild), C.ground, 0.72), 0.85));
  for (const line of lines) torn(strip(line, 1.35), C.path);
  for (const lane of shrineLanes) torn(strip(lane, 0.78), C.path);
  printBriefRoad(cartRoad, { torn, bandOf, line }, C);
  torn(ellipse(CENTER[0], CENTER[1] + 1, 10.5, 8, 48, 0.04), '#e6d8b4');
  torn(ellipse(CENTER[0], CENTER[1] + 1, 9.2, 6.9, 48, 0.03), C.plaza);
  // the plaza's printed compass: rings and eight spokes in gold ink, the council's seal on the page
  g.strokeStyle = P2.rgba(C.gold, 0.55); g.lineWidth = 0.16 * ppu;
  for (const k of [3.2, 5.6]) { g.beginPath(); g.ellipse(X(CENTER[0]), Z(CENTER[1] + 1.6), k * ppu, k * 0.78 * ppu, 0, 0, 7); g.stroke(); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(X(CENTER[0] + Math.cos(a) * 3.2), Z(CENTER[1] + 1.6 + Math.sin(a) * 2.5)); g.lineTo(X(CENTER[0] + Math.cos(a) * 5.6), Z(CENTER[1] + 1.6 + Math.sin(a) * 4.4)); g.stroke(); }
  for (let k = 0; k < 400; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * 8.6, x = CENTER[0] + Math.cos(a) * d, z = CENTER[1] + 1 + Math.sin(a) * d * 0.78; g.fillStyle = r() < 0.6 ? P2.rgba('#b9a27a', 0.45) : P2.rgba('#fff7e4', 0.6); g.beginPath(); g.ellipse(X(x), Z(z), 0.09 * ppu, 0.07 * ppu, r() * 3, 0, 7); g.fill(); }
  drifts((x, y) => {
    if (r() < 0.8) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#6f7f4c' : '#909d5c', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 5 - r() * 5); g.stroke(); }
    else { g.fillStyle = r() < 0.5 ? '#f3e6c8' : '#c8603d'; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2.2, y + Math.sin(t) * 2.2, 1.6, 0, 7); g.fill(); } }
  });
}, { ppu: 14 });   // speed: the ground lies mostly in the blur band; 14 px/unit prints ~2.5x fewer pixels than 22
let proofRoute, planRoute, citationRoute, workprintRoute, carbonRoute, lessonRoute, parcelRoute, canaryRoute, sampleRoute, verdictRoute, repairRoute, lampProofRoute, entryRoute, seedRoute, queueRoute, replyRoute, bindersRoute, receiptRoute;
const printProofLane = proofLanePrinter(townSheet, C, guildColor('tools'), guildColor('grader'));
const printPlanLane = planLanePrinter(townSheet, C, guildColor('tools'));
const printCitationWalk = citationWalkPrinter(townSheet, C, guildColor('tools'));
const printWorkprint = workprintPrinter(townSheet, C, guildColor('studio'));
const printCarbonWalk = carbonWalkPrinter(townSheet, C, guildColor('grader'));
const printLessonWalk = lessonWalkPrinter(townSheet, C, guildColor('sheriff'));
const printParcelRoad = parcelRoadPrinter(townSheet, C, guildColor('website'));
const printCanaryWalk = canaryWalkPrinter(townSheet, C, guildColor('studio'));
const printSampleRoad = sampleTagRoadPrinter(townSheet, C, guildColor('tools'));
let sampleParcelRoute;
const printSampleParcel = sampleParcelPrinter(townSheet, C, guildColor('tools'));
const printEntryPost = entryPostPrinter(townSheet, C, guildColor('grader'));
const printVerdictWalk = verdictWalkPrinter(townSheet, C, guildColor('grader'));
const printRepairRoad = repairRoadPrinter(townSheet, C, guildColor('ops'));
let backfillRoute, plateRoute, audienceRoute, typeRoute, docketRoute, shuttleRoute;
const printShuttlePath = shuttlePathPrinter(townSheet, C, guildColor('grader'));
const printDocketRoad = docketRoadPrinter(townSheet, C, guildColor('grader'));
const printTypeWalk = typeWalkPrinter(townSheet, C, guildColor('grader'));
const printAudienceRoad = audienceRoadPrinter(townSheet, C, world.guilds);
const printPlateRoad = plateRoadPrinter(townSheet, C, guildColor('studio'));
const printBackfillWalk = backfillWalkPrinter(townSheet, C, guildColor('ops'));
const printLampProof = lampProofPrinter(townSheet, C, guildColor('ops'));
const printSeedWalk = seedLetterPrinter(townSheet, C, guildColor('social'));
const printQueueWalk = queueWalkPrinter(townSheet, C, guildColor('ops'));
const printReplyPost = replyPostPrinter(townSheet, C, guildColor('grader'));
const printBindersWalk = bindersWalkPrinter(townSheet, C, world.guilds);
const printReceiptWalk = receiptWalkPrinter(townSheet, C, guildColor('ops'));
function updateWorkLanes(rec) {
  if (rec && !['dispatch-window', 'source-catalogue', 'plan-desk', 'builder-bench', 'review-desk', 'splice-booth', 'contact-viewer', 'owner-typewriter', 'intake-counter', 'canary-loft', 'scribe-inkwell', 'parcel-shop', 'tracking-counter', 'storyboard-counter', 'framing-camera', 'scout-observatory', 'tool-lab-pocket', 'bridge-workshop', 'blind-judging', 'score-ribbons', 'rollback-wheel', 'lamp-mender', 'turn-ticket', 'backfill-docket', 'seed-proof-press', 'draft-calendar', 'audience-booth', 'usage-gate', 'reset-room', 'publish-seal', 'edition-stall', 'rewrite-case', 'timing-bench', 'coin-hourglass', 'counting-house', 'depth-theatre', 'crank-theatre', 'trial-balance', 'branch-archive', 'darning-loom', 'key-bench'].includes(rec.workspace)) return;
  proofRoute = proofLane(world.seats);
  planRoute = planLane(world.seats);
  printProofLane(proofRoute);
  printPlanLane(planRoute);
  citationRoute = citationWalk(world.seats);
  printCitationWalk(citationRoute);
  workprintRoute = workprintWalk(world.seats);
  printWorkprint(workprintRoute);
  carbonRoute = carbonWalk(world.seats);
  printCarbonWalk(carbonRoute);
  lessonRoute = lessonWalk(world.seats);
  printLessonWalk(lessonRoute);
  parcelRoute = parcelRoad(world.seats);
  printParcelRoad(parcelRoute);
  canaryRoute = canaryWalk(world.seats);
  printCanaryWalk(canaryRoute);
  sampleRoute = sampleTagRoad(world.seats);
  printSampleRoad(sampleRoute);
  verdictRoute = verdictWalk(world.seats);
  printVerdictWalk(verdictRoute);
  repairRoute = repairRoad(world.seats);
  printRepairRoad(repairRoute);
  backfillRoute = backfillWalk(world.seats);
  printBackfillWalk(backfillRoute);
  lampProofRoute = lampProofLane(world.seats);
  printLampProof(lampProofRoute);
  entryRoute = entryPost(world.seats);
  printEntryPost(entryRoute);
  seedRoute = seedLetterWalk(world.seats);
  printSeedWalk(seedRoute);
  queueRoute = queueWalk(world.seats);
  printQueueWalk(queueRoute);
  replyRoute = replyPost(world.seats);
  printReplyPost(replyRoute);
  bindersRoute = bindersWalk(world.seats);
  printBindersWalk(bindersRoute);
  receiptRoute = receiptWalk(world.seats);
  printReceiptWalk(receiptRoute);
  plateRoute = plateRoad(world.seats);
  printPlateRoad(plateRoute);
  audienceRoute = audienceRoad(world.seats);
  printAudienceRoad(audienceRoute);
  typeRoute = typeWalk(world.seats);
  printTypeWalk(typeRoute);
  docketRoute = docketRoad(world.seats);
  printDocketRoad(docketRoute);
  sampleParcelRoute = sampleParcelRoad(world.seats);
  printSampleParcel(sampleParcelRoute);
  shuttleRoute = shuttlePath(world.seats);
  printShuttlePath(shuttleRoute);
}
updateWorkLanes();
function hallNode({ id, guild, x, z, worship }, seed) {
  const el = EL['hall:' + id] || {}, tint = el.color || guildColor(guild);
  if (MOD['hall:' + id]) return MOD['hall:' + id]({ H, C, P2, boxFold, color: tint, x, z, seed });   // a theme's replacement module: returns { node, height }
  if (el.texture && TEX['hall:' + id]) return plainHall(guild, x, z, seed, tint, imagePaint(TEX['hall:' + id], C.wall));   // a theme's art on the front
  if (el.color) return plainHall(guild, x, z, seed, tint);   // ponytail: a colour override swaps the bespoke hall for the plain one; pass tint into each module if that matters
  if (worship) return sealShrine(H, C, guildColor('sheriff'), x, z, seed);
  if (guild === 'leader') return compassHall(H, C, world.guilds, x, z, seed);
  if (guild === 'crafts') return sampleHall(H, C, guildColor(guild), x, z, seed);
  if (guild === 'website') return browserHall(H, C, guildColor(guild), x, z, seed);
  if (guild === 'tools') return toolTote(H, C, guildColor(guild), x, z, seed);
  if (guild === 'social') return socialPress(H, C, guildColor(guild), x, z, seed);
  if (guild === 'grader') return proofBook(H, C, guildColor(guild), x, z, seed);
  if (guild === 'sheriff') return sheriffCourt(H, C, guildColor(guild), x, z, seed);
  if (guild === 'ops') return ticklerHall(H, C, guildColor(guild), x, z, seed);
  if (guild === 'studio') return slateStudio(H, C, guildColor(guild), x, z, seed);
  return plainHall(guild, x, z, seed, guildColor(guild));
}
function plainHall(guild, x, z, seed, col, art) {
  const w = 6.6, d = 4.4, wallH = 3.9, roofH = 2.5;
  const front = art || ((P) => {
    const { box } = P;
    P.gradient(P2.shade(C.wall, 0.06), P2.shade(C.wall, -0.08), 0.2); P.felt(0.35);
    P.layer((g) => { g.fillRect(box.x0 - 1, 0, box.w + 2, wallH * 0.16); }, C.stone, { rim: 0.6 });                        // stone plinth
    P.layer((g) => { g.fillRect(box.x0 - 1, wallH * 0.9, box.w + 2, wallH * 0.1); for (const sx of [-0.47, 0.47]) g.fillRect(sx * w - 0.14, 0, 0.28, wallH); }, C.timber); // timber frame
    P.layer((g) => { g.beginPath(); g.moveTo(-0.75, 0); g.lineTo(-0.75, 1.75); g.arc(0, 1.75, 0.75, Math.PI, 0, true); g.lineTo(0.75, 0); g.closePath(); g.fill(); }, P2.shade(col, -0.3)); // arched door
    const wins = [-2, 2];
    const winRects = (g) => wins.forEach((wx) => { g.beginPath(); g.roundRect(wx - 0.48, wallH * 0.42, 0.96, wallH * 0.3, [0.45, 0.45, 0, 0]); g.fill(); });
    P.layer(winRects, C.window); P.glow(winRects);
    P.layer((g) => wins.forEach((wx) => { g.fillRect(wx - 0.05, wallH * 0.42, 0.1, wallH * 0.3); }), C.timber, { shadow: 0.5 });
    P.layer((g) => { g.beginPath(); g.moveTo(-0.9, wallH * 0.86); g.lineTo(0.9, wallH * 0.86); g.lineTo(0.9, wallH * 0.52); g.lineTo(0, wallH * 0.42); g.lineTo(-0.9, wallH * 0.52); g.closePath(); g.fill(); }, col, { rim: 0.5 }); // the guild pennant
    P.layer((g) => { g.beginPath(); g.arc(0, wallH * 0.66, 0.34, 0, 7); g.fill(); }, P2.shade(C.gold, 0.15));        // its emblem
  });
  const gable = (P) => { P.gradient(P2.shade(C.wall, -0.02), P2.shade(C.wall, -0.14), 0.3); P.felt(0.35);
    P.layer((g) => { const { box } = P; g.fillRect(box.x0 - 1, 0, box.w + 2, wallH * 0.16); }, C.stone);
    const rw = (g) => { const { box } = P; g.beginPath(); g.arc((box.x0 + box.x1) / 2, wallH * 0.95, 0.45, 0, 7); g.fill(); }; P.layer(rw, C.window); P.glow(rw); };
  const roof = (P) => { P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.16), 0.1); P.marks('scallop', { color: P2.shade(col, -0.38), alpha: 0.6, size: 0.12 }); P.marks('scallop', { color: P2.shade(col, 0.3), alpha: 0.3, size: 0.12 }); };
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.3, paper: H.paper, seed, paints: { front, gable, roof }, print: { ...H.cardOpts(x, z), pxPerUnit: 22 } });   // halls are small on screen: a coarser print builds ~2x faster
  return { node, height: wallH + roofH };
}
// a seat: a paper figure in a hooded robe of its guild's colour, a lantern on its chest that glows when its job moves
const figurePts = P2.fromDrawing((g) => { D.ell(g, 0, 1.62, 0.36, 0.38); D.poly(g, [[-0.62, 0], [0.62, 0], [0.34, 1.28], [-0.34, 1.28]]); D.ell(g, 0, 1.25, 0.42, 0.16); }, { w: 1.4, h: 2.1, name: 'seat' });
const figurePaint = (col, seed) => (P) => {
  const r = P2.rng(seed);
  P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.18), 0.2); P.felt(0.3);
  P.layer((g) => { g.beginPath(); g.moveTo(-0.62, 0); g.lineTo(-0.2, 1.26); g.lineTo(0.2, 1.26); g.lineTo(0.62, 0); g.lineTo(0.3, 0); g.lineTo(0, 1.0); g.lineTo(-0.3, 0); g.closePath(); g.fill(); }, P2.shade(col, -0.22)); // robe folds
  P.layer((g) => { g.beginPath(); g.ellipse(0, 1.62, 0.36, 0.38, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 1.25, 0.42, 0.16, 0, 0, 7); g.fill(); }, P2.shade(col, -0.35)); // the hood
  P.layer((g) => { g.beginPath(); g.ellipse(0, 1.56, 0.23, 0.25, 0, 0, 7); g.fill(); }, [C.skin, '#d9a77c', '#b98258', '#f2d3b0'][Math.floor(r() * 4)]); // face in the hood
  P.layer((g) => { g.beginPath(); g.ellipse(0, 1.2, 0.3, 0.08, 0, 0, 7); g.fill(); }, '#f6ecd4'); // a cream collar
  P.layer((g) => { g.beginPath(); g.moveTo(-0.5, 0.62); g.lineTo(0.5, 0.82); g.lineTo(0.5, 0.94); g.lineTo(-0.5, 0.74); g.closePath(); g.fill(); }, r() < 0.5 ? '#f1e4c4' : C.gold, { rim: 0.4 }); // a sash
  const lamp = (g) => { g.beginPath(); g.roundRect(-0.13, 0.32, 0.26, 0.3, 0.06); g.fill(); };
  P.layer(lamp, C.window);
  P.draw((g) => { g.fillStyle = C.ink; g.beginPath(); g.arc(-0.08, 1.58, 0.04, 0, 7); g.arc(0.08, 1.58, 0.04, 0, 7); g.fill(); });
};
// trees: two printed planes slotted at 90 deg; bushes: scalloped mounds facing the camera; both printed once, stamped many
const treeKinds = Array.from({ length: 5 }, (_, i) => {
  const h = 6.5 + i * 0.6, w = h * 0.7, col = [C.green, C.greenB, C.greenC, '#a9874a', '#b8683e'][i];
  const pts = P2.roughen(P2.shape.radial(rnd, { cx: 0, cy: h * 0.62, rx: w / 2, ry: h * 0.37, lobes: 7 + i, stalk: { w: 0.55, base: 0 } }), rnd);
  const paint = (P) => { const { box } = P; P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.2), 0.3); P.felt(0.4);
    P.layer((g) => { g.fillRect(-0.3, 0, 0.6, h * 0.3); }, C.trunk);
    P.layer((g) => { g.beginPath(); g.ellipse(0.25, h * 0.52, w * 0.36, h * 0.2, 0, 0, 7); g.fill(); }, P2.shade(col, -0.14));
    P.marks('leaf', { color: P2.shade(col, 0.32), alpha: 0.85, size: 0.14, region: { ...box, y0: h * 0.3 } }); };
  return { pts, mat: H.printed(pts, paint, { cross: true }) };
});
const bushKinds = Array.from({ length: 4 }, (_, i) => {
  const w = 3.4 + i * 0.5, col = [C.greenB, C.green, '#8a8f55', C.greenC][i];
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.46, lobes: 6 + i, depth: 0.2 }), rnd);
  const paint = (P) => { P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.2), 0); P.felt(0.4); P.marks('leaf', { color: P2.shade(col, 0.3), alpha: 0.8, size: 0.16 });
    if (i % 2) P.marks('dot', { color: i === 1 ? '#e8d27a' : '#d0603e', alpha: 0.9, size: 0.06, density: 0.3 }); };
  return { pts, mat: H.printed(pts, paint) };
});
// a lantern post (the paths' lights) and a banner pole (each hall's colours by its door)
const lanternPts = P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 2.4); D.rect(g, -0.3, 2.3, 0.6, 0.62, 0.08); D.poly(g, [[-0.38, 2.9], [0, 3.2], [0.38, 2.9]]); }, { w: 0.8, h: 3.3, name: 'lantern' });
const lanternMat = H.printed(lanternPts, (P) => { P.fill('#4a3424'); const pane = (g) => g.fillRect(-0.2, 2.4, 0.4, 0.42); P.layer(pane, '#ffd27a'); P.glow(pane); });
const pieces = new Map();          // id -> { h, kind, rec }
let seedN = 100;
function buildHall(rec) {
  const { node, height } = hallNode(rec, seedN += 17);
  const votive = rec.worship ? addVotiveStar(H, C, guildColor('sheriff'), node) : null;
  const h = H.popup(null, null, { node, height, x: rec.x, z: rec.z, yaw: 0, solid: 3 });
  H.glowing(node);
  pieces.set(rec.id, { h, kind: 'hall', rec, votive }); return h;
}
const seatPrints = new Map();       // one print per guild, stamped on every seat of that guild (was one print per seat)
function addDispatchStandard(figure) {
  const stock = { paper: H.paper, thickness: 0.035, edgeWidth: 0.035, pxPerUnit: 56, contact: null };
  const staff = makeCard([[-0.08, 0], [0.08, 0], [0.08, 1.65], [-0.08, 1.65]], {
    ...stock, seed: 73, paint(P) {
      P.fill(C.timber);
      P.layer(g => g.fillRect(-0.08, 0.3, 0.16, 0.28), C.gold);
    },
  });
  staff.position.set(-0.34, 0.83, -0.09);
  staff.rotation.z = 0.10;
  figure.add(staff);
  const w = 1.04, h = 1.22;
  const pocket = makeCard([[-w, 0], [w, 0], [w, h], [-w, h]], {
    ...stock, seed: 74, folds: [], paint(P) {
      P.fill(C.stone);
      P.layer(g => g.fillRect(-0.88, 0.15, 1.76, 0.99), C.cloud);
      P.layer(g => {
        g.fillRect(-0.69, 0.89, 0.97, 0.08);
        g.fillRect(-0.69, 0.70, 0.64, 0.08);
      }, C.timber);
      P.layer(g => D.poly(g, [[-w, h], [0, 0.44], [w, h], [w, 0], [-w, 0]]), C.wall);
      P.layer(g => D.poly(g, [[-w, 0], [0, 0.63], [w, 0]]), C.path);
    },
  });
  staff.add(pocket);
  pocket.position.set(0.12, 1.57, 0.045);
  pocket.rotation.x = -0.24;
  const flap = makeCard([[-w, 0], [w, 0], [0.13, -0.83], [-0.13, -0.83]], {
    ...stock, seed: 75, folds: ['top'], back: 'mirror', paint(P) {
      P.fill(C.plaza);
      P.layer(g => D.ell(g, 0, -0.59, 0.22, 0.20), guildColor('grader'));
      P.layer(g => D.poly(g, [[-0.10, -0.59], [0, -0.48], [0.10, -0.59], [0, -0.70]]), C.gold);
    },
  });
  pocket.add(flap);
  flap.position.set(0, h, stock.thickness + 0.008);
  return flap;
}
function buildSeat(rec) {
  if (rec.workspace === 'architect-easel') {
    const h = H.popup(null, null, { node: new THREE.Group(), height: 4.46, x: rec.x, z: rec.z, yaw: 0 });
    pieces.set(rec.id, { h, kind: 'seat', rec, glow: 0, hop: 0 });
    return h;
  }
  const sid = 'seat:' + (rec.key || rec.id), sel = EL[sid] || {}, own = TEX[sid] || sel.color;
  const printKey = own ? sid : rec.guild;
  if (!seatPrints.has(printKey)) seatPrints.set(printKey, H.printed(figurePts, TEX[sid] ? imagePaint(TEX[sid]) : figurePaint(sel.color || guildColor(rec.guild), 500 + seatPrints.size * 7)));
  const dispatchWindow = rec.workspace === 'dispatch-window';
  const countingHouse = rec.workspace === 'counting-house';
  const builderBench = rec.workspace === 'builder-bench';
  const canaryLoft = rec.workspace === 'canary-loft';
  const reviewDesk = rec.workspace === 'review-desk';
  const scribeInkwell = rec.workspace === 'scribe-inkwell';
  const timingBench = rec.workspace === 'timing-bench';
  const storyboard = rec.workspace === 'storyboard-counter';
  const chaseClock = rec.workspace === 'chase-clock';
  const h = H.popup(figurePts, null, { x: rec.x, z: rec.z, yaw: rec.workspace === 'merge-drawbridge' || rec.workspace === 'cuckoo-clock' || rec.workspace === 'guild-sorting-desk' || rec.workspace === 'reset-room' || rec.workspace === 'crank-theatre' || rec.workspace === 'approval-loft' || timingBench || dispatchWindow || countingHouse || builderBench || chaseClock || canaryLoft || reviewDesk || scribeInkwell || storyboard || rec.workspace === 'turn-ticket' || rec.workspace === 'flight-brief' || rec.workspace === 'plan-desk' || rec.workspace === 'draft-calendar' || rec.workspace === 'live-bell' ? 0 : null, scale: 1.45, materials: seatPrints.get(printKey) });
  if (dispatchWindow) addHeraldWindow(H, C, guildColor('grader'), h);
  if (countingHouse) addCountingHouse(H, C, guildColor(rec.guild), h);
  if (timingBench) addTimingBench(H, C, guildColor(rec.guild), h);
  if (builderBench) addBuilderBench(H, C, guildColor('tools'), h);
  if (reviewDesk) addReviewDesk(H, C, guildColor(rec.guild), h);
  if (scribeInkwell) addScribeInkwell(H, C, guildColor('sheriff'), h);
  if (canaryLoft) addCanaryLoft(H, C, guildColor('tools'), h);
  if (storyboard) addStoryboardCounter(H, C, guildColor(rec.guild), h);
  const dispatchFlap = rec.name === 'Intake Clerk' ? addDispatchStandard(h.pivot.children[0]) : null;
  const timer = chaseClock ? addChaseClock(H, C, guildColor(rec.guild), h) : null;
  const mergeBridge = rec.workspace === 'merge-drawbridge' ? addMergeDrawbridge(H, C, guildColor(rec.guild), h) : null;
  const eventDrum = rec.workspace === 'event-drum' ? addEventDrum(H, C, guildColor(rec.guild), h) : null;
  const rewriteCase = rec.workspace === 'rewrite-case' ? addRewriteCase(H, C, guildColor(rec.guild), h) : null;
  const pennyTest = rec.workspace === 'penny-test' ? addPennyTest(H, C, guildColor(rec.guild), h) : null;
  let weekFan;
  if (rec.workspace === 'week-fan') {
    h.group.rotation.y = 0;
    weekFan = addWeekFan(H, C, guildColor(rec.guild), h);
  }
  let orderLoom;
  if (rec.workspace === 'order-loom') {
    h.group.rotation.y = 0;
    orderLoom = addOrderLoom(H, C, guildColor(rec.guild), h);
  }
  const sortingDesk = rec.workspace === 'guild-sorting-desk' ? addGuildSortingDesk(H, C, world.guilds, h) : null;
  let herbarium;
  if (rec.workspace === 'browser-herbarium') {
    h.group.rotation.y = 0;
    herbarium = addBrowserHerbarium(H, C, guildColor(rec.guild), h);
  }
  let seedHatch;
  if (rec.workspace === 'seed-hatch') {
    h.group.rotation.y = 0;
    seedHatch = addSeedHatch(H, C, guildColor(rec.guild), h);
  }
  let parcelPlaybook;
  if (rec.workspace === 'parcel-playbook') {
    h.group.rotation.y = 0;
    parcelPlaybook = addParcelPlaybook(H, C, guildColor(rec.guild), h);
  }
  let keyBench;
  if (rec.workspace === 'key-bench') {
    h.group.rotation.y = 0;
    keyBench = addKeyBench(H, C, guildColor(rec.guild), h);
  }
  let hourglass;
  if (rec.workspace === 'coin-hourglass') {
    h.group.rotation.y = 0;
    hourglass = addCoinHourglass(H, C, guildColor(rec.guild), h);
  }
  let fieldGuide;
  if (rec.workspace === 'tool-field-guide') {
    h.group.rotation.y = 0;
    fieldGuide = addToolFieldGuide(H, C, world.guilds, h);
  }
  const cuckoo = rec.workspace === 'cuckoo-clock' ? addCuckooClock(H, C, guildColor(rec.guild), h) : null;
  pieces.set(rec.id, { h, kind: 'seat', rec, weekFan, rewriteCase, fieldGuide, hourglass, mergeBridge, eventDrum, pennyTest, herbarium, seedHatch, parcelPlaybook, keyBench, cuckoo, sortingDesk, dispatchFlap, timer, orderLoom, glow: 0, hop: 0 }); return h;
}
world.halls.forEach(buildHall);
world.seats.forEach(buildSeat);
parkBriefCart(H, cartRoad, C, world.guilds);
const nearShrineLane = (x, z, m) => shrineLanes.some(lane => lane.some(([px, pz]) => Math.hypot(px - x, pz - z) < m));
const nearPath = (x, z, m) => shuttleRoute?.dist(x, z) < m || sampleParcelRoute?.dist(x, z) < m || docketRoute?.dist(x, z) < m || typeRoute?.dist(x, z) < m || audienceRoute?.dist(x, z) < m || plateRoute?.dist(x, z) < m || receiptRoute?.dist(x, z) < m || bindersRoute?.dist(x, z) < m || replyRoute?.dist(x, z) < m || queueRoute?.dist(x, z) < m || seedRoute?.dist(x, z) < m || entryRoute?.dist(x, z) < m || lampProofRoute?.dist(x, z) < m || repairRoute?.dist(x, z) < m || verdictRoute?.dist(x, z) < m || sampleRoute?.dist(x, z) < m || canaryRoute?.dist(x, z) < m || parcelRoute?.dist(x, z) < m || lessonRoute?.dist(x, z) < m || carbonRoute?.dist(x, z) < m || workprintRoute?.dist(x, z) < m || citationRoute?.dist(x, z) < m || planRoute?.dist(x, z) < m || proofRoute?.dist(x, z) < m || cartRoad?.dist(x, z) < m || nearShrineLane(x, z, m) || lines.some((L) => L.some(([px, pz]) => Math.hypot(px - x, pz - z) < m));
lines.forEach((L) => [7, 16].forEach((i) => { const [x, z] = L[i]; H.popup(lanternPts, null, { x: x + 1.7, z, materials: lanternMat }); H.lamp(x + 1.7, 3, z, 0.6); }));
world.halls.forEach((h, i) => [-1, 1].forEach((sd, k) => { const b = bushKinds[(i + k) % bushKinds.length], x = h.x + sd * (h.guild === 'leader' ? 6.2 : 4.9), z = h.z + 1.6;
  if ((!replyRoute || replyRoute.dist(x, z) > 1.65) && (!cartRoad || cartRoad.dist(x, z) > 3.5) && !nearShrineLane(x, z, 2.4)) H.popup(b.pts, null, { x, z, materials: b.mat, scale: 0.9, sway: 0.3 }); }));
const taken = (x, z) => Math.hypot((x - CENTER[0]) / 11, (z - CENTER[1] - 1) / 9) < 1 || world.halls.some((h) => Math.abs(x - h.x) < 6.5 && z > h.z - 4 && z < h.z + 12.5) || nearPath(x, z, 2.4);
rnd = P2.rng(41);
const libraryPlot = world.seats.find(s => s.workspace === 'lending-library');
const FAR = [];   // the outer tree ring: casts no shadow, hidden in the low tier
for (let x = -58; x <= 58; x += 5) for (let z = -56; z <= 28; z += 5) {   // ~40 % fewer pieces than the first build
  const px = x + between(-1.6, 1.6), pz = z + between(-1.6, 1.6);
  if (libraryPlot && Math.abs(px - libraryPlot.x + 3.9) < 4.1 && Math.abs(pz - libraryPlot.z + 1.58) < 3.4) continue;
  if (taken(px, pz) || world.seats.some(s => ['latch-works', 'lockdown-crossing', 'replacement-tailor', 'harness-pass', 'harness-register', 'week-fan', 'darning-loom', 'timing-bench', 'counting-house', 'chase-clock', 'signal-box', 'usage-gate', 'revision-bindery', 'publish-seal', 'canary-loft', 'review-desk', 'scribe-inkwell', 'storyboard-counter', 'framing-camera', 'splice-booth', 'contact-viewer', 'depth-theatre', 'plan-desk', 'draft-calendar', 'intake-counter', 'source-catalogue', 'receipt-abacus', 'witness-ticket', 'tracking-counter', 'tool-lab-pocket', 'line-reader', 'audience-booth', 'live-bell', 'score-ribbons', 'feedback-envelope', 'rank-file', 'rollback-wheel', 'ticket-office', 'campaign-packet', 'bindery-folio', 'lamp-mender', 'lending-library', 'wingbeat-drum', 'trial-balance', 'calling-card-case', 'branch-archive', 'profile-works', 'flight-brief', 'turn-ticket', 'bridge-workshop', 'approval-loft', 'backfill-docket', 'seed-proof-press', 'crank-theatre', 'reset-room', 'dawn-watch', 'order-loom', 'guild-sorting-desk', 'cuckoo-clock', 'key-bench', 'parcel-playbook', 'seed-hatch', 'browser-herbarium', 'penny-test', 'event-drum', 'merge-drawbridge', 'coin-hourglass', 'tool-field-guide', 'edition-stall'].includes(s.workspace) && Math.abs(px - s.x - 2.5) < 5.5 && Math.abs(pz - s.z + 1.3) < 4)) continue;
  const edge = Math.hypot(px / 30, (pz + 11) / 24);                 // denser away from the middle: a wooded ring, open lawns inside
  if (edge > 2.2 || rnd() > (edge > 1 ? 0.85 : 0.16)) continue;
  const h = rnd() < 0.55 ? (() => { const t = treeKinds[Math.floor(rnd() * treeKinds.length)]; return H.popup(t.pts, null, { x: px, z: pz, cross: true, materials: t.mat, scale: between(0.85, 1.15) }); })()
    : (() => { const b = bushKinds[Math.floor(rnd() * bushKinds.length)]; return H.popup(b.pts, null, { x: px, z: pz, materials: b.mat, scale: between(0.8, 1.2) }); })();
  if (edge > 1.25) { h.group.traverse((o) => { o.castShadow = false; }); FAR.push(h); }   // the far ring casts no shadow: the shadow pass draws only the town
}

// ---- the council's own life (law 12): heaven's clouds drift their shadows over the town, doves cross, leaves fall,
// gold motes hang over the plaza, and a gold paper burst marks every piece the god creates
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 74, wind: [0.9, 0.4], box: { w: 30, d: 26, h: 7 } });
life.cloudShadows({ count: 5, alpha: 0.13, color: '#2a2440' });
life.flock({ size: 6, every: 22, height: 4, colors: ['#fbf6ea', '#efe6d2'] });
life.fallers({ count: 45, cut: 'leaf', colors: ['#b8683e', '#a9874a', C.green, '#c4643f'], size: [0.2, 0.3], land: 9 });
life.motes({ count: 30, colors: ['#f3d27a', '#fbe7a8'], glow: 0.6, height: [1, 4], near: 10 });
const burst = life.bursts({ cut: 'confetti', colors: ['#e9c25a', '#c99a3a', '#fbf1d6'] });
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));
H.onRestart(() => {
  for (const hall of world.halls) if (hall.worship) pieces.get(hall.id)?.votive?.reset();
});
life.reset(H.target);

// ---- heaven: the cloud world Hitogami is sealed in, and Hitogami himself (hitogami.js) -----------------------------
const HY = 190, HC = new THREE.Vector3(CENTER[0], HY, CENTER[1] + 205);   // lead 12-02 (v3 review): the town must not read as a pad under him: it sits ~42 deg down from the arrival spot, below a level view (half-fov 32), so it shows only when you look down through the ring, far and small in the mist   // lead 12-02: your sightline over his crossed legs, through the ring's centre, lands on the town ~26 deg down: small, far, framed by the ring
const GOD_AT = new THREE.Vector3(HC.x, HY + 4.5, HC.z + 5);   // lead 12-02: close, face to face: he floats over the near half of the ring, ~12 from where you arrive   // his first spot: floating over the ring, straight ahead, his face level with yours
const heaven = createHeaven(H, { center: HC, godAt: GOD_AT, gap: { rx: 16, rz: 13 }, town: new THREE.Vector3(CENTER[0], 0, CENTER[1]) }); H.scene.add(heaven.group);
const hito = createHitogami(H, { at: GOD_AT, yaw: 0, look: EL.god }); H.scene.add(hito.group);
const EYE = 10.5;   // the visitor's eye above the cloud floor: level with his face as he floats
const walk = { x: HC.x, z: HC.z + 17, yaw: 0, pitch: 0, eye: EYE, keys: new Set(), joy: { x: 0, y: 0 } };   // arrive on the near side of the ring, facing him
const roam = createRoam(hito, heaven, { visitor: () => (cam.mode === 'world' ? null : walk) });
if (!Q.has('hito') && !Q.get('move')) H.onStep((t, dt) => { if (cam.u > 0.5) roam.update(dt); });
H.onStep((t, dt) => hito.update(t, dt));
if (Q.get('move')) hito.hold(Q.get('move'));                              // hold one mannerism (review strips)
// the god's star: a gold paper star that falls from his hand to where a piece will rise
const star = makeCard(P2.shape.radial(P2.rng(21), { cx: 0, cy: 0, rx: 1.2, ry: 1.2, lobes: 5, spiky: true, depth: 0.5 }), { paper: H.paper, seed: 21, pxPerUnit: 40, back: 'mirror', folds: [], paint: (P) => { P.gradient('#fbe29a', '#d9a640', 0.4); P.glow((g) => { g.beginPath(); g.arc(0, 0, 1.2, 0, 7); g.fill(); }); } });
star.visible = false; star.traverse((o) => { o.castShadow = false; }); H.scene.add(star);
// a seat whose job moved: a small gold disc lights over its head (a pool of 8, reused)
const glowPool = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: '#ffd46a', toneMapped: false })); m.visible = false; H.scene.add(m); return m; });

// ---- camera: the town overview (drag to turn) and heaven, eased between ------------------------------------------
const cam = { mode: 'world', u: 0, m: 0, azim: 0, orbit: 0, drag: null, last: 0 };   // u: town -> heaven, m: heaven -> meeting Hitogami
// ---- the town camera (UPDATE 35): map-style. One finger / left drag pans (the ground follows the finger), wheel / pinch
// zooms toward the cursor or the fingers, right-drag / two-finger twist rotates, double-tap zooms in, a recenter button;
// tapping a hall flies to it. Everything eases toward a goal (damped), inside limits that keep the town in view.
const D2R = Math.PI / 180, clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const homeTC = () => ({ tx: CENTER[0], tz: CENTER[1] + 1, azim: 0, dist: 86 * tallK() });
const tc = homeTC(), tg = homeTC();
const maxDist = () => 86 * tallK() * 1.3, MIN_DIST = 20;
const tcPitch = (d) => (40 + 15 * clampN((d - MIN_DIST) / (86 * tallK() - MIN_DIST), 0, 1)) * D2R;   // closer = lower, more intimate tilt; never under ~40 deg
function clampTG() { tg.dist = clampN(tg.dist, MIN_DIST, maxDist()); tg.azim = clampN(tg.azim, -1.2, 1.2);
  const r = 48 + (tg.dist - MIN_DIST) * 0.1; tg.tx = clampN(tg.tx, CENTER[0] - r, CENTER[0] + r); tg.tz = clampN(tg.tz, CENTER[1] - r, CENTER[1] + r * 0.7); }
function stepTC(dt) { const a = 1 - Math.exp(-dt * 9); for (const k of ['tx', 'tz', 'azim', 'dist']) tc[k] += (tg[k] - tc[k]) * a; }
const worldPose = () => { const t = new THREE.Vector3(tc.tx, 1.5, tc.tz), p = tcPitch(tc.dist), d = tc.dist;
  return { pos: new THREE.Vector3(t.x + Math.sin(tc.azim) * Math.cos(p) * d, t.y + Math.sin(p) * d, t.z + Math.cos(tc.azim) * Math.cos(p) * d), tgt: t }; };
// heaven (UPDATE 27): first person at his eye level, walking the cloud floor round the seal ring; drag / swipe to look
const heavenPose = () => { const pos = new THREE.Vector3(walk.x, HY + walk.eye, walk.z), cp = Math.cos(walk.pitch);
  return { pos, tgt: pos.clone().add(new THREE.Vector3(-Math.sin(walk.yaw) * cp * 10, Math.sin(walk.pitch) * 10, -Math.cos(walk.yaw) * cp * 10)) }; };
function stepWalk(dt) {   // WASD / arrows or the phone's joystick; kept on the floor, out of the gap, inside the realm's soft edge
  const k = walk.keys, f = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0) + walk.joy.y,
    r = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0) + walk.joy.x;
  if (!f && !r) return; const sp = 11 * dt, sy = Math.sin(walk.yaw), cy = Math.cos(walk.yaw);
  let x = walk.x + (-sy * f + cy * r) * sp, z = walk.z + (-cy * f - sy * r) * sp;
  const gx = (x - HC.x) / (16 * 1.08), gz = (z - HC.z) / (13 * 1.08), e = Math.hypot(gx, gz);
  if (e < 1) { x = HC.x + gx / e * 16 * 1.08; z = HC.z + gz / e * 13 * 1.08; }            // the ring's edge stops you (you can lean and look down)
  const d = Math.hypot(x - HC.x, z - HC.z); if (d > 85) { x = HC.x + (x - HC.x) * 85 / d; z = HC.z + (z - HC.z) * 85 / d; }   // the mist thickens: no further
  const hp = hito.group.position, hd = Math.hypot(x - hp.x, z - hp.z); if (hd < 5) { x = hp.x + (x - hp.x) * 5 / hd; z = hp.z + (z - hp.z) * 5 / hd; }   // never walk through him
  walk.x = x; walk.z = z; }
const ease = (u) => u * u * (3 - 2 * u);
const VOID = new THREE.Color(EL.sky?.color || '#ffffff'), MIST = new THREE.Color('#f5f6f4');   // palette.md (UPDATE 31): the anime's void clips to white; mist #f5f6f4
function tallK() { return Math.min(2.2, Math.max(1, (1.3 * innerHeight / innerWidth) ** 0.8)); }   // a phone held upright: step back so the whole town fits
H.setCameraController((time, dt, ctx) => {
  if (Q.has('hito')) {                                                 // review close-up of Hitogami (?hito[&move=wave]): proofs and the move strips
    const c = hito.group.position;
    ctx.camera.position.set(c.x, c.y + 26, c.z + 30); ctx.target.set(c.x, c.y + 6, c.z); ctx.camera.lookAt(c.x, c.y + 6, c.z); ctx.camera.updateMatrixWorld();
    ctx.setFocus(c.x, c.y + 4, c.z); H.scene.background.copy(VOID); heaven.group.visible = hito.group.visible = true;
    if (!cam.hitoGrade) { cam.hitoGrade = true; const o = ctx.post.o; Object.assign(o, { tint: [0.97, 0.99, 1.03], saturation: 0.8, exposure: 0.88, maxBlur: 5 }); ctx.post.apply?.(); document.getElementById('labels').style.display = 'none'; }
    return;
  }
  // the climb runs on wall-clock time too: a slow GPU (one desktop read 2-4 fps) must not turn a 1.8 s ascent into 20 s
  const now = performance.now(), rdt = cam.last ? Math.min(0.25, (now - cam.last) / 1000) : 0; cam.last = now; const tdt = Q.has('rec') ? dt : Math.max(dt, rdt);   // ?rec: recordings step the fixed clock only
  if (cam.mode !== 'world' && cam.u >= 1) stepWalk(tdt);
  stepTC(tdt);
  cam.u += (cam.mode === 'world' ? -1 : 1) * tdt / 1.8; cam.u = Math.min(1, Math.max(0, cam.u));
  cam.m += (cam.mode === 'meet' ? 1 : -1) * tdt / 1.4; cam.m = Math.min(1, Math.max(0, cam.m));
  const k = ease(cam.u), A = worldPose(), B = heavenPose();
  let pos = A.pos.lerp(B.pos, k), tgt = A.tgt.lerp(B.tgt, k);
  pos.y += Math.sin(Math.PI * k) * 18;                                  // rise in an arc, not a straight dolly
  if (cam.m > 0) {                                                      // meeting Hitogami: the camera comes down to him and orbits (drag)
    const km = ease(cam.m), c = hito.group.position, a = -0.4 + cam.orbit, R = 27 * Math.min(1.6, tallK());
    const mp = new THREE.Vector3(c.x + Math.sin(a) * R, c.y + 9, c.z + Math.cos(a) * R), mt = new THREE.Vector3(c.x, c.y + 4.2, c.z);
    pos = pos.lerp(mp, km); tgt = tgt.lerp(mt, km);
  }
  if (ctx.camera.fov !== cam.fovSet) cam.fov0 = ctx.camera.fov;                 // the harness's lens (it resets on resize)
  const fv = cam.fov0 + (46 - cam.fov0) * k * (1 - ease(cam.m));   /* lead 12-04: a narrower lens in heaven so face C reads */   // first person wants a human field of view
  if (Math.abs(fv - ctx.camera.fov) > 0.01) { ctx.camera.fov = cam.fovSet = fv; ctx.camera.updateProjectionMatrix(); } else cam.fovSet = ctx.camera.fov;
  ctx.camera.position.copy(pos); ctx.target.copy(tgt); ctx.camera.lookAt(tgt); if (cam.m > 0) ctx.setFocus(tgt.x, tgt.y, tgt.z);
  else if (k > 0.5) { const hp = hito.group.position; if (walk.pitch < -0.45) ctx.setFocus(CENTER[0], 0, CENTER[1]); else ctx.setFocus(hp.x, hp.y + 6, hp.z); }   // sharp on what you look at: him, or the town far below
  cam.hz0 ??= new THREE.Color(ctx.post.o.haze);
  if (cam.k !== k || !cam.fitted) { cam.fitted = true; cam.k = k;                     // only while travelling: no per-frame uniform churn at rest
    if (!LOW && k < 0.5) ctx.fitShadow(ctx.lights, new THREE.Vector3(CENTER[0], 0, CENTER[1]));
    const o = ctx.post.o; o.maxBlur = (LOW ? 6 : 14) - (LOW ? 4 : 11) * k; o.nearGain = 1.6 - 1.1 * k; o.hazeStart = 34 + 136 * k; o.hazeEnd = 95 + 345 * k; o.hazeAmount = 0.3 + 0.12 * k; o.haze = '#' + cam.hz0.clone().lerp(MIST, k).getHexString();   // heaven: white mist every way
    o.tint = [1.02 - 0.05 * k, 0.99, 0.97 + 0.06 * k]; o.saturation = 0.95 - 0.15 * k; o.exposure = 0.8 + 0.08 * k; ctx.post.apply?.();   // heaven's light is cool and white
  }
  H.scene.background.set(C.ground).lerp(VOID, k);   // heaven is a white void: the page colour gives way to it
  heaven.group.visible = hito.group.visible = k > 0.002;   // in the town no heaven cloud may sit between the camera and the town (a tall phone's camera rises above the deck)
  const up = k > 0.3;                                      // UPDATE 25/26: in heaven no label, hall name or seat count; the town shows only far below the ring
  if (cam.up !== up) { cam.up = up; document.getElementById('labels').style.display = up ? 'none' : '';
    const o = ctx.post.o; if (up) { cam.post0 = { lite: o.lite, ao: o.ao }; Object.assign(o, { lite: true, ao: 0 }); } else if (cam.post0) Object.assign(o, cam.post0);   // heaven is mist: no depth-of-field or AO (the full passes blanked the frame from up here)
    ctx.post.apply?.();
    if (!LOW) { H.renderer.shadowMap.enabled = !up; H.scene.traverse((m) => { if (m.material) [].concat(m.material).forEach((x) => { x.needsUpdate = true; }); }); } }   // no shadows in the mist
});

// ---- labels over the halls (HTML, readable at any size) ----------------------------------------------------------
const labelsEl = document.getElementById('labels'), labels = new Map();
const hallName = rec => rec.worship ? 'Shrine of the Open Seal' : world.guilds[rec.guild].label;
function syncLabels() {
  for (const [id, el] of labels) if (!pieces.has(id)) { el.remove(); labels.delete(id); }
  const v = new THREE.Vector3(), r = H.renderer.domElement.getBoundingClientRect();
  for (const [id, p] of pieces) {
    if (p.kind !== 'hall') continue;
    let el = labels.get(id);
    if (!el) { el = document.createElement('div'); el.className = 'lab paper'; labelsEl.appendChild(el); labels.set(id, el); }
    const g = world.guilds[p.rec.guild], n = world.seats.filter((s) => s.guild === p.rec.guild).length;
    const html = p.rec.worship ? hallName(p.rec) : `${g.label}<small>${n} seat${n === 1 ? '' : 's'}</small>`; if (el._h !== html) { el._h = html; el.style.setProperty('--c', g.color); el.innerHTML = html; }   // no DOM write per frame
    v.set(p.h.group.position.x, (p.rec.guild === 'leader' && !p.rec.worship ? 11 : 8) * Math.max(0.05, p.h.p), p.h.group.position.z).project(H.camera);
    el.style.transform = `translate(${(r.left + (v.x + 1) / 2 * r.width).toFixed(1)}px, ${(r.top + (1 - v.y) / 2 * r.height).toFixed(1)}px) translate(-50%, -100%)`;   // composite-only move
    const op = p.h.p > 0.5 && v.z < 1 ? '1' : '0'; if (el.style.opacity !== op) el.style.opacity = op;
  }
}
const toastEl = document.getElementById('toast'); let toastT = 0;
const toast = (msg, ms = 2400) => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), ms); };

// ---- the god's create tool: hall / seat / move / remove, then save world.json ------------------------------------
const KEY = new URLSearchParams(location.hash.slice(1)).get('key');
const guildSel = document.getElementById('guild');
for (const [g, v] of Object.entries(world.guilds)) guildSel.add(new Option(v.label, g));
guildSel.value = 'leader';
let tool = 'hall', moving = null, dirty = false;
document.querySelectorAll('.tool').forEach((b) => b.addEventListener('click', () => { tool = b.dataset.tool; moving = null; document.querySelectorAll('.tool').forEach((x) => x.setAttribute('aria-pressed', x === b)); toast({ hall: 'Tap the town to raise a hall', seat: 'Tap the town to seat a new member', move: 'Tap a piece, then where it goes', remove: 'Tap a piece to fold it away' }[tool]); }));
const setMeet = (on) => { cam.mode = on ? 'meet' : 'heaven'; document.body.classList.toggle('meet', on);
  document.querySelector('#meetbtn span').textContent = on ? 'Back to heaven' : 'Meet Hitogami'; if (on) hito.play('welcome'); };
document.getElementById('meetbtn').addEventListener('click', () => setMeet(cam.mode !== 'meet'));
document.querySelectorAll('[data-move]').forEach((b) => b.addEventListener('click', () => { const m = b.dataset.move; if (m === 'idle') { hito.hold(null); toast('He drifts through his moods on his own'); } else hito.play(m); }));
document.getElementById('ascend').addEventListener('click', () => {
  if (cam.mode === 'meet') { document.body.classList.remove('meet'); document.querySelector('#meetbtn span').textContent = 'Meet Hitogami'; }
  cam.mode = cam.mode === 'world' ? 'heaven' : 'world'; document.body.classList.toggle('heaven', cam.mode === 'heaven');
  document.querySelector('#ascend span').textContent = cam.mode === 'heaven' ? 'Descend to the town' : 'Ascend to heaven';
  if (cam.mode === 'heaven') { const hp = hito.group.position;   // arrive face to face: turned to him, eyes level with his
    walk.z = HC.z + (innerHeight > innerWidth ? 17 : 15.5);   /* lead 12-04: closer, so face C reads (the ring's edge stops you at +14) */ walk.x = HC.x; roam.arrive(GOD_AT, new THREE.Vector3(walk.x, 0, walk.z));   // head and torso fill ~1/3 of the frame height
    walk.eye = Math.max(8, Math.min(13, hito.face().y - HY)); walk.yaw = Math.atan2(-(hp.x - walk.x), -(hp.z - walk.z)); walk.pitch = 0; }
  if (cam.mode === 'heaven') hito.loadBody?.();
  if (cam.mode === 'heaven') { roam.spoke(); toast(matchMedia('(pointer: coarse)').matches ? 'Heaven. Thumb-stick to walk, swipe to look.' : 'Heaven. WASD or arrows to walk, drag to look.', 3600); }
});
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function pick(e) {
  const r = H.renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), H.camera);
  let best = null;
  for (const [id, p] of pieces) { if (p.h.p < 0.5) continue; const hit = ray.intersectObject(p.h.group, true)[0]; if (hit && (!best || hit.distance < best.d)) best = { id, mesh: hit.object, point: hit.point, d: hit.distance }; }
  const ground = ray.ray.intersectPlane(plane, new THREE.Vector3());
  return { id: best?.id || null, mesh: best?.mesh, point: best?.point, ground };
}
const inTown = (g) => g && g.x > -48 && g.x < 48 && g.z > -52 && g.z < 24;
let starFlight = null;
// Hitogami's gesture: the arm rotates about its shoulder crease on a damped spring (~10 % overshoot, settled by ~0.8 s),
// the head turns to the spot, a gold star falls from his hand (gravity: accelerating), and where it lands a gold paper
// burst marks the spot and the piece folds up on its hinge. Reduced motion: no flight, the piece just rises.
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
function dropStar(to, then) {
  const land = () => { burst.spawn([to.x, 0.6, to.z], { count: 26, speed: [1.6, 2.8], scale: 1.4 }); then(); };
  if (REDUCE) return land();
  hito.point(to);                                                        // he leans in and points down at the spot
  starFlight = { from: new THREE.Vector3(), to: to.clone().setY(1), t: 0, wait: 0.35, then: land }; star.visible = false;   // the star leaves once the arm is out
}
H.onStep((t, dt) => {
  if (starFlight) { const f = starFlight;
    if (f.wait > 0) { f.wait -= dt; if (f.wait <= 0) { f.from.copy(hito.hand()); star.visible = true; } }
    else { f.t = Math.min(1, f.t + dt / 1.1); const k = f.t * f.t;
      star.position.lerpVectors(f.from, f.to, k); star.rotation.z += dt * 4; star.lookAt(H.camera.position);
      if (f.t >= 1) { star.visible = false; starFlight = null; hito.release(); f.then(); } } }
  // shadows: the map is redrawn only while something folds or rises (the town at rest reuses the last one)
  H.renderer.shadowMap.needsUpdate = H.hinges.some((h) => h.pending || (h.spring && h.spring.atRest === false));
  for (const hall of world.halls) if (hall.worship) pieces.get(hall.id)?.votive?.step(dt);
  pieces.get(benchmarkId)?.timingSlips?.step(dt);
  pieces.get(builderId)?.jobFlags?.step(dt);
  pieces.get(lanternId)?.watchLantern?.step(dt);
  pieces.get(architectId)?.easel?.step(dt);
  pieces.get(chargeSeatId)?.chargeFile?.step(dt);
  pieces.get(watchSeatId)?.belfry?.step(dt);
  pieces.get(specialistId)?.pairingWheel?.step(dt);
  pieces.get(leaderId)?.waybills?.step(dt);
  pieces.get(latchSeatId)?.latchWorks?.step(dt);
  pieces.get(crossingId)?.crossing?.step(dt);
  pieces.get(tailorSeat?.id)?.tailor?.step(dt);
  pieces.get(tailorSeat?.id)?.fittingPattern?.step(dt);
  pieces.get(dailyId)?.sunrise?.step(dt);
  pieces.get(passSeat?.id)?.pass?.step(dt);
  pieces.get(registerSeat?.id)?.register?.step(dt);
  pieces.get(weekFanId)?.weekFan?.step(dt);
  pieces.get(analyst?.id)?.loom?.step(dt);
  pieces.get(proofSeatId)?.proofTray?.step(dt);
  pieces.get(proofSeatId)?.folioTally?.step(dt);
  pieces.get(trackingSeatId)?.tracker?.step(dt);
  pieces.get(blindJudgingId)?.verdict?.step(dt);
  pieces.get(competitionId)?.bridges?.step(dt);
  pieces.get(skillsId)?.press?.step(dt);
  pieces.get(playbookId)?.loft?.step(dt);
  pieces.get(feedbackSeat?.id)?.envelope?.step(dt);
  pieces.get(connectId)?.callingCards?.step(dt);
  pieces.get(examinerId)?.balance?.step(dt);
  pieces.get(archiveId)?.archive?.step(dt);
  pieces.get(profileId)?.profile?.step(dt);
  pieces.get(flightBriefId)?.flightBrief?.step(dt);
  pieces.get(crankSeatId)?.crank?.step(dt);
  pieces.get(resetRoomId)?.resetRoom?.step(dt);
  pieces.get(dawnWatchId)?.dawnWatch?.step(dt);
  pieces.get(editionSeat?.id)?.edition?.step(dt);
  pieces.get(fieldGuideId)?.fieldGuide?.step(dt);
  pieces.get(hourglassId)?.hourglass?.step(dt);
  pieces.get(mergeBridgeId)?.mergeBridge?.step(dt);
  pieces.get(eventDrumId)?.eventDrum?.step(dt);
  pieces.get(pennyTestId)?.pennyTest?.step(dt);
  pieces.get(herbariumId)?.herbarium?.step(dt);
  pieces.get(seedHatchId)?.seedHatch?.step(dt);
  pieces.get(websitePlaybookId)?.parcelPlaybook?.step(dt);
  pieces.get(engineerId)?.keyBench?.step(dt);
  pieces.get(cuckooId)?.cuckoo?.step(dt);
  pieces.get(orderLoomId)?.orderLoom?.step(dt);
  pieces.get(sorterId)?.sortingDesk?.step(dt);
  pieces.get(turnTicketId)?.turnTicket?.step(dt);
  pieces.get(libraryId)?.library?.step(dt);
  pieces.get(wingbeatSeat?.id)?.drum?.step(dt);
  pieces.get(menderId)?.mender?.step(dt);
  pieces.get(folioId)?.folio?.step(dt);
  pieces.get(campaignId)?.packet?.step(dt);
  pieces.get(ticketOfficeId)?.ticketOffice?.step(dt);
  pieces.get(rollbackSeat?.id)?.wheel?.step(dt);
  pieces.get(intakeId)?.docket?.step(dt);
  pieces.get(intakeId)?.intakePocket?.step(dt);
  pieces.get(intakeId)?.copybook?.step(dt);
  pieces.get(backfillId)?.backfill?.step(dt);
  pieces.get(ribbonSeat?.id)?.ribbons?.step(dt);
  pieces.get(usageSeat?.id)?.gate?.step(dt);
  pieces.get(revisionSeat?.id)?.bindery?.step(dt);
  pieces.get(readerSeat?.id)?.reader?.step(dt);
  pieces.get(audienceId)?.audience?.step(dt);
  pieces.get(liveSeat?.id)?.bell?.step(dt);
  pieces.get(publishSeat?.id)?.seal?.step(dt);
  pieces.get(heraldId)?.replyDial?.step(dt);
  pieces.get(heraldId)?.replyTickets?.step(dt);
  pieces.get(planWriterId)?.planWheel?.step(dt);
  let gi = 0;
  for (const p of pieces.values()) if (p.kind === 'seat' && (p.glow > 0 || p.hop > 0)) {        // a seat whose job moved: glow, hop
    p.glow = Math.max(0, p.glow - dt / 3); p.hop = Math.max(0, p.hop - dt / 0.6);
    if (p.dispatchFlap && !REDUCE) p.dispatchFlap.rotation.x = -1.95 * Math.sin(p.hop * Math.PI) ** 2;
    p.rewriteCase?.step(dt);
    p.timer?.step(dt);
    const d = glowPool[gi++]; if (d && p.glow > 0) { d.visible = true; d.position.set(p.h.group.position.x, (p.dispatchFlap ? 6.0 : 3.9) + Math.sin(p.hop * Math.PI) * 0.6, p.h.group.position.z); d.quaternion.copy(H.camera.quaternion); d.material.opacity = 1; }
    p.h.pivot.children[0].position.y = Math.sin(p.hop * Math.PI) * 0.6;
  }
  for (; gi < glowPool.length; gi++) glowPool[gi].visible = false;
});
function fold(h, open, delay = 0) { H.fold(h, open, delay); }
function removePiece(id) {
  const p = pieces.get(id); if (!p) return;
  fold(p.h, false); pieces.delete(id);
  if (p.kind === 'hall') world.halls = world.halls.filter((x) => x.id !== id); else world.seats = world.seats.filter((x) => x.id !== id);
  updateWorkLanes(p.rec);
  setTimeout(() => { p.h.group.parent?.remove(p.h.group); const i = H.hinges.indexOf(p.h); if (i >= 0) H.hinges.splice(i, 1); }, 1200);
  dirty = true; toast(`${p.kind === 'hall' ? hallName(p.rec) : p.rec.name} folded away`);
}
function onTap(e) {
  const { id, mesh, point, ground } = pick(e);
  if (cam.mode === 'world') {                                            // in the town: tapping a seat names it
    const p = id && pieces.get(id);
    if (mesh && p?.edition?.book.getObjectById(mesh.id)) {
      toast(p.edition.read(REDUCE), 5000);
      return;
    }
    if (mesh && mesh === p?.bookmark) {
      const other = pieces.get(p.bookmarkTo);
      if (!other?.bookmark) { toast('The other desk has folded away.', 3600); return; }
      focusDesk(other.bookmark);
      toast(other === folioSeat ? 'Bindery · Tap the book to visit the repair shop and read its Saturday hours.'
        : 'SEO Guild · Tap the rank file to compare both sample searches for “book repair”.', 5000);
      return;
    }
    if (mesh && p?.fittingPattern?.rail.getObjectById(mesh.id)) {
      toast(p.fittingPattern.flip(REDUCE), 5000);
      return;
    }
    if (mesh && mesh === p?.handoffFeather) {
      const goingToLoft = p === scribe;
      const other = pieces.get(goingToLoft ? keeperId : scribeId);
      const target = goingToLoft ? other?.h.pivot.getObjectByName('Mended canary hatch') : other?.handoff?.board;
      if (!target) { toast('The other end of this handoff has folded away.', 3600); return; }
      focusDesk(target, goingToLoft ? -0.54 : 0);
      toast(goingToLoft ? 'Tap the Keeper’s hatch to lift and shut it twice. The tabs count each catch.'
        : 'The Scribe keeps the handoff here. The latch is mended, and the Keeper checks it twice.', 5000);
      return;
    }
    const destination = p?.atlas?.destination(mesh);
    if (destination) { followTicket(destination); return; }
    const pigeon = pieces.get(researcherId)?.pigeonPost;
    if (p?.waybillQuill === mesh && mesh && pigeon?.issued) {
      focusDesk(pigeon.post);
      toast('The Researcher receives No. 17. Tap the pigeon post to find the matching stub.', 5000);
      return;
    }
    if (pigeon && mesh && pigeon.post.getObjectById(mesh.id)) {
      const quill = pieces.get(leaderId)?.waybillQuill;
      if (quill) focusDesk(quill);
      toast(quill ? (pigeon.issued ? 'The Leader keeps stub No. 17. Tap the quill to follow its letter.'
        : 'Tap the Leader’s hatch to issue practice brief No. 17.') : 'The waybill office has folded away.', 5000);
      return;
    }
    const claim = p?.claimDividers?.read(mesh, REDUCE);
    if (claim) { toast(claim, 5000); return; }
    const proof = p?.kingfisher;
    if (proof && mesh && (proof.bird.getObjectById(mesh.id) || proof.fan?.getObjectById(mesh.id))) {
      toast(proof.select(mesh, REDUCE), 4200);
      return;
    }
    const forwardingState = p?.forwardingTickets?.get(mesh);
    if (forwardingState) { followTicket(forwardingState); return; }
    const watch = pieces.get(dawnWatchId)?.dawnWatch;
    if (p?.scoutOwl && watch && mesh && p.scoutOwl.tower.getObjectById(mesh.id)) {
      const reading = watch.flip(REDUCE);
      p.scoutOwl.sync(skyDial);
      toast(reading + ' The owl guards the Scout’s sample changelog.', 5000);
      return;
    }
    const flap = p?.watchLantern || p?.easel || p?.chargeFile || p?.pairingWheel || p?.waybills || p?.latchWorks || p?.tailor || p?.sunrise || p?.pass || p?.register || p?.weekFan || p?.rewriteCase || p?.edition || p?.fieldGuide || p?.hourglass || p?.mergeBridge || p?.eventDrum || p?.pennyTest || p?.herbarium || p?.seedHatch || p?.parcelPlaybook || p?.keyBench || p?.cuckoo || p?.orderLoom || p?.dawnWatch || p?.press || p?.backfill || p?.loft || p?.tracker || p?.verdict || p?.bridges || p?.gate || p?.seal || p?.bindery || p?.reader || p?.audience || p?.ribbons || p?.envelope || p?.wheel || p?.docket || p?.ticketOffice || p?.packet || p?.folio || p?.mender || p?.library || p?.drum || p?.balance || p?.archive || p?.profile || p?.flightBrief || p?.crank || p?.turnTicket;
    if (p?.votive && mesh && p.votive.mount.getObjectById(mesh.id)) toast(p.votive.turn(REDUCE), 4200);
    else if (p?.pennant && mesh && p.pennant.mast.getObjectById(mesh.id)) toast(p.pennant.read(), 5000);
    else if (p?.townBirds && mesh && p.townBirds.stand.getObjectById(mesh.id)) toast(p.townBirds.flip(REDUCE), 4200);
    else if (p?.loftCrop && mesh && p.loftCrop.camera.getObjectById(mesh.id)) toast(p.loftCrop.flip(REDUCE), 5000);
    else if (p?.theatreKite) toast(p.theatreKite.flip(REDUCE), 5000);
    else if (p?.draftWindow) toast(p.draftWindow.turn(REDUCE), 5000);
    else if (p?.sealSampler) toast(p.sealSampler.flip(REDUCE), 5000);
    else if (p?.capDial) toast(p.capDial.flip(REDUCE), 5000);
    else if (p?.commaBook && mesh && (p.commaBook.book.getObjectById(mesh.id) || p.commaBook.pocket.getObjectById(mesh.id))) toast(p.commaBook.flip(REDUCE), 5000);
    else if (p?.appealDocket && mesh && p.appealDocket.mount.getObjectById(mesh.id)) toast(p.appealDocket.flip(REDUCE), 5000);
    else if (p?.receiptCarbon && mesh === p.receiptCarbon.leaf) toast(p.receiptCarbon.flip(REDUCE), 5000);
    else if (p?.bellWitness && mesh && p.bellWitness.ticket.getObjectById(mesh.id)) toast(p.bellWitness.read(REDUCE), 5000);
    else if (p?.shopProof && mesh && p.shopProof.proof.getObjectById(mesh.id)) toast(p.shopProof.flip(REDUCE), 5000);
    else if (p?.addressFlap && mesh && p.addressFlap.flap.getObjectById(mesh.id)) toast(p.addressFlap.read(REDUCE), 5000);
    else if (p?.intakePocket && mesh && p.intakePocket.pocket.getObjectById(mesh.id)) toast(p.rec.name + ' · ' + p.intakePocket.reading(), 4200);
    else if (p?.copybook && mesh && p.copybook.stand.getObjectById(mesh.id)) toast(p.rec.name + ' · ' + p.copybook.flip(REDUCE), 5000);
    else if (p?.checkTickets && mesh && p.checkTickets.cover.getObjectById(mesh.id)) toast(p.checkTickets.read(mesh, REDUCE), 5000);
    else if (p?.proofGauge && mesh && p.proofGauge.stand.getObjectById(mesh.id)) toast(p.proofGauge.flip(REDUCE), 5000);
    else if (p?.bellProof && mesh && p.bellProof.desk.getObjectById(mesh.id)) toast(p.bellProof.flip(REDUCE), 5000);
    else if (p?.gazeRetake && mesh && p.gazeRetake.sheet.getObjectById(mesh.id)) toast(p.gazeRetake.flip(REDUCE), 5000);
    else if (p?.captionBook && mesh && p.captionBook.booth.getObjectById(mesh.id)) toast(p.captionBook.turn(REDUCE), 3600);
    else if (p?.answerCard) toast('Researcher · ' + p.answerCard.flip(REDUCE), 5000);
    else if (p?.callDrum) toast(p.callDrum.flip(REDUCE), 5000);
    else if (p?.claimPocket && mesh && p.claimPocket.pocket.getObjectById(mesh.id)) toast(p.claimPocket.read(), 5000);
    else if (p?.chaseDrum) toast(p.chaseDrum.read(), 5000);
    else if (p?.jobFlags && mesh && p.jobFlags.rack.getObjectById(mesh.id)) toast(p.jobFlags.read(mesh, REDUCE), 4200);
    else if (p?.timingSlips) toast(p.rec.name + ' · ' + p.timingSlips.flip(REDUCE), 4200);
    else if (p?.belfry) toast(p.belfry.select(mesh, REDUCE), 4200);
    else if (p?.crossing) toast(p.crossing.select(mesh, REDUCE), 4200);
    else if (p?.loom) toast(p.rec.name + ' · ' + p.loom.select(mesh, REDUCE), 4200);
    else if (p?.sortingDesk) toast(p.sortingDesk.select(mesh, REDUCE), 4200);
    else if (p?.resetRoom) toast(p.rec.name + ' · ' + p.resetRoom.select(mesh, REDUCE), 4200);
    else if (p?.callingCards) toast(p.rec.name + ' · ' + p.callingCards.select(mesh, REDUCE), 3600);
    else if ((p?.cuckoo || p?.watchShutters) && pieces.get(monitorId)?.watchShutters && pieces.has(cuckooId)) {
      const clock = pieces.get(cuckooId);
      clock.cuckoo.flip(REDUCE);
      clock.watchCalled = !clock.watchCalled;
      if (REDUCE) pieces.get(monitorId).watchShutters.step(0, true);
      toast(clock.watchCalled ? 'Five past. The Monitor opens the shutters to check the running tabs and their load.'
        : 'Back to noon. Tap the cuckoo or the Monitor to call the next watch.', 4200);
    }
    else if (flap) toast(`${p.rec.name} · ${flap.flip(REDUCE)}`, p.audience ? 6000 : 3600);
    else if (p?.canaryLatch) toast(p.canaryLatch.flip(REDUCE), 5000);
    else if (p?.bell) { p.bell.ring(REDUCE); toast('A practice pull wakes the belfry bat. The bell also rings when a job is proven on live.', 3600); }
    else if (p?.dispatchSeal && mesh && p.dispatchSeal.desk.getObjectById(mesh.id)) toast(p.dispatchSeal.flip(REDUCE), 5000);
    else if (p?.replyIndex && mesh && p.replyIndex.root.getObjectById(mesh.id)) {
      const onTab = mesh === p.replyThumb?.tab;
      const leaf = onTab ? p.replyIndex.root : mesh;
      toast(p.replyIndex.read(leaf, onTab ? mesh.getWorldPosition(new THREE.Vector3()) : point), 5000);
    }
    else if (p?.replyEnvelope && mesh && p.replyEnvelope.face.getObjectById(mesh.id)) toast(p.replyEnvelope.read(), 5000);
    else if (p?.handoff && mesh && p.handoff.board.getObjectById(mesh.id)) toast(p.handoff.flip(REDUCE), 5000);
    else if (p?.quote && mesh && p.quote.counter.getObjectById(mesh.id)) toast(p.quote.flip(REDUCE), 5000);
    else if (p?.replyDial) toast(`${p.rec.name} · ${p.replyDial.reading()} ${p.rec.does}.`, 5000);
    else if (p?.folioTally) toast(`Grader · ${p.folioTally.reading()} The Grader runs the acceptance test first, then grades blind.`, 5000);
    else if (p?.bellFoldout && mesh && p.bellFoldout.mount.getObjectById(mesh.id)) toast(p.bellFoldout.flip(REDUCE), 5000);
    else if (p?.planWheel) toast(`${p.rec.name} · ${p.planWheel.reading()} ${p.rec.does}. Open the bell book to try a plan.`, 5000);
    else if (!p && ground && shuttleRoute?.dist(ground.x, ground.z) < 1.0) toast('Three stitches break on the Analyst’s Build sample. Follow the shuttle to the Engineer and tap the bench to cut a tooth on the branch key.', 5500);
    else if (!p && ground && sampleParcelRoute?.dist(ground.x, ground.z) < 0.94) toast('The ink merchant’s CSV sample goes to the publish gate. Tap the gate once for the Examiner’s clean run and again for the Sheriff’s privacy check.', 5500);
    else if (!p && ground && docketRoute?.dist(ground.x, ground.z) < 0.91) toast('Route trial · The current harness passes. The branch fails. Open the archive at the end of the red ribbon to read the filed result.', 5000);
    else if (!p && ground && typeRoute?.dist(ground.x, ground.z) < 0.65) toast('Follow “ink” from the Rust Rewriter to Benchmark. Lift the two timing slips to see how long each version takes to count the same three letters.', 5000);
    else if (!p && ground && audienceRoute?.dist(ground.x, ground.z) < 0.86) toast('Sample post · Follow six visit tickets to the audience booth. Matching stamps belong to the same reader.', 5000);
    else if (!p && ground && backfillRoute?.dist(ground.x, ground.z) < 0.86) toast('V2 return ticket · The signed lamp repair goes back on the board for full grading, Rust work and code review.', 5000);
    else if (p?.rankSight) toast(p.rankSight.flip(REDUCE), 5000);
    else if (p?.kind === 'seat') toast(`${p.rec.name} · ${world.guilds[p.rec.guild].label}${p.rec.does ? ' — ' + p.rec.does : ''}`, 3600);
    else if (p) { flyTo(p.rec.x, p.rec.z); toast(p.rec.worship ? 'Shrine of the Open Seal · Touch the gold fan above the offering shelf.' : `${world.guilds[p.rec.guild].label}: ${world.seats.filter((s) => s.guild === p.rec.guild).map((s) => s.name).join(', ')}`, 5000); }
    return;
  }
  if (!CFG.god || !KEY) return;   // the god's tools are off on this host (or no key in the link)
  if (tool === 'remove') { if (id) removePiece(id); return; }
  if (tool === 'move') {
    if (!moving) { if (id) { moving = id; toast('Now tap where it goes'); } return; }
    if (!inTown(ground)) return toast('Tap inside the town');
    const p = pieces.get(moving); moving = null; if (!p) return;
    fold(p.h, false);
    dropStar(ground, () => { p.h.group.position.set(ground.x, p.h.group.position.y, ground.z); p.h.x = ground.x; p.h.z = ground.z; p.rec.x = +ground.x.toFixed(2); p.rec.z = +ground.z.toFixed(2); updateWorkLanes(p.rec); fold(p.h, true, 0.05); dirty = true; });
    return;
  }
  if (!inTown(ground)) return toast('Tap inside the town');
  const guild = guildSel.value, x = +ground.x.toFixed(2), z = +ground.z.toFixed(2);
  if (tool === 'hall') {
    const rec = { id: `hall-${guild}-${Date.now().toString(36)}`, guild, x, z };
    dropStar(ground, () => { world.halls.push(rec); const h = buildHall(rec); fold(h, true, 0.05); dirty = true; toast(`A new ${world.guilds[guild].label} hall rises`); });
  } else {
    const name = prompt('Name the new seat', `New ${world.guilds[guild].label.split(' ')[0]} seat`); if (!name) return;
    const rec = { id: `seat-${Date.now().toString(36)}`, name: name.slice(0, 60), guild, x, z, does: '' };
    dropStar(ground, () => { world.seats.push(rec); const h = buildSeat(rec); fold(h, true, 0.05); dirty = true; toast(`${rec.name} takes a seat`); });
  }
}
const cv = H.renderer.domElement;
cv.addEventListener('pointerdown', (e) => { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touches.size === 2) { cam.drag && (cam.drag.moved = 99); twoStart(); return; }
  cam.drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, a: cam.azim, o: cam.orbit, yaw: walk.yaw, pitch: walk.pitch, moved: 0, rot: e.button === 2 || e.ctrlKey || e.shiftKey }; });
// town camera input
const touches = new Map(); let two = null;
const groundAt = (x, y) => { ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), H.camera); const p = new THREE.Vector3(); return ray.ray.intersectPlane(plane, p) ? p : null; };
function panBy(dx, dy) { const s = tg.dist * 2 * Math.tan(H.camera.fov / 2 * D2R) / innerHeight, sp = Math.sin(tcPitch(tg.dist));
  const rx = Math.cos(tg.azim), rz = -Math.sin(tg.azim), fx = -Math.sin(tg.azim), fz = -Math.cos(tg.azim);
  tg.tx += -rx * dx * s + fx * dy * s / sp; tg.tz += -rz * dx * s + fz * dy * s / sp; clampTG(); }
function zoomAt(f, x, y) { const g = x == null ? null : groundAt(x, y), d0 = tg.dist; tg.dist = clampN(tg.dist * f, MIN_DIST, maxDist()); const k = 1 - tg.dist / d0;
  if (g) { tg.tx += (g.x - tg.tx) * k; tg.tz += (g.z - tg.tz) * k; } clampTG(); }
function townDrag(e) { if (cam.mode !== 'world' || !cam.drag || touches.size > 1) return; const dx = e.clientX - cam.drag.lx, dy = e.clientY - cam.drag.ly; cam.drag.lx = e.clientX; cam.drag.ly = e.clientY;
  if (cam.drag.moved < 6) return;   // a tap stays a tap
  if (cam.drag.rot) { tg.azim -= dx / 260; clampTG(); } else panBy(dx, dy); }
function twoStart() { const [a, b] = [...touches.values()]; two = { d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
cv.addEventListener('pointermove', (e) => { if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size !== 2 || !two || cam.mode !== 'world') return; const [a, b] = [...touches.values()];
  const d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  panBy(mx - two.mx, my - two.my); if (two.d > 0) zoomAt(two.d / d, mx, my); let da = ang - two.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); tg.azim -= da; clampTG();
  two = { d, ang, mx, my }; });
const endTouch = (e) => { touches.delete(e.pointerId); if (touches.size < 2) two = null; };
addEventListener('pointerup', endTouch); addEventListener('pointercancel', endTouch);
cv.addEventListener('wheel', (e) => { if (cam.mode !== 'world') return; e.preventDefault(); zoomAt(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY); }, { passive: false });   // ctrl+wheel = trackpad pinch
cv.addEventListener('contextmenu', (e) => { if (cam.mode === 'world') e.preventDefault(); });
cv.addEventListener('dblclick', (e) => { if (cam.mode === 'world') zoomAt(0.55, e.clientX, e.clientY); });
let lastTap = 0;
cv.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch' || cam.mode !== 'world' || (cam.drag && cam.drag.moved >= 6)) return; const now = performance.now(); if (now - lastTap < 300) { zoomAt(0.55, e.clientX, e.clientY); lastTap = 0; } else lastTap = now; });
document.getElementById('recenter')?.addEventListener('click', () => Object.assign(tg, homeTC()));
const flyTo = (x, z) => { tg.tx = x; tg.tz = z + 3; tg.dist = Math.min(tg.dist, 42); clampTG(); };
addEventListener('pointermove', (e) => { if (!cam.drag) return; const dx = e.clientX - cam.drag.x; if (cam.mode === 'meet') { cam.orbit = cam.drag.o - dx / 160; cam.drag.moved = Math.max(cam.drag.moved, Math.abs(dx)); return; } cam.drag.moved = Math.max(cam.drag.moved, Math.abs(dx) + Math.abs(e.clientY - cam.drag.y));
  if (cam.mode === 'heaven') { walk.yaw = cam.drag.yaw + dx / 300; walk.pitch = Math.max(-1.35, Math.min(0.5, cam.drag.pitch - (e.clientY - cam.drag.y) / 300)); return; }   // drag / swipe to look
  townDrag(e); });
// walking: keys on desktop, a thumb joystick on the phone (index.html #joy, shown in heaven on touch screens)
const WALK_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (cam.mode !== 'heaven' || !WALK_KEYS.includes(k) || e.target.closest?.('input,textarea,select')) return; walk.keys.add(k); e.preventDefault(); });
addEventListener('keyup', (e) => walk.keys.delete(e.key.toLowerCase())); addEventListener('blur', () => walk.keys.clear());
const joy = document.getElementById('joy'), knob = joy?.firstElementChild;
joy?.addEventListener('pointerdown', (e) => { joy.setPointerCapture(e.pointerId); joy._on = true; e.stopPropagation(); });
joy?.addEventListener('pointermove', (e) => { if (!joy._on) return; const r = joy.getBoundingClientRect(), R = r.width / 2;
  let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  walk.joy.x = x; walk.joy.y = -y; knob.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`; });
const joyOff = () => { joy._on = false; walk.joy.x = walk.joy.y = 0; knob.style.transform = ''; };
joy?.addEventListener('pointerup', joyOff); joy?.addEventListener('pointercancel', joyOff);
addEventListener('pointerup', (e) => { if (cam.drag && cam.drag.moved < 6) onTap(e); cam.drag = null; });
document.getElementById('save').addEventListener('click', async () => {
  if (!CFG.god || !KEY) return toast('View only: the god\'s tools are off here');
  const res = await fetch(API + '/api/world', { method: 'POST', headers: { 'content-type': 'application/json', 'x-god-key': KEY }, body: JSON.stringify(world) }).catch(() => null);
  const j = await res?.json().catch(() => null);
  if (res?.ok) { dirty = false; toast(`Saved: ${j.halls} halls, ${j.seats} seats in world.json`); } else toast('Save failed: ' + (j?.error || 'no server'));
});
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

// ---- heaven chat: his own words, by his own choice (hitogami/oracle.py on the server) ------------------------------
const talkLog = document.getElementById('talklog'), talkIn = document.getElementById('talkin'); let talkSeen = '', talkWait = 0;
const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WORD = { agree: 'agrees', bargain: 'bargains', delay: 'delays', refuse: 'refuses', talk: 'muses' };
async function pollTalk() {
  if (!CFG.chat) return;   // his chat is off unless this server enables it
  const j = await fetch(API + '/api/hito-chat', { cache: 'no-store', signal: AbortSignal.timeout(2500) }).then((r) => r.json()).catch(() => null); if (!j) return;
  const html = j.rows.slice(-6).map((e) => `<p class="you">${esc(e.who)}: ${esc(e.text)}</p><p class="him"><b>${esc(WORD[e.decision] || e.decision)}${e.mood ? ' · ' + esc(e.mood) : ''}</b>${esc(e.say)}</p>`).join('') + (j.waiting ? '<p class="him"><b>thinking</b>...</p>' : '');
  if (html !== talkSeen) { talkSeen = html; talkLog.innerHTML = html; talkLog.scrollTop = talkLog.scrollHeight; const last = j.rows[j.rows.length - 1]; if (last && last.say !== sayLast) { const first = !sayLast && !talkWait; sayLast = last.say; if (!first) showSay(esc(last.say)); } if (j.waiting && talkWait) showSay('<small>he is thinking</small>...', 0); if (j.rows.length && !j.waiting && talkWait) { talkWait = 0; roam.spoke(); hito.play('tilt'); } }
  const md = [...j.rows].reverse().find((e) => e.mood)?.mood; roam.setMood(md);   // his mood steers where he goes (PERSONA.md)
}
async function speak(input) {
  const text = input.value.trim(); if (!text) return false;
  if (!CFG.chat || !KEY) { toast('Only the key holder may speak to him'); return false; }
  const r = await fetch(API + '/api/ask', { method: 'POST', headers: { 'content-type': 'application/json', 'x-god-key': KEY }, body: JSON.stringify({ text }) }).catch(() => null);
  if (r?.status === 202) { input.value = ''; talkWait = 1; roam.spoke(); hito.play('beckon'); showSay('<small>he listens</small>...', 0); return true; }
  toast((await r?.json().catch(() => null))?.error || 'He did not hear you'); return false;
}
document.getElementById('talkform').addEventListener('submit', (e) => { e.preventDefault(); speak(talkIn); });
// UPDATE 31: heaven has no chat panel. His newest words float by his head and fade; "Speak to him" opens a bottom-edge input only while typing
const sayEl = document.getElementById('say'), speakIn = document.getElementById('speakin'); let sayUntil = 0, sayLast = '';
function showSay(html, secs = 9) { sayEl.innerHTML = html; sayEl.classList.add('on'); sayUntil = secs ? performance.now() + secs * 1000 : Infinity; }
const typing = (on) => { document.body.classList.toggle('typing', on); if (on) speakIn.focus(); };   // focus inside the tap itself: iOS opens the keyboard only then
// the input rides just above the on-screen keyboard (iOS keeps fixed elements behind it otherwise)
const speakForm = document.getElementById('speakform');
const keepAbove = () => { const vv = globalThis.visualViewport; if (!vv) return; const kb = Math.max(0, innerHeight - (vv.height + vv.offsetTop)); speakForm.style.bottom = (10 + kb) + 'px'; };
globalThis.visualViewport?.addEventListener('resize', keepAbove); globalThis.visualViewport?.addEventListener('scroll', keepAbove);
document.getElementById('speak').addEventListener('click', () => typing(true));
document.getElementById('speakform').addEventListener('submit', async (e) => { e.preventDefault(); if (await speak(speakIn)) typing(false); });
speakIn.addEventListener('blur', () => setTimeout(() => { if (!speakIn.value.trim()) typing(false); }, 150));
speakIn.addEventListener('keydown', (e) => { if (e.key === 'Escape') { speakIn.value = ''; speakIn.blur(); } });
addEventListener('keydown', (e) => { if (cam.mode === 'heaven' && e.key === 'Enter' && !e.target.closest?.('input,textarea,select')) { e.preventDefault(); typing(true); } });
const _sv = new THREE.Vector3();
H.onStep(() => {
  if (cam.mode === 'world') return;
  if (performance.now() > sayUntil) sayEl.classList.remove('on');
  _sv.copy(hito.face()); _sv.y += 3.2; _sv.project(H.camera);   // just above his head, following him as he roams
  const x = (_sv.x * 0.5 + 0.5) * innerWidth, y = (-_sv.y * 0.5 + 0.5) * innerHeight;
  sayEl.style.left = Math.max(120, Math.min(innerWidth - 120, x)) + 'px'; sayEl.style.top = Math.max(70, Math.min(innerHeight * 0.45, y)) + 'px';
});
setInterval(() => { if (cam.mode === 'heaven' || talkWait) pollTalk(); }, 3000); pollTalk();
document.querySelector('#talk h2').addEventListener('click', () => document.getElementById('talk').classList.toggle('open'));   // phones: the chat folds to one line

// ---- the job board: seats glow when their job moves (council v0 ledger, read-only) --------------------------------
const SEAT_FOR_STATE = { new: 'Intake Clerk', planned: 'MD Writer', 'waiting-owner': 'Herald', 'waiting-3p': 'Park + chase 3rd party', parked: 'Park + chase 3rd party', waiting: 'Scribe', building: 'Builder tabs (tmux)', done: 'Release Keeper', live: 'Live' };
const seatFor = (e) => {
  const mine = world.seats.find((s) => s.key && s.key === e.seat); if (mine) return mine.name;   // the society CLI's seat names (world.json "key")
  if (e.type === 'order.state' && e.to === 'ready-for-check') return 'Grader';
  if (e.type === 'order.state' && (e.to === 'parked' || e.to === 'waiting-3p')) return SEAT_FOR_STATE[e.to];
  return e.seat === 'leader' ? 'Leader' : e.seat === 'grader' ? 'Grader' : e.type === 'order.state' ? (SEAT_FOR_STATE[e.to] || 'Intake Clerk') : null;
};
const pulse = (name) => { for (const p of pieces.values()) if (p.kind === 'seat' && p.rec.name === name) { p.glow = 1; p.hop = 1; if (!REDUCE) p.timer?.turn(); } };
const srcEl = document.getElementById('src'); const seen = new Set(); let replay = [], ri = 0;
// Append the new prints after the town's existing atlas sequence.
const proofSeatId = world.seats.find(s => s.workspace === 'proof-tray')?.id;
const proofSeat = pieces.get(proofSeatId);
if (proofSeat) proofSeat.proofTray = addProofTray(H, C, guildColor(proofSeat.rec.guild), proofSeat.h);
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'plan-desk') addPlanDesk(H, C, guildColor('tools'), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'draft-calendar') addDraftCalendar(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'parcel-shop') addParcelShop(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'phone-exchange') addPhoneExchange(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'intake-counter') addIntakeCounter(H, C, world.guilds, seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'source-catalogue') addSourceCatalogue(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'splice-booth') addSpliceBooth(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'law-lectern') addLawLectern(H, C, world.guilds, seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'contact-viewer') addContactViewer(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'signal-box') addSignalBox(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'owner-typewriter') addAskTypewriter(H, C, world.guilds, seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'depth-theatre') addDepthTheatre(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'swatch-table') addSwatchTable(H, C, world.guilds, seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'receipt-abacus') addReceiptAbacus(H, C, world.guilds, seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'witness-ticket') addWitnessTicket(H, C, guildColor(seat.rec.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'appeals-counter') addAppealsCounter(H, C, guildColor(seat.rec.guild), seat.h);
}
const toolTest = world.seats.find(s => s.workspace === 'tool-proof-press');
if (toolTest) addToolProofPress(H, C, guildColor(toolTest.guild), pieces.get(toolTest.id).h);
const trackingSeatId = world.seats.find(s => s.workspace === 'tracking-counter')?.id;
if (pieces.has(trackingSeatId)) {
  const seat = pieces.get(trackingSeatId);
  seat.tracker = addTrackingCounter(H, C, guildColor(seat.rec.guild), seat.h);
}
const blindJudgingId = world.seats.find(s => s.workspace === 'blind-judging')?.id;
if (pieces.has(blindJudgingId)) {
  const seat = pieces.get(blindJudgingId);
  seat.verdict = addBlindJudging(H, C, guildColor(seat.rec.guild), seat.h);
}
const heraldId = world.seats.find(s => s.workspace === 'dispatch-window')?.id;
const herald = pieces.get(heraldId);
if (herald) herald.replyDial = addReplyDial(H, C, guildColor('grader'), herald.h);
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'framing-camera') addFramingCamera(H, C, guildColor(seat.rec.guild), seat.h);
}
const usageSeat = world.seats.find(s => s.workspace === 'usage-gate');
if (usageSeat) pieces.get(usageSeat.id).gate = addUsageGate(H, C, guildColor(usageSeat.guild), guildColor('grader'), pieces.get(usageSeat.id).h);
for (const { rec, h } of pieces.values()) {
  if (rec.workspace === 'scout-observatory') addScoutObservatory(H, C, guildColor(rec.guild), h);
}
for (const { rec, h } of pieces.values()) {
  if (rec.workspace === 'tool-lab-pocket') addToolLabPocket(H, C, guildColor(rec.guild), h);
}
const publishSeat = world.seats.find(s => s.workspace === 'publish-seal');
if (publishSeat) pieces.get(publishSeat.id).seal = addPublishSeal(H, C, world.guilds, pieces.get(publishSeat.id).h);
const revisionSeat = world.seats.find(s => s.workspace === 'revision-bindery');
if (revisionSeat) {
  const seat = pieces.get(revisionSeat.id);
  seat.bindery = addRevisionBindery(H, C, guildColor(revisionSeat.guild), seat.h);
}
const readerSeat = world.seats.find(s => s.workspace === 'line-reader');
if (readerSeat) {
  const seat = pieces.get(readerSeat.id);
  seat.reader = addLineReader(H, C, guildColor(readerSeat.guild), seat.h);
}
const audienceId = world.seats.find(s => s.workspace === 'audience-booth')?.id;
if (pieces.has(audienceId)) {
  const seat = pieces.get(audienceId);
  seat.h.group.rotation.y = 0;
  seat.audience = addAudienceBooth(H, C, world.guilds, seat.h);
}
const liveSeat = world.seats.find(s => s.workspace === 'live-bell');
if (liveSeat) pieces.get(liveSeat.id).bell = addLiveBell(H, C, pieces.get(liveSeat.id).h);
const ribbonSeat = world.seats.find(s => s.workspace === 'score-ribbons');
if (ribbonSeat) {
  const seat = pieces.get(ribbonSeat.id);
  seat.h.group.rotation.y = 0;
  seat.ribbons = addScoreRibbons(H, C, guildColor(ribbonSeat.guild), seat.h);
}
const feedbackSeat = world.seats.find(s => s.workspace === 'feedback-envelope');
if (feedbackSeat) {
  const seat = pieces.get(feedbackSeat.id);
  seat.h.group.rotation.y = 0;
  seat.envelope = addFeedbackEnvelope(H, C, guildColor(feedbackSeat.guild), seat.h);
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace === 'rank-file') addRankFile(H, C, guildColor(seat.rec.guild), seat.h);
}
const rollbackSeat = world.seats.find(s => s.workspace === 'rollback-wheel');
if (rollbackSeat) {
  const seat = pieces.get(rollbackSeat.id);
  seat.wheel = addRollbackWheel(H, C, guildColor(rollbackSeat.guild), seat.h);
}
const intakeId = world.seats.find(s => s.workspace === 'intake-counter')?.id;
const intake = pieces.get(intakeId);
if (intake) intake.docket = addIntakeDocket(H, C, world.guilds, intake.h);
if (herald) herald.replyTickets = addReplyTickets(H, C, guildColor('grader'), herald.h);
const ticketOfficeId = world.seats.find(s => s.workspace === 'ticket-office')?.id;
if (pieces.has(ticketOfficeId)) {
  const seat = pieces.get(ticketOfficeId);
  seat.ticketOffice = addTicketOffice(H, C, guildColor(seat.rec.guild), seat.h);
}
const campaignId = world.seats.find(s => s.workspace === 'campaign-packet')?.id;
const campaignSeat = pieces.get(campaignId);
if (campaignSeat) campaignSeat.packet = addCampaignPacket(H, C, guildColor(campaignSeat.rec.guild), campaignSeat.h);
const folioId = world.seats.find(s => s.workspace === 'bindery-folio')?.id;
const folioSeat = pieces.get(folioId);
if (folioSeat) folioSeat.folio = addBinderyFolio(H, C, guildColor(folioSeat.rec.guild), folioSeat.h);
const menderId = world.seats.find(s => s.workspace === 'lamp-mender')?.id;
const menderSeat = pieces.get(menderId);
if (menderSeat) menderSeat.mender = addLampMender(H, C, guildColor(menderSeat.rec.guild), menderSeat.h);
const libraryId = libraryPlot?.id;
const librarySeat = pieces.get(libraryId);
if (librarySeat) librarySeat.library = addLendingLibrary(H, C, guildColor(librarySeat.rec.guild), librarySeat.h);
const wingbeatSeat = world.seats.find(s => s.workspace === 'wingbeat-drum');
if (wingbeatSeat) {
  const seat = pieces.get(wingbeatSeat.id);
  seat.drum = addWingbeatDrum(H, C, guildColor(wingbeatSeat.guild), seat.h);
}
const examinerId = world.seats.find(s => s.workspace === 'trial-balance')?.id;
const examiner = pieces.get(examinerId);
if (examiner) examiner.balance = addTrialBalance(H, C, guildColor(examiner.rec.guild), examiner.h);
const connectId = world.seats.find(s => s.workspace === 'calling-card-case')?.id;
const connect = pieces.get(connectId);
if (connect) connect.callingCards = addCallingCardCase(H, C, guildColor(connect.rec.guild), connect.h);
const archiveId = world.seats.find(s => s.workspace === 'branch-archive')?.id;
const archiveSeat = pieces.get(archiveId);
if (archiveSeat) archiveSeat.archive = addBranchArchive(H, C, guildColor(archiveSeat.rec.guild), archiveSeat.h);
const profileId = world.seats.find(s => s.workspace === 'profile-works')?.id;
const profileSeat = pieces.get(profileId);
if (profileSeat) profileSeat.profile = addProfileWorks(H, C, guildColor(profileSeat.rec.guild), profileSeat.h);
const crankSeatId = world.seats.find(s => s.workspace === 'crank-theatre')?.id;
const crankSeat = pieces.get(crankSeatId);
if (crankSeat) crankSeat.crank = addCrankTheatre(H, C, guildColor(crankSeat.rec.guild), crankSeat.h);
const flightBriefId = world.seats.find(s => s.workspace === 'flight-brief')?.id;
const briefSeat = pieces.get(flightBriefId);
if (briefSeat) briefSeat.flightBrief = addFlightBrief(H, C, guildColor(briefSeat.rec.guild), briefSeat.h);
const turnTicketId = world.seats.find(s => s.workspace === 'turn-ticket')?.id;
const fastGrade = pieces.get(turnTicketId);
if (fastGrade) fastGrade.turnTicket = addTurnTicket(H, C, guildColor(fastGrade.rec.guild), fastGrade.h);
const competitionId = world.seats.find(s => s.workspace === 'bridge-workshop')?.id;
const competition = pieces.get(competitionId);
if (competition) competition.bridges = addBridgeWorkshop(H, C, world.guilds, competition.h);
const playbookId = world.seats.find(s => s.workspace === 'approval-loft')?.id;
const playbook = pieces.get(playbookId);
if (playbook) playbook.loft = addApprovalLoft(H, C, guildColor(playbook.rec.guild), playbook.h);
const backfillId = world.seats.find(s => s.workspace === 'backfill-docket')?.id;
const backfill = pieces.get(backfillId);
if (backfill) {
  backfill.h.group.rotation.y = 0;
  backfill.backfill = addBackfillDocket(H, C, guildColor(backfill.rec.guild), backfill.h);
}
const skillsId = world.seats.find(s => s.workspace === 'seed-proof-press')?.id;
const skillsSeat = pieces.get(skillsId);
if (skillsSeat) {
  skillsSeat.h.group.rotation.y = 0;
  skillsSeat.press = addSeedProofPress(H, C, guildColor(skillsSeat.rec.guild), skillsSeat.h);
}
const resetRoomId = world.seats.find(s => s.workspace === 'reset-room')?.id;
const resetSeat = pieces.get(resetRoomId);
if (resetSeat) resetSeat.resetRoom = addResetRoom(H, C, guildColor(resetSeat.rec.guild), resetSeat.h);
const fieldGuideId = world.seats.find(s => s.workspace === 'tool-field-guide')?.id;
const hourglassId = world.seats.find(s => s.workspace === 'coin-hourglass')?.id;
const mergeBridgeId = world.seats.find(s => s.workspace === 'merge-drawbridge')?.id;
const eventDrumId = world.seats.find(s => s.workspace === 'event-drum')?.id;
const pennyTestId = world.seats.find(s => s.workspace === 'penny-test')?.id;
const herbariumId = world.seats.find(s => s.workspace === 'browser-herbarium')?.id;
const seedHatchId = world.seats.find(s => s.workspace === 'seed-hatch')?.id;
const websitePlaybookId = world.seats.find(s => s.workspace === 'parcel-playbook')?.id;
const engineerId = world.seats.find(s => s.workspace === 'key-bench')?.id;
const cuckooId = world.seats.find(s => s.workspace === 'cuckoo-clock')?.id;
const sorterId = world.seats.find(s => s.workspace === 'guild-sorting-desk')?.id;
const orderLoomId = world.seats.find(s => s.workspace === 'order-loom')?.id;
const dawnWatchId = world.seats.find(s => s.workspace === 'dawn-watch')?.id;
const scanSeat = pieces.get(dawnWatchId);
if (scanSeat) {
  scanSeat.h.group.rotation.y = 0;
  scanSeat.dawnWatch = addDawnWatch(H, C, guildColor(scanSeat.rec.guild), scanSeat.h);
}
const editionSeat = world.seats.find(s => s.workspace === 'edition-stall');
if (editionSeat) {
  const publisher = pieces.get(editionSeat.id);
  publisher.h.group.rotation.y = 0;
  publisher.edition = addEditionStall(H, C, world.guilds, publisher.h);
}
const planWriterId = world.seats.find(s => s.workspace === 'plan-desk')?.id;
const planWriter = pieces.get(planWriterId);
if (planWriter) planWriter.planWheel = addPlanCounter(H, C, guildColor('tools'), planWriter.h);
const weekFanId = world.seats.find(s => s.workspace === 'week-fan')?.id;
const analyst = world.seats.find(s => s.workspace === 'darning-loom');
if (analyst) {
  const seat = pieces.get(analyst.id);
  seat.h.group.rotation.y = 0;
  seat.loom = addDarningLoom(H, C, guildColor(analyst.guild), seat.h);
}
const registerSeat = world.seats.find(s => s.workspace === 'harness-register');
if (registerSeat) {
  const seat = pieces.get(registerSeat.id);
  seat.h.group.rotation.y = 0;
  seat.register = addHarnessRegister(H, C, guildColor(registerSeat.guild), seat.h);
}
const passSeat = world.seats.find(s => s.workspace === 'harness-pass');
if (passSeat) {
  const seat = pieces.get(passSeat.id);
  seat.h.group.rotation.y = 0;
  seat.pass = addHarnessPass(H, C, guildColor(passSeat.guild), seat.h);
}
const dailyId = world.seats.find(s => s.workspace === 'sunrise-theatre')?.id;
const daily = pieces.get(dailyId);
if (daily) {
  daily.h.group.rotation.y = 0;
  daily.sunrise = addSunriseTheatre(H, C, guildColor(daily.rec.guild), daily.h);
}
const tailorSeat = world.seats.find(s => s.workspace === 'replacement-tailor');
if (tailorSeat) {
  const seat = pieces.get(tailorSeat.id);
  seat.tailor = addReplacementTailor(H, C, world.guilds, seat.h);
  seat.fittingPattern = addFittingPattern(H, C, guildColor(seat.rec.guild), seat.h);
  H.onRestart(() => pieces.get(tailorSeat.id)?.fittingPattern?.reset());
}
const crossingId = world.seats.find(s => s.workspace === 'lockdown-crossing')?.id;
const crossing = pieces.get(crossingId);
if (crossing) crossing.crossing = addLockdownCrossing(H, C, world.guilds, crossing.h);
const latchSeatId = world.seats.find(s => s.workspace === 'latch-works')?.id;
const latchSeat = pieces.get(latchSeatId);
if (latchSeat) {
  latchSeat.latchWorks = addLatchWorks(H, C, guildColor(latchSeat.rec.guild), latchSeat.h);
  H.onRestart(() => pieces.get(latchSeatId)?.latchWorks?.reset());
}
if (proofSeat) proofSeat.folioTally = addProofFolio(H, C, guildColor(proofSeat.rec.guild), proofSeat.h);
const leaderId = world.seats.find(s => s.workspace === 'waybill-office')?.id;
const leader = pieces.get(leaderId);
if (leader) {
  leader.waybills = addWaybillOffice(H, C, world.guilds, leader.h);
  H.onRestart(() => pieces.get(leaderId)?.waybills?.reset());
}
const specialistId = world.seats.find(s => s.workspace === 'pairing-wheel')?.id;
const specialist = pieces.get(specialistId);
if (specialist) {
  specialist.pairingWheel = addPairingWheel(H, C, world.guilds, specialist.h);
  H.onRestart(() => pieces.get(specialistId)?.pairingWheel?.reset());
}
const watchSeatId = world.seats.find(s => s.workspace === 'watch-belfry')?.id;
const watchSeat = pieces.get(watchSeatId);
if (watchSeat) {
  watchSeat.belfry = addWatchBelfry(H, C, guildColor(watchSeat.rec.guild), watchSeat.h);
  H.onRestart(() => pieces.get(watchSeatId)?.belfry?.reset());
}
const chargeSeatId = world.seats.find(s => s.workspace === 'charge-file')?.id;
const chargeSeat = pieces.get(chargeSeatId);
if (chargeSeat) {
  chargeSeat.chargeFile = addChargeFile(H, C, world.guilds, chargeSeat.h);
  H.onRestart(() => pieces.get(chargeSeatId)?.chargeFile?.reset());
}
const architectId = world.seats.find(s => s.workspace === 'architect-easel')?.id;
const architect = pieces.get(architectId);
if (architect) {
  architect.easel = addArchitectEasel(H, C, guildColor(architect.rec.guild), architect.h);
  H.onRestart(() => pieces.get(architectId)?.easel?.reset());
}
const lanternId = world.seats.find(s => s.workspace === 'watch-lantern')?.id;
const watchkeeper = pieces.get(lanternId);
if (watchkeeper) {
  watchkeeper.watchLantern = addWatchLantern(H, C, guildColor(watchkeeper.rec.guild), watchkeeper.h);
  H.onRestart(() => pieces.get(lanternId)?.watchLantern?.reset());
}
const benchmarkId = world.seats.find(s => s.workspace === 'timing-bench')?.id;
const benchmark = pieces.get(benchmarkId);
if (benchmark) {
  benchmark.timingSlips = addTimingSlips(H, C, guildColor(benchmark.rec.guild), benchmark.h);
  H.onRestart(() => pieces.get(benchmarkId)?.timingSlips?.reset());
}
let liveBoardSeen = false;
if (intake) intake.intakePocket = addIntakePocket(H, C, intake.h);
const builderId = world.seats.find(s => s.workspace === 'builder-bench')?.id;
const builder = pieces.get(builderId);
if (builder) builder.jobFlags = addBuilderFlags(H, C, guildColor('tools'), builder.h);
if (proofSeat) {
  proofSeat.proofGauge = addProofGauge(H, C, guildColor(proofSeat.rec.guild), proofSeat.h);
  H.onStep((t, dt) => pieces.get(proofSeatId)?.proofGauge?.step(dt));
  H.onRestart(() => pieces.get(proofSeatId)?.proofGauge?.reset());
}
const researcherId = world.seats.find(s => s.workspace === 'source-catalogue')?.id;
const researcher = pieces.get(researcherId);
if (researcher) {
  researcher.answerCard = addAnswerCard(H, C, researcher.h);
  H.onStep((t, dt) => pieces.get(researcherId)?.answerCard?.step(dt));
  H.onRestart(() => pieces.get(researcherId)?.answerCard?.reset());
}
if (intake) {
  intake.copybook = addLampCopybook(H, C, intake.h);
  H.onRestart(() => pieces.get(intakeId)?.copybook?.reset());
}
const phoneId = world.seats.find(s => s.workspace === 'phone-exchange')?.id;
const phone = pieces.get(phoneId);
if (phone) {
  phone.callDrum = addCallDrum(H, C, guildColor(phone.rec.guild), phone.h);
  H.onStep((t, dt) => pieces.get(phoneId)?.callDrum?.step(dt));
  H.onRestart(() => pieces.get(phoneId)?.callDrum?.reset());
}
if (herald) {
  herald.dispatchSeal = addDispatchSeal(H, C, guildColor('grader'), herald.h);
  H.onStep((t, dt) => pieces.get(heraldId)?.dispatchSeal?.step(dt));
  H.onRestart(() => pieces.get(heraldId)?.dispatchSeal?.reset());
}
const chaseId = world.seats.find(s => s.workspace === 'chase-clock')?.id;
const chase = pieces.get(chaseId);
if (chase) {
  chase.chaseDrum = addChaseDrum(H, C, guildColor(chase.rec.guild), chase.h);
  H.onStep((t, dt) => pieces.get(chaseId)?.chaseDrum?.step(dt));
}
if (planWriter) {
  planWriter.bellFoldout = addBellFoldout(H, C, guildColor('tools'), planWriter.h);
  H.onStep((t, dt) => pieces.get(planWriterId)?.bellFoldout?.step(dt));
  H.onRestart(() => pieces.get(planWriterId)?.bellFoldout?.reset());
}
const askId = world.seats.find(s => s.workspace === 'owner-typewriter')?.id;
const askSeat = pieces.get(askId);
if (askSeat) {
  askSeat.replyEnvelope = addReplyEnvelope(H, C, guildColor('grader'), askSeat.h);
  H.onStep((t, dt) => pieces.get(askId)?.replyEnvelope?.step(dt));
}
const scribeId = world.seats.find(s => s.workspace === 'scribe-inkwell')?.id;
const scribe = pieces.get(scribeId);
if (scribe) {
  scribe.handoff = addCanaryHandoff(H, C, guildColor('sheriff'), scribe.h);
  H.onStep((t, dt) => pieces.get(scribeId)?.handoff?.step(dt));
  H.onRestart(() => pieces.get(scribeId)?.handoff?.reset());
}
const storyboardSeat = world.seats.find(s => s.workspace === 'storyboard-counter');
if (storyboardSeat) {
  const seat = pieces.get(storyboardSeat.id);
  seat.quote = addStoryboardQuote(H, C, guildColor(storyboardSeat.guild), seat.h);
  H.onStep((t, dt) => pieces.get(storyboardSeat.id)?.quote?.step(dt));
  H.onRestart(() => pieces.get(storyboardSeat.id)?.quote?.reset());
}
if (askSeat) {
  askSeat.replyIndex = addReplyIndex(H, C, guildColor('grader'), askSeat.h, askSeat.replyEnvelope);
  H.onStep(() => pieces.get(askId)?.replyIndex?.pose());
}
if (builder) builder.updateBenchTicket = addBenchTicket(H, C, guildColor('tools'), builder.h, builder.jobFlags.rack);
for (const seat of pieces.values()) {
  if (seat.rec.workspace !== 'canary-loft') continue;
  const loft = seat.h.pivot.getObjectByName('Release Keeper’s canary loft');
  seat.canaryLatch = addCanaryLatch(H, C, guildColor('tools'), seat.h, loft);
  H.onStep((t, dt) => pieces.get(seat.rec.id)?.canaryLatch?.step(dt));
  H.onRestart(() => pieces.get(seat.rec.id)?.canaryLatch?.reset());
}
const mergeSeat = pieces.get(mergeBridgeId);
if (mergeSeat) {
  const landing = mergeSeat.h.pivot.getObjectByName('Release Keeper landing');
  mergeSeat.pennant = addVerifiedPennant(H, C, guildColor(mergeSeat.rec.guild), mergeSeat.h, landing);
}
if (chase) {
  chase.claimPocket = addClaimPocket(H, C, guildColor(chase.rec.guild), chase.h);
  H.onStep((t, dt) => pieces.get(chaseId)?.claimPocket?.step(dt));
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace !== 'receipt-abacus') continue;
  const counter = seat.h.pivot.getObjectByName('Data Guild receipt abacus');
  seat.receiptCarbon = addReceiptCarbon(H, C, world.guilds, seat.h, counter);
  H.onStep((t, dt) => pieces.get(seat.rec.id)?.receiptCarbon?.step(dt));
  H.onRestart(() => pieces.get(seat.rec.id)?.receiptCarbon?.reset());
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace !== 'swatch-table') continue;
  const table = seat.h.pivot.getObjectByName('Design Guild swatch table');
  seat.shopProof = addParcelShopProof(H, C, world.guilds, seat.h, table);
  H.onStep((t, dt) => pieces.get(seat.rec.id)?.shopProof?.step(dt));
  H.onRestart(() => pieces.get(seat.rec.id)?.shopProof?.reset());
}
const reviewer = world.seats.find(s => s.workspace === 'review-desk');
if (reviewer) {
  const seat = pieces.get(reviewer.id);
  seat.bellProof = addBellProof(H, C, guildColor(reviewer.guild), seat.h);
  H.onStep((t, dt) => pieces.get(reviewer.id)?.bellProof?.step(dt));
  H.onRestart(() => pieces.get(reviewer.id)?.bellProof?.reset());
}
if (askSeat) {
  askSeat.replyThumb = addReplyThumbTab(H, C, guildColor('grader'), askSeat.h, askSeat.replyIndex.root);
  H.onStep(() => pieces.get(askId)?.replyThumb?.pose());
}
const qcSeat = world.seats.find(s => s.workspace === 'contact-viewer');
if (qcSeat) {
  const seat = pieces.get(qcSeat.id);
  const sheet = seat.h.pivot.getObjectByName('Three-frame gaze contact sheet');
  seat.gazeRetake = addGazeRetake(H, C, guildColor(qcSeat.guild), seat.h, sheet);
  H.onStep((t, dt) => pieces.get(qcSeat.id)?.gazeRetake?.step(dt));
  H.onRestart(() => pieces.get(qcSeat.id)?.gazeRetake?.reset());
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace !== 'splice-booth') continue;
  const booth = seat.h.pivot.getObjectByName('Studio splice booth');
  seat.captionBook = addCaptionLeaves(H, C, guildColor(seat.rec.guild), seat.h, booth);
  H.onStep((t, dt) => pieces.get(seat.rec.id)?.captionBook?.step(dt));
  H.onRestart(() => pieces.get(seat.rec.id)?.captionBook?.reset());
}
if (proofSeat) {
  proofSeat.checkTickets = addCheckTicketBook(H, C, guildColor(proofSeat.rec.guild), proofSeat.h);
  H.onStep((t, dt) => pieces.get(proofSeatId)?.checkTickets?.step(dt));
  H.onRestart(() => pieces.get(proofSeatId)?.checkTickets?.reset());
}
const monitorId = world.seats.find(s => s.workspace === 'signal-box')?.id;
const monitor = pieces.get(monitorId);
const monitorBox = monitor?.h.pivot.getObjectByName('Monitor signal box');
const watchBird = pieces.get(cuckooId)?.h.pivot.getObjectByName('Monitor cuckoo');
if (monitorBox && watchBird) {
  monitor.watchShutters = addWatchShutters(H, C, guildColor(monitor.rec.guild), monitorBox, watchBird);
  H.onStep((t, dt) => pieces.get(monitorId)?.watchShutters?.step(dt, REDUCE, pieces.has(cuckooId)));
  H.onRestart(() => {
    const clock = pieces.get(cuckooId);
    if (clock?.watchCalled) clock.cuckoo.flip(true);
    else clock?.cuckoo.step(1);
    if (clock) clock.watchCalled = false;
    pieces.get(monitorId)?.watchShutters?.step(0, true, !!clock);
  });
}
if (intake?.intakePocket) {
  intake.addressFlap = addIntakeAddressFlap(H, C, intake.h, intake.intakePocket.pocket);
  H.onStep((t, dt) => pieces.get(intakeId)?.addressFlap?.step(dt));
  H.onRestart(() => pieces.get(intakeId)?.addressFlap?.reset());
}
const witnessSeat = world.seats.find(s => s.workspace === 'witness-ticket');
const witness = pieces.get(witnessSeat?.id);
const punchedTicket = witness?.h.pivot.getObjectByName('Three punched test windows');
if (punchedTicket) {
  witness.bellWitness = addBellWitness(H, C, guildColor(witnessSeat.guild), witness.h, punchedTicket);
  H.onStep((t, dt) => pieces.get(witnessSeat.id)?.bellWitness?.step(dt));
  H.onRestart(() => pieces.get(witnessSeat.id)?.bellWitness?.reset());
}
for (const seat of pieces.values()) {
  if (seat.rec.workspace !== 'rank-file') continue;
  const file = seat.h.pivot.getObjectByName('SEO Guild rank file');
  seat.rankSight = addRankSight(H, C, guildColor(seat.rec.guild), seat.h, file);
  H.onStep((t, dt) => pieces.get(seat.rec.id)?.rankSight?.step(dt));
  H.onRestart(() => pieces.get(seat.rec.id)?.rankSight?.reset());
}
if (leader) leader.forwardingTickets = addForwardingTickets(H, C, world.guilds, leader.h);
if (librarySeat) {
  librarySeat.townBirds = addTownBirds(H, C, guildColor(librarySeat.rec.guild), librarySeat.h);
  H.onStep((t, dt) => pieces.get(libraryId)?.townBirds?.step(dt));
  H.onRestart(() => pieces.get(libraryId)?.townBirds?.reset());
}
const judgeId = world.seats.find(s => s.workspace === 'appeals-counter')?.id;
const judge = pieces.get(judgeId);
const appealsCounter = judge?.h.pivot.getObjectByName('Judge’s concertina appeals counter');
if (appealsCounter) {
  judge.appealDocket = addAppealDocket(H, C, world.guilds, judge.h, appealsCounter);
  H.onStep((t, dt) => pieces.get(judgeId)?.appealDocket?.step(dt));
  H.onRestart(() => pieces.get(judgeId)?.appealDocket?.reset());
}

const scout = world.seats.find(s => s.workspace === 'scout-observatory');
const observatory = pieces.get(scout?.id);
const scoutTower = observatory?.h.pivot.getObjectByName('Tool Scout observatory');
const skyDial = scanSeat?.h.pivot.getObjectByName('Sun and moon dial');
if (scoutTower && skyDial) {
  observatory.scoutOwl = addScoutOwl(H, C, guildColor(scout.guild), observatory.h, scoutTower);
  H.onStep(() => pieces.get(scout.id)?.scoutOwl?.sync(pieces.has(dawnWatchId) ? skyDial : null));
}

const ticketSeat = pieces.get(ticketOfficeId);
const fairBooth = ticketSeat?.h.pivot.getObjectByName('Hare Fair ticket office');
if (fairBooth) {
  ticketSeat.syncFairgoers = addFairgoers(H, C, guildColor(ticketSeat.rec.guild), ticketSeat.h, fairBooth);
  H.onStep(() => pieces.get(ticketOfficeId)?.syncFairgoers?.());
}

const framingId = world.seats.find(s => s.workspace === 'framing-camera')?.id;
const framingSeat = pieces.get(framingId);
const studioCamera = framingSeat?.h.pivot.getObjectByName('Studio framing camera');
if (studioCamera) {
  framingSeat.loftCrop = addLoftCrop(H, C, guildColor(framingSeat.rec.guild), framingSeat.h, studioCamera);
  H.onStep((t, dt) => pieces.get(framingId)?.loftCrop?.step(dt));
  H.onRestart(() => pieces.get(framingId)?.loftCrop?.reset());
}

const treasurerId = world.seats.find(s => s.workspace === 'counting-house')?.id;
const treasurer = pieces.get(treasurerId);
const countingHouse = treasurer?.h.pivot.getObjectByName('Treasurer’s counting house');
if (countingHouse) {
  treasurer.capDial = addCapDial(H, C, guildColor(treasurer.rec.guild), guildColor('grader'), treasurer.h, countingHouse);
  H.onStep((t, dt) => pieces.get(treasurerId)?.capDial?.step(dt));
  H.onRestart(() => pieces.get(treasurerId)?.capDial?.reset());
}

for (const seat of pieces.values()) {
  if (seat.rec.workspace !== 'tool-lab-pocket') continue;
  const pocket = seat.h.pivot.getObjectByName('Tool Lab bellows pocket');
  if (!pocket) continue;
  seat.commaBook = addCommaBook(H, C, guildColor(seat.rec.guild), seat.h, pocket);
  H.onStep((t, dt) => pieces.get(seat.rec.id)?.commaBook?.step(dt));
  H.onRestart(() => pieces.get(seat.rec.id)?.commaBook?.reset());
}

const wingbeat = pieces.get(wingbeatSeat?.id);
const pictureDrum = wingbeat?.h.pivot.getObjectByName('Dove picture drum');
if (pictureDrum) {
  const poseDove = addDrumDove(H, C, guildColor(wingbeat.rec.guild), wingbeat.h, pictureDrum);
  poseDove(wingbeat.h.p);
  H.onStep(() => { if (pieces.has(wingbeatSeat.id)) poseDove(wingbeat.h.p); });
}

const callAxle = phone?.h.pivot.getObjectByName('Practice call axle');
if (callAxle) {
  const poseTable = addExchangeTable(H, C, guildColor(phone.rec.guild), phone.h, callAxle);
  H.onStep(() => { if (pieces.has(phoneId)) poseTable(phone.h.p); });
  H.onRestart(() => poseTable(phone.h.p));
}

for (const seat of pieces.values()) {
  if (seat.rec.workspace !== 'swatch-table') continue;
  const table = seat.h.pivot.getObjectByName('Design Guild swatch table');
  seat.kingfisher = addKingfisherProof(H, C, world.guilds, seat.h, table);
  H.onStep((t, dt) => pieces.get(seat.rec.id)?.kingfisher?.step(dt));
  H.onRestart(() => pieces.get(seat.rec.id)?.kingfisher?.reset());
}

if (chase?.claimPocket) {
  chase.claimDividers = addClaimDividers(H, C, guildColor(chase.rec.guild), chase.h, chase.claimPocket.pocket);
  H.onStep((t, dt) => pieces.get(chaseId)?.claimDividers?.step(dt));
  H.onRestart(() => pieces.get(chaseId)?.claimDividers?.reset());
}

const revision = pieces.get(revisionSeat?.id);
if (revision?.bindery) revision.bindery = addCartSpan(H, C, guildColor(revision.rec.guild), revision.h, revision.bindery);

const linePrinter = pieces.get(readerSeat?.id);
if (linePrinter?.reader) {
  linePrinter.reader = addLineLeaves(H, C, linePrinter.h, linePrinter.reader);
  H.onRestart(() => pieces.get(readerSeat.id)?.reader?.reset());
}

const belfry = pieces.get(liveSeat?.id);
if (belfry?.bell) {
  belfry.bell = roostAtBell(H, C, guildColor('sheriff'), belfry.h, belfry.bell);
  H.onRestart(() => pieces.get(liveSeat.id)?.bell?.reset());
}

const seedPacker = pieces.get(orderLoomId);
if (seedPacker?.orderLoom) {
  seedPacker.orderLoom = addSeedPacketTray(H, C, guildColor(seedPacker.rec.guild), seedPacker.h, seedPacker.orderLoom);
  H.onRestart(() => pieces.get(orderLoomId)?.orderLoom?.reset());
}

const repairs = pieces.get(feedbackSeat?.id);
if (repairs?.envelope) {
  repairs.envelope = addCartReceipt(H, C, guildColor(repairs.rec.guild), repairs.h, repairs.envelope);
  H.onRestart(() => pieces.get(feedbackSeat.id)?.envelope?.reset());
}

const leaderboard = pieces.get(ribbonSeat?.id);
if (leaderboard?.ribbons) {
  leaderboard.ribbons = addRibbonVane(H, C, world.guilds, leaderboard.h, leaderboard.ribbons);
  H.onRestart(() => pieces.get(ribbonSeat.id)?.ribbons?.reset());
}

const botanist = pieces.get(herbariumId);
if (botanist?.herbarium) {
  const binding = botanist.h.pivot.getObjectByName('Browser Guild herbarium');
  botanist.herbarium = addSpecimenCrest(H, C, botanist.h, botanist.herbarium, binding);
  H.onRestart(() => pieces.get(herbariumId)?.herbarium?.reset());
}

if (architect?.easel) {
  architect.easel = addPassingBay(H, C, guildColor(architect.rec.guild), architect.h, architect.easel);
}

const depthSeatId = world.seats.find(s => s.workspace === 'depth-theatre')?.id;
const depthSeat = pieces.get(depthSeatId);
if (depthSeat) {
  const stage = depthSeat.h.group.getObjectByName('Plate and depth theatre');
  depthSeat.theatreKite = addTheatreKite(H, C, depthSeat.h, stage, guildColor(depthSeat.rec.guild));
  H.onStep((t, dt) => pieces.get(depthSeatId)?.theatreKite?.step(dt));
  H.onRestart(() => pieces.get(depthSeatId)?.theatreKite?.reset());
}

const lawSeat = world.seats.find(s => s.workspace === 'law-lectern');
const law = pieces.get(lawSeat?.id);
const lectern = law?.h.group.getObjectByName('Law Book lectern');
if (lectern) {
  law.sealSampler = addSealSampler(H, C, world.guilds, law.h, lectern);
  H.onStep((t, dt) => pieces.get(lawSeat.id)?.sealSampler?.step(dt));
  H.onRestart(() => pieces.get(lawSeat.id)?.sealSampler?.reset());
}

const postsId = world.seats.find(s => s.workspace === 'draft-calendar')?.id;
const posts = pieces.get(postsId);
const calendarStall = posts?.h.group.getObjectByName('Posts calendar stall');
if (calendarStall) {
  posts.draftWindow = addDraftWindow(H, C, guildColor(posts.rec.guild), posts.h, calendarStall);
  H.onStep((t, dt) => pieces.get(postsId)?.draftWindow?.step(dt));
  H.onRestart(() => pieces.get(postsId)?.draftWindow?.reset());
}

if (librarySeat) {
  librarySeat.atlas = addFoldAtlas(H, C, world.guilds, librarySeat.h);
  H.onStep(() => pieces.get(libraryId)?.atlas?.pose());
}

if (profileSeat) {
  profileSeat.profile = addMatchMoths(H, C, guildColor(profileSeat.rec.guild), profileSeat.h, profileSeat.profile);
  H.onRestart(() => pieces.get(profileId)?.profile?.reset());
}

const exchange = pieces.get(seedHatchId);
if (exchange?.seedHatch) {
  const shop = exchange.h.pivot.getObjectByName('MCP seed exchange');
  exchange.seedHatch = addStockPod(H, C, exchange.h, exchange.seedHatch, shop);
  H.onRestart(() => pieces.get(seedHatchId)?.seedHatch?.reset());
}

const pairingCabinet = specialist?.h.group.getObjectByName('Specialist’s pairing cabinet');
if (pairingCabinet) specialist.pairingWheel = addFinchSample(H, C, world.guilds, specialist.h, pairingCabinet, specialist.pairingWheel);

if (leader?.waybills && researcher?.answerCard) {
  const office = leader.waybills;
  leader.waybillQuill = leader.h.pivot.getObjectByName('Waybill quill');
  researcher.pigeonPost = addPigeonPost(H, C, world.guilds, researcher.h);
  const receiver = () => pieces.get(researcherId)?.pigeonPost;
  leader.waybills = {
    ...office,
    flip(reduced) {
      const message = office.flip(reduced);
      const post = receiver();
      if (!post) return message;
      post.show(!post.issued, reduced);
      return message + (post.issued ? ' Tap the quill to follow the letter.' : '');
    },
    reset() { office.reset(); receiver()?.show(false, true); },
  };
  H.onStep((t, dt) => receiver()?.step(dt));
}

const keeperId = world.seats.find(s => s.workspace === 'canary-loft')?.id;
const keeper = pieces.get(keeperId);
if (scribe?.handoff && keeper?.canaryLatch) {
  const board = scribe.handoff.board;
  const cover = board.getObjectByName('Canary cover');
  const loft = keeper.h.pivot.getObjectByName('Release Keeper’s canary loft');
  const blue = guildColor('sheriff');
  const outbound = addHandoffFeather(H, C, blue, scribe.h, 'Try latch');
  outbound.position.set(2.48, 1.40, -0.085);
  outbound.scale.setScalar(0.92);
  board.add(outbound);
  scribe.handoffFeather = outbound;

  const home = addHandoffFeather(H, C, blue, keeper.h, 'Read note', -1);
  home.position.set(-1.08, 1.32, 0.13);
  home.scale.setScalar(0.88);
  loft.add(home);
  keeper.handoffFeather = home;

  // A linkage at the spine swings the tucked feather out as the Scribe opens the cover.
  const turnFeather = () => {
    const open = THREE.MathUtils.smoothstep(-cover.rotation.y, 0.35, 2.54);
    outbound.rotation.y = Math.PI * (1 - open) + 0.08 * open;
  };
  turnFeather();
  H.onStep(turnFeather);
  H.onRestart(turnFeather);
}

const portraitSeat = pieces.get(audienceId);
if (portraitSeat?.audience) {
  portraitSeat.audience = addAudiencePortraits(H, C, world.guilds, portraitSeat.h, portraitSeat.audience);
}

const rankSeat = pieces.get(world.seats.find(s => s.workspace === 'rank-file')?.id);
const rankLeaf = rankSeat?.h.pivot.getObjectByName('2 DEC');
const binderyCover = folioSeat?.h.pivot.getObjectByName('Bindery · Bindery');
if (rankLeaf && binderyCover) {
  for (const [seat, other, leaf, x, y, label] of [
    [rankSeat, folioSeat, rankLeaf, -0.32, 3.21, 'Visit Bindery'],
    [folioSeat, rankSeat, binderyCover, 1.28, 3.66, 'Rank file'],
  ]) {
    const mark = binderyBookmark(H, C, seat.h, guildColor(other.rec.guild), label);
    mark.position.set(x, y, 0.060);
    leaf.add(mark);
    seat.bookmark = mark;
    seat.bookmarkTo = other.rec.id;
  }
}

const lampBench = menderSeat?.h.pivot.getObjectByName('Lamp mender’s bench');
if (lampBench) {
  menderSeat.mender = addLampRays(H, C, menderSeat.h, lampBench, menderSeat.mender);
  H.onRestart(() => pieces.get(menderId)?.mender?.reset());
}

if (archiveSeat?.archive) {
  archiveSeat.archive = addTrialPunches(H, C, guildColor(archiveSeat.rec.guild), archiveSeat.h, archiveSeat.archive);
  H.onRestart(() => pieces.get(archiveId)?.archive?.reset());
}

const bookstall = pieces.get(editionSeat?.id);
if (bookstall?.edition) {
  bookstall.edition = addSeedConcertina(H, C, guildColor(bookstall.rec.guild), bookstall.h, bookstall.edition);
  H.onRestart(() => pieces.get(editionSeat.id)?.edition?.reset());
}

function focusDesk(target, azim = 0) {
  const at = target.getWorldPosition(new THREE.Vector3());
  Object.assign(tg, { tx: at.x, tz: at.z, dist: MIN_DIST, azim });
  clampTG();
  if (REDUCE) Object.assign(tc, tg);
}

function followTicket(state) {
  const routes = {
    new: [intakeId, 'Intake letter pocket', p => p.intakePocket.reading()],
    dispatch: [heraldId, 'Herald’s dispatch window', p => p.replyDial.reading()],
    'waiting-owner': [askId, 'Reply envelope for the owner', p => p.replyEnvelope.read()],
    'waiting-3p': [chaseId, 'Third-party reply drum', p => p.chaseDrum.read()],
  };
  const [id, name, read] = routes[state];
  const seat = pieces.get(id);
  const target = seat?.h.group.getObjectByName(name);
  if (!target) { toast('That desk has folded away.', 3600); return; }
  focusDesk(target);
  toast(seat.rec.name + ' · ' + read(seat), 5000);
}
async function pollBoard() {
  // UPDATE 32: never wait on the box's tunnel: 2 s, then the copy the CDN publish saved (board.json)
  const get = (u, ms) => fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(ms) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const b = await get(window.API_BASE ? API + '/api/board' : CFG.board, 3000);   // server: ./api/board; static copy: ./board.json
  pieces.get(mergeBridgeId)?.pennant?.update(b);
  pieces.get(askId)?.replyEnvelope?.update(b, REDUCE);
  pieces.get(askId)?.replyIndex?.update(b);
  pieces.get(intakeId)?.intakePocket?.update(b, REDUCE);
  pieces.get(intakeId)?.addressFlap?.update(b);
  pieces.get(builderId)?.jobFlags?.update(b, REDUCE);
  pieces.get(builderId)?.updateBenchTicket?.(b);
  pieces.get(chaseId)?.chaseDrum?.update(b, REDUCE);
  pieces.get(chaseId)?.claimPocket?.update(b, REDUCE);
  pieces.get(chaseId)?.claimDividers?.update(b);
  pieces.get(planWriterId)?.planWheel?.show(b, REDUCE);
  const waitingProofs = new Set();
  const liveProofs = b?.source === 'live' && Array.isArray(b.events);
  if (liveProofs) updateWaitingProofs(waitingProofs, b.events);
  const grader = pieces.get(proofSeatId);
  grader?.checkTickets?.update(liveProofs ? waitingProofs : null);
  grader?.folioTally?.show(liveProofs ? waitingProofs.size : null, REDUCE);
  grader?.proofTray?.showWaiting(waitingProofs.size > 0, REDUCE);
  const replies = b?.source === 'live' && Array.isArray(b.events) ? waitingForOwner(b.events) : null;
  pieces.get(askId)?.replyThumb?.show(replies > 6);
  const windowSeat = pieces.get(heraldId);
  windowSeat?.replyDial?.show(replies, REDUCE);
  windowSeat?.replyTickets?.show(replies, REDUCE);
  if (!b) { srcEl.textContent = `${world.seats.length} seats · ${world.halls.length} halls · ledger not reachable`; return; }
  const fresh = b.events.filter((e) => !seen.has(e.id)); const first = seen.size === 0; b.events.forEach((e) => seen.add(e.id));
  if (b.source === 'live' && liveBoardSeen && fresh.some(e => e.type === 'order.state' && e.to === 'live')) {
    pieces.get(liveSeat?.id)?.bell?.ring(REDUCE);
  }
  liveBoardSeen = b.source === 'live';
  if (!first) fresh.forEach((e) => { const s = seatFor(e); if (s) pulse(s); });
  replay = b.events;
  srcEl.textContent = b.events.length
    ? `${world.seats.length} seats · ${world.halls.length} halls · ledger: ${b.events.length} latest events${b.modified ? ' · ' + b.modified.slice(0, 16).replace('T', ' ') : ''}`
    : `${world.seats.length} seats · ${world.halls.length} halls · no ledger events yet: a quiet town`;
  showOrders(b.events);
}
// the owner's orders, folded from the same events (ask from order.created; state from plan / report / grade)
function showOrders(events) {
  const o = new Map();
  for (const e of events) {
    if (!e.order) continue;
    const r = o.get(e.order) || { id: e.order, ask: '', state: 'open', grades: [] }; o.set(e.order, r);
    if (e.type === 'order.created') r.ask = e.ask || r.ask;
    else if (e.type === 'plan.written') r.state = 'planned';
    else if (e.type === 'task.reported') r.state = e.status === 'progress' ? 'building' : e.status;
    else if (e.type === 'grade.passed' || e.type === 'grade.failed') { r.state = e.type === 'grade.passed' ? 'verified' : 'grade-failed'; if (e.score != null) r.grades.push(e.score); }
  }
  const box = document.getElementById('orders'); if (!box) return;
  box.hidden = !o.size; box.querySelector('summary').textContent = `Orders (${o.size})`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  box.querySelector('ol').innerHTML = [...o.values()].reverse().map((r) => `<li><span class="st ${esc(r.state)}">#${esc(r.id)} ${esc(r.state)}${r.grades.length ? ' · ' + esc(r.grades.at(-1)) : ''}</span><span class="ask" title="${esc(r.ask)}">${esc(r.ask || 'order ' + r.id)}</span></li>`).join('');
  if (!showOrders.opened && innerWidth >= 900) { box.open = true; showOrders.opened = true; }
}
setInterval(pollBoard, 4000); pollBoard();
setInterval(() => { if (!replay.length) return; const e = replay[ri++ % replay.length]; const s = seatFor(e); if (s) pulse(s); }, 1600);

// ---- go: rise in flat-stack order, then keep labels on their halls -----------------------------------------------
H.cue(0.2, () => H.setOpen(true));
H.start();
H.renderer.shadowMap.autoUpdate = false; H.renderer.shadowMap.needsUpdate = true;
// low-power tier (UPDATE 14: a slow desktop ran 1-2 fps): decided in the first ~2 s, not after 90 frames. It turns off
// the lens pass and the soft shadows (their shader is the heaviest part), hides the far tree ring, and caps the drawn
// pixels (~1.2 Mpx, about a 1440x830 frame at DPR 1, whatever the screen). ?low forces it, ?high keeps full quality.
function lowTier(why) {
  if (LOW) return; LOW = true; window.__paperFps = 60;
  window.__paperMaxDpr = Math.min(1, Math.sqrt(1.2e6 / (innerWidth * innerHeight)));
  const post = window.__papercraft.post; Object.assign(post.o, { lite: true, ao: 0, sharpen: 0, chroma: 0, grain: 0 }); post.apply();
  H.renderer.shadowMap.enabled = false; H.scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); });
  FAR.forEach((h) => { h.group.visible = false; });
  dispatchEvent(new Event('resize')); cam.fitted = false; console.info('low-power tier on:', why); window.__tierWhy = why;
}
if (Q.has('low')) lowTier('?low');
else if (!Q.has('high')) {   // count frames for 1.5 s after the first one: under 40 fps -> low tier (60 fps cap: a fine machine shows ~60)
  let n = 0, t0 = 0; setTimeout(() => requestAnimationFrame(function probe(t) { if (!t0) t0 = t; n++; if (t - t0 < 1500) return requestAnimationFrame(probe);
    const fps = (n - 1) * 1000 / (t - t0); window.__probeFps = fps; if (fps < 40) lowTier(`${fps.toFixed(0)} fps in the first 1.5 s`); }), 500); }   // skip the first shader-compile hitches
const fpsEl = document.getElementById('fps'); if (Q.has('fps') || Q.has('perf')) fpsEl.style.display = 'block';
const READY_MS = Math.round(performance.now()); window.__readyMs = READY_MS;   // ?perf: interactive time + fps + tier, read on any device
let fN = 0, fT = performance.now();
(function loop() { syncLabels(); fN++; const n = performance.now(); if (n - fT > 1000) { fpsEl.textContent = `${Math.round(fN * 1000 / (n - fT))} fps · ready ${(READY_MS / 1000).toFixed(1)} s · ${BAKE === 'replay' ? 'baked' : 'live print'} · ${LOW ? 'low power' : 'full'}`; window.__fps = fN * 1000 / (n - fT); fN = 0; fT = n; } requestAnimationFrame(loop); })();
window.__bakeMode = BAKE; if (BAKE === 'record') window.__bakePack = packBake;
document.getElementById('poster')?.classList.add('gone'); setTimeout(() => document.getElementById('poster')?.remove(), 1200);   // the live town fades in over the poster
window.__council = { world, pieces, cam, walk, roam, H, syncLabels, dropStar, buildHall, hito, lowTier, fold: (h) => H.fold(h, true, 0.05) };
