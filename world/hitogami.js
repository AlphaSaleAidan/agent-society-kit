// Hitogami, the man god of The Agent Society, and the white cloud world he is sealed in. design notes (UPDATE 20/21):
// he and his heaven are NOT paper (his builds in the town are): a smooth white man with a face and an easy smile, as if
// made of cloud, crisp-edged and softly glowing; an endless bright white cloud world, the paper town far below through
// a gap. Our own model from the brief's description (no ripped assets, no traced frames). The same jointed body carries an
// original set of mannerisms blended on springs. Notes and sources: plans/harness/council-world-1202/hitogami-concept.md,
// hitogami-moves.md.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';


export function createHitogami(H, { at, yaw = 0.5, look = {} }) {   // look: the theme's { robe, edge } colours
  // UPDATE 20: his body is NOT paper. A smooth white man, no anatomy, as if made of cloud, with crisp
  // edges and a soft glow, and his easy smile. Our own model from that description: lathe / capsule / sphere parts on
  // the same joints as before, one soft-white material with a rim glow, a thin pale outline shell for the crisp edge.
  const skin = new THREE.MeshStandardMaterial({ color: look.robe || '#e4cfbb', roughness: 0.6, metalness: 0, emissive: new THREE.Color('#fff3e8'), emissiveIntensity: 0.1 });   // lead 12-04: warm, lit by form (a strong glow flattened him)   // palette.md: near-white body, a hair warm
  skin.onBeforeCompile = (sh) => {   // rim light: the silhouette glows a little, like cloud lit from behind
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rim = pow(1.0 - clamp(dot(normalize(vViewPosition), -normal) * -1.0, 0.0, 1.0), 2.5);
      totalEmissiveRadiance += vec3(0.85, 0.9, 1.0) * rim * 0.55;`);
  };
  const edge = new THREE.MeshBasicMaterial({ color: '#d9e0d3', side: THREE.BackSide });   // palette.md: the faint green-grey line (#ebefe8, a step darker to read at distance)   // inverted hull: the crisp edge line
  const v3parts = [];   // the v3 capsule body: shown until the v4 sculpt loads (or always with ?v3, for side-by-side reviews)
  const part = (geo, parent, { x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1 } = {}) => {
    const m = new THREE.Mesh(geo, skin); v3parts.push(m); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    const e = new THREE.Mesh(geo, edge); e.scale.setScalar(1.035); m.add(e);
    m.castShadow = false; m.receiveShadow = false; parent.add(m); return m;
  };
  // joints are bones: the v4 skin follows the same pivots
  const pivot = (parent, x, y, z = 0) => { const g = new THREE.Bone(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; parent.add(g); return g; };
  const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 16);

  const root = new THREE.Group(); root.position.copy(at); root.rotation.order = 'YXZ'; root.rotation.y = yaw;
  const hips = pivot(root, 0, 0, 0);
  // torso: one smooth lathe (hips, waist, chest, shoulders, neck root), flattened front to back
  const prof = [[0.01, 0], [1.2, 0.05], [1.32, 0.6], [1.12, 1.6], [1.05, 2.2], [1.38, 3.2], [1.55, 4.1], [1.25, 4.7], [0.5, 5.0], [0.01, 5.05]].map(([r, y]) => new THREE.Vector2(r, y));
  part(new THREE.LatheGeometry(prof, 28), hips, { sz: 0.62 });
  for (const s of [-1, 1]) part(new THREE.SphereGeometry(0.62, 16, 12), hips, { x: s * 1.5, y: 4.45, sz: 0.8 });   // shoulder caps
  // head on a neck; the face is drawn on a soft decal (half-lidded eyes, faint brows, the easy smile)
  const neck = pivot(hips, 0, 4.85, 0.06);
  part(new THREE.CylinderGeometry(0.34, 0.4, 0.9, 14), neck, { y: 0.35 });
  const head = part(new THREE.SphereGeometry(0.82, 28, 20), neck, { y: 1.75, sy: 1.22, sz: 0.95 });
  const fc = document.createElement('canvas'); fc.width = fc.height = 256; const g = fc.getContext('2d');
  g.strokeStyle = '#3d4256'; g.lineCap = 'round';
  g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 22, 104); g.quadraticCurveTo(128 + s * 46, 116, 128 + s * 70, 102); g.stroke(); }   // closed, smiling eyes
  g.lineWidth = 4; g.globalAlpha = 0.45; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 22, 72); g.quadraticCurveTo(128 + s * 48, 64, 128 + s * 76, 74); g.stroke(); }  // brows
  g.globalAlpha = 0.35; g.beginPath(); g.moveTo(124, 120); g.lineTo(118, 150); g.lineTo(132, 152); g.stroke();                                                         // nose
  g.globalAlpha = 0.9; g.lineWidth = 6; g.beginPath(); g.moveTo(92, 182); g.quadraticCurveTo(130, 204, 168, 178); g.stroke();                                          // the easy smile
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.83, 24, 16, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.25, Math.PI * 0.5),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(fc), transparent: true, depthWrite: false }));
  face.rotation.y = -Math.PI / 2 + Math.PI / 2; head.add(face); v3parts.splice(v3parts.indexOf(head), 1);   // (the face moves to v4's head when it loads)   // the decal covers the front quarter of the head sphere
  // a soft haze of light round him (one additive sprite, cheap)
  const hc = document.createElement('canvas'); hc.width = hc.height = 128; const hg = hc.getContext('2d'), gr = hg.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(235,242,255,0.18)'); gr.addColorStop(1, 'rgba(235,242,255,0)'); hg.fillStyle = gr; hg.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.scale.set(16, 16, 1); halo.position.set(0, 3.5, -1.5); root.add(halo);
  // limbs hang from their joints (shoulder, elbow, hip, knee); hands and feet are soft ovals
  const side = (s) => {
    const sh = pivot(hips, s * 1.7, 4.45, 0.02); part(capsule(0.42, 1.9), sh, { y: -1.3 });
    const el = pivot(sh, 0, -2.45, 0.03); const fore = part(capsule(0.35, 1.8), el, { y: -1.2 });
    part(new THREE.SphereGeometry(0.4, 14, 10), fore, { y: -1.25, sx: 0.85, sy: 1.25, sz: 0.55 });
    const hp = pivot(hips, s * 0.62, 0.35, 0.05); part(capsule(0.55, 2.0), hp, { y: -1.4 });
    const kn = pivot(hp, 0, -2.75, 0.04); const shin = part(capsule(0.42, 2.0), kn, { y: -1.35 });
    part(new THREE.SphereGeometry(0.45, 14, 10), shin, { y: -1.45, z: 0.3, sx: 0.8, sy: 0.5, sz: 1.5 });
    return { sh, el, hp, kn };
  };
  const L = side(-1), R = side(1);

  // ---- v4 (UPDATE 22): one smooth sculpted body (hitogami/sculpt.py: our own SDF sculpt with real proportions, hands
  // with fingers, feet, a hairless head), skinned to the same joints, so the 8 mannerisms drive it unchanged ----------
  const faceAt = new THREE.Vector3(0, 1.92, 0.02);
  const bones = [hips, neck, L.sh, L.el, R.sh, R.el, L.hp, L.kn, R.hp, R.kn];   // order = hitogami-body.json "bones"
  const rest = bones.map((b) => { const m = new THREE.Matrix4(); for (let o = b; o && o !== root; o = o.parent) m.premultiply(new THREE.Matrix4().makeTranslation(o.position)); return m.invert(); });
  // UPDATE 32: the body (the biggest file after the atlas) loads only when wanted: on the way up to heaven, or once the
  // town has been on screen a few seconds and the page is idle; the light v3 figure stands in until then
  let bodyWanted = null; const wantBody = new Promise((res) => { bodyWanted = res; });
  const idle = globalThis.requestIdleCallback || ((f) => setTimeout(f, 200));
  if (new URLSearchParams(location.search).has('hito')) bodyWanted(); else setTimeout(() => idle(() => bodyWanted()), 6000);
  if (!new URLSearchParams(location.search).has('v3')) wantBody.then(() => Promise.all([fetch('./hitogami-body.json').then((r) => r.json()), fetch('./hitogami-body.bin').then((r) => r.arrayBuffer())]).then(([meta, buf]) => {
    if (meta.joints) {   // UPDATE 30: the MakeHuman body brings its own joint spots; the A-pose arms are turned down by the rig (restZ)
      const at_ = { neck, shL: L.sh, elL: L.el, shR: R.sh, elR: R.el, hpL: L.hp, knL: L.kn, hpR: R.hp, knR: R.kn };
      for (const k in meta.joints) at_[k].position.fromArray(meta.joints[k]);
      bones.forEach((b, i) => { const m = new THREE.Matrix4(); for (let q = b; q && q !== root; q = q.parent) m.premultiply(new THREE.Matrix4().makeTranslation(q.position)); rest[i].copy(m.invert()); });
      if (meta.restZ) { J.shLz[2] = meta.restZ.L; J.shRz[2] = meta.restZ.R; }
    }
    const n = meta.verts, t = meta.tris, I = meta.index32 ? Uint32Array : Uint16Array; let o = 0;
    const p16 = new Int16Array(buf, o, n * 3); o += n * 6; const idx = new I(buf.slice(o, o + t * 3 * I.BYTES_PER_ELEMENT)); o += t * 3 * I.BYTES_PER_ELEMENT;
    const bi = new Uint8Array(buf, o, n * 2); o += n * 2; const bw = new Uint8Array(buf, o, n); o += n; let ink = meta.ink ? new Uint8Array(buf, o, n) : null; if (ink && ink.every((v) => v === 255)) ink = null;   // no painted face: plain skin (12-03: the ink shader patch failed to compile on the CDN)   // his painted face (UPDATE 30): closed smiling eyes and the easy smile
    const pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = p16[i] * meta.scale;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = bi[i * 2]; si[i * 4 + 1] = bi[i * 2 + 1]; sw[i * 4] = bw[i] / 255; sw[i * 4 + 1] = 1 - bw[i] / 255; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); geo.computeVertexNormals();
    if (ink) { const col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = 0.35 + 0.65 * ink[i] / 255; col[i * 3] = v * 0.93; col[i * 3 + 1] = v * 0.95; col[i * 3 + 2] = v; } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
    { const nr = geo.attributes.normal.array; for (let i = 0; i < nr.length; i += 3) if (!(Math.abs(nr[i]) + Math.abs(nr[i + 1]) + Math.abs(nr[i + 2]) > 0.5)) { nr[i] = 0; nr[i + 1] = 1; nr[i + 2] = 0; } }   // degenerate marching-cubes slivers: a NaN normal would smear across the whole frame in the blur passes
    const skel = new THREE.Skeleton(bones, rest);
    const hull = edge.clone(); hull.color.set(look.edge || '#7d6656'); hull.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normalize(normal) * 0.03;'); };   // lead 12-04: a warm dark cut line, which also draws the closed lids and the lips
    const skin4 = skin.clone(); if (ink) skin4.vertexColors = true;
    skin4.transparent = true; skin4.opacity = 0.12; hull.transparent = true; hull.opacity = 0.45; hull.depthWrite = false;   // 12-05: about 90 % see-through, a ghost; the cut line keeps his shape   // baked ambient occlusion in the vertex colours (no shader patch: that one failed to compile on the CDN)
    for (const mat of [skin4, hull]) { const m = new THREE.SkinnedMesh(geo, mat); m.bind(skel, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; root.add(m); }
    for (const m of v3parts) m.visible = false;
    // lead 12-02: a robe of mist at his lap (it softens the crossed legs and the deep knee bend), and a soft glow over his face
    const glowTex = (a0) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, `rgba(250,250,248,${a0})`); gr.addColorStop(0.55, `rgba(245,246,244,${a0 * 0.6})`); gr.addColorStop(1, 'rgba(245,246,244,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    face.removeFromParent(); const fs = meta.faceScale || 1; face.scale.set(0.74 / 0.83 * fs, 0.92 / 0.83 * fs, 0.86 / 0.83 * fs); face.position.fromArray(meta.face || [0, 1.92, 0.02]); neck.add(face); faceAt.fromArray(meta.face || [0, 1.92, 0.02]); head.visible = false; if (meta.joints) face.visible = false;   /* 12-04: the v3 head sphere was never hidden (it showed as an oval round his face) */   // the MakeHuman head carries his face itself (a smooth mask, a faint painted smile)
    // 12-04: a solid, opaque body with real form: the white additive glow off, a darker soft halo BEHIND his head so the
    // silhouette reads, a warm key light from the front-left and a cool rim from behind
    halo.visible = false;
    const haloC = document.createElement('canvas'); haloC.width = haloC.height = 128; { const x = haloC.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(96,88,120,0.95)'); gr.addColorStop(0.55, 'rgba(140,132,164,0.6)'); gr.addColorStop(1, 'rgba(218,212,217,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }
    const haloT = new THREE.CanvasTexture(haloC); haloT.colorSpace = THREE.SRGBColorSpace;
    const haloS = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, fog: false })); haloS.position.copy(faceAt).add(new THREE.Vector3(0, 0.1, -1.6)); haloS.scale.set(5.5, 6.2, 1); neck.add(haloS);   // default draw order: renderOrder -1 drew it before the far cloud puffs, which covered it
    const key = new THREE.DirectionalLight('#fff1e0', 1.1); key.position.set(-6, 8, 9); key.target = root; root.add(key);
    const rim = new THREE.DirectionalLight('#dfe7ff', 0.9); rim.position.set(4, 6, -9); rim.target = root; root.add(rim);
    const glowAt = (x, y, z, sc, a0, over = false) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(a0), transparent: true, depthWrite: false, depthTest: !over, blending: THREE.AdditiveBlending, fog: false })); g.position.copy(faceAt).add(new THREE.Vector3(x, y, z)); g.scale.setScalar(sc); neck.add(g); return g; };
    glowAt(0, 0.3, 0.5, 2.4, 0.95, true);   // 12-05, face C: the face mostly hidden in glow
    const hv = meta.hand ? new THREE.Vector3().fromArray(meta.hand) : new THREE.Vector3(0, -3.1, 0.12); hand = () => R.el.localToWorld(hv.clone());          // the pointing fingertip
  })).catch(() => {});   // no body file: v3 stays

  // ---- mannerisms: poses are joint angles; the figure eases to the current pose on springs --------------------------
  // joints: root (lift y, lean x, roll z), spine (x, z), head (x, y, z), shoulders / elbows / hips / knees per side
  const J = {
    rootY: [root.position, 'y', at.y], rootX: [root.rotation, 'x'], rootZ: [root.rotation, 'z'],
    spineX: [hips.rotation, 'x'], spineZ: [hips.rotation, 'z'],
    headX: [neck.rotation, 'x'], headY: [neck.rotation, 'y'], headZ: [neck.rotation, 'z'],
    shLx: [L.sh.rotation, 'x'], shLz: [L.sh.rotation, 'z'], elLx: [L.el.rotation, 'x'], elLy: [L.el.rotation, 'y'],
    shRx: [R.sh.rotation, 'x'], shRz: [R.sh.rotation, 'z'], elRx: [R.el.rotation, 'x'], elRy: [R.el.rotation, 'y'],
    hpLx: [L.hp.rotation, 'x'], hpLy: [L.hp.rotation, 'y'], hpLz: [L.hp.rotation, 'z'], knLx: [L.kn.rotation, 'x'], knLy: [L.kn.rotation, 'y'],
    hpRx: [R.hp.rotation, 'x'], hpRy: [R.hp.rotation, 'y'], hpRz: [R.hp.rotation, 'z'], knRx: [R.kn.rotation, 'x'], knRy: [R.kn.rotation, 'y'],
  };
  // cross-legged float is home: thighs forward and splayed, shins folded across, hands resting on the knees
  const HOME = { rootY: 0, rootX: 0, rootZ: 0, spineX: 0.04, spineZ: 0, headX: 0.08, headY: 0, headZ: 0,
    shLx: -0.17, shLz: -0.05, elLx: -0.05, elLy: -0.6, shRx: -0.17, shRz: 0.05, elRx: -0.05, elRy: 0.6,
    hpLx: -2.34, hpLy: 0.67, hpLz: -1.66, knLx: 2.4, knLy: -0.62, hpRx: -2.34, hpRy: -0.67, hpRz: 1.66, knRx: 2.53, knRy: 0.62 };   // solved for the bones' YXZ order: thighs forward-out, knees up-out, shins crossed in front   // lead 12-02: a true tailor sit, not a squat: thighs forward and out with the knees turned up-out, shins crossed in front (angles solved for those directions)
  const MOVES = {
    float: {},                                                                     // cross-legged, drifting
    lounge: { rootX: -0.75, rootZ: 0.22, spineX: -0.15, headX: 0.35, headZ: 0.12, shLx: 0.75, shLz: -0.55, elLx: -0.2, // reclining on one elbow
      shRx: -0.35, shRz: 0.45, elRx: -1.1, hpLx: -1.1, hpLy: -0.2, hpLz: 0, knLx: 0.4, knLy: 0, hpRx: -1.75, hpRy: 0.3, hpRz: 0, knRx: 1.9, knRy: 0 },
    welcome: { headX: 0.05, shLx: -0.45, shLz: -1.25, elLx: -0.25, shRx: -0.45, shRz: 1.25, elRx: -0.25, spineX: -0.08 },    // open arms
    wave: { headZ: 0.12, shRx: -0.2, shRz: 2.5, elRx: 0, elRy: 0, wave: 1 },                                                 // right hand up, waving
    beckon: { spineX: 0.12, headX: 0.2, headZ: -0.1, shRx: -1.25, shRz: 0.3, elRx: -0.9, beckon: 1 },                     // "come closer"
    tilt: { headZ: 0.42, headY: 0.15, spineZ: -0.08, shLz: -0.2, shRz: 0.2 },                                              // curious head tilt
    smug: { headX: -0.12, headZ: -0.18, spineX: -0.1, shRx: -0.75, shRz: -0.05, elRx: -2.35, elRy: 0.4, shLx: -0.55, shLz: 0.15, elLx: -1.5, elLy: -0.7 }, // hand at chin, other arm across
    point: { spineX: 0.25, headX: 0.45, shRx: -1.05, shRz: 0.35, elRx: -0.15 },                                            // points down: he builds
  };
  let hand = () => { const v = new THREE.Vector3(0, 0.4, 0.1); R.el.children[0].localToWorld(v); return v; };
  const val = {}, vel = {}, tgt = {};
  for (const k in J) { val[k] = HOME[k]; vel[k] = 0; tgt[k] = HOME[k]; }
  let move = 'float', moveT = 0, spring = { k: 55, c: 11 }, headAim = 0;
  const set = (name, fast = false) => { move = name; moveT = 0; spring = fast ? { k: 150, c: 17 } : { k: 55, c: 11 }; const m = MOVES[name] || {}; for (const k in J) tgt[k] = k in m ? m[k] : HOME[k]; };
  // idle life: home is the float; every 5-8 s he slips into another mannerism for a few seconds, then back
  const IDLE = ['tilt', 'lounge', 'wave', 'smug', 'beckon', 'welcome'];
  let idleAt = 4, idleI = 0, busy = false;
  function update(t, dt) {
    moveT += dt;
    if (!busy) {
      if (move === 'float' && moveT > idleAt) { set(IDLE[idleI++ % IDLE.length]); idleAt = 5 + (idleI * 1.7) % 3; }
      else if (move !== 'float' && moveT > 3.4) set('float');
    }
    const m = MOVES[move] || {};
    for (const k in J) {
      let goal = tgt[k];
      if (k === 'elRy' && m.wave) goal += Math.sin(moveT * 7) * 0.45;              // the wave: forearm swings from the elbow
      if (k === 'elRx' && m.beckon) goal += (Math.sin(moveT * 5) * 0.5 + 0.5) * -1.1; // the beckon: the hand curls in
      if (k === 'headY' && move === 'point') goal += headAim;
      vel[k] += (-spring.k * (val[k] - goal) - spring.c * vel[k]) * dt; val[k] += vel[k] * dt;
      const [o, p, base = 0] = J[k]; o[p] = base + val[k];
    }
    // breath and float, always under everything: a slow rise and fall of the whole figure, the chest rocking a hair
    root.position.y = at.y + val.rootY + Math.sin(t * 0.9) * 0.35;
    hips.rotation.x = val.spineX + Math.sin(t * 1.5) * 0.02;
  }
  return {
    group: root, at, moves: Object.keys(MOVES), update, set, get move() { return move; },
    /** the build gesture: point at a world spot (head turns to it); release() returns him to his own mannerisms */
    point(worldPos) { busy = true; const l = root.worldToLocal(worldPos.clone()); headAim = Math.max(-0.6, Math.min(0.6, Math.atan2(l.x, l.z) * 0.5)); set('point', true); },
    release() { set('smug', true); setTimeout(() => { busy = false; set('float'); }, 1600); },
    hand: () => hand(),
    loadBody: () => bodyWanted(),
    face: () => neck.localToWorld(faceAt.clone().add(new THREE.Vector3(0, 0, 0.5))),   // where his eyes are (the visitor arrives level with them)
    /** play one mannerism now (about 3.4 s), then back to his own idle cycle */
    play(name) { busy = false; set(name); },
    hold(name) { busy = !!name; if (name) set(name); else set('float'); },   // tests and the move strips: hold one mannerism
  };
}

// ---- the sealed heaven (UPDATE 21: not paper): an endless bright white cloud world. Clouds are cheap camera-facing
// sprites (a few soft puff textures, no volumetrics), a white haze toward every horizon, a faint seal ring of light round
// the gap through which he watches the paper town, and a thin chain of light from his ankle to the seal --------------
export function createHeaven(H, { center, godAt, gap = { rx: 21, rz: 13 }, town = null }) {
  const group = new THREE.Group();
  const puff = (seed) => {   // a soft cumulus puff: a few overlapping radial blobs, white with a faint blue underside
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = P2.rng(seed);
    const blobs = Array.from({ length: 9 }, () => [30 + r() * 68, 46 + r() * 40, 16 + r() * 24]);
    for (const [x, y, rad] of blobs) { const gr = g.createRadialGradient(x, y + 8, 0, x, y + 8, rad * 1.05);   // the shaded underside first
      gr.addColorStop(0, 'rgba(209,202,210,0.9)'); gr.addColorStop(0.7, 'rgba(218,212,217,0.6)'); gr.addColorStop(1, 'rgba(232,233,228,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y + 8, rad * 1.05, 0, 7); g.fill(); }   // palette.md: lilac-grey undersides (#d1cad2 / #dad4d9)
    for (const [x, y, rad] of blobs) { const gr = g.createRadialGradient(x - 4, y - 6, 0, x, y - 3, rad);       // then the lit tops
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.65, 'rgba(250,250,248,0.85)'); gr.addColorStop(1, 'rgba(245,246,244,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y - 3, rad, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const mats = [0, 1, 2, 3].map((i) => new THREE.SpriteMaterial({ map: puff(300 + i), transparent: true, depthWrite: false, fog: false }));
  const rnd = P2.rng(77), cloud = (x, y, z, s) => { const sp = new THREE.Sprite(mats[Math.floor(rnd() * 4)]); sp.position.set(x, y, z); sp.scale.set(s, s * 0.62, 1); group.add(sp); return sp; };
  // the floor (UPDATE 27, walkable): one flat sea of cloud you stand on, open over the seal's gap so the town shows far
  // below; a soft cloud lip under the rim, seen only through the gap (billboards at eye level would stand up like walls)
  const fc = document.createElement('canvas'); fc.width = fc.height = 512; const f = fc.getContext('2d'), FR = 200;
  f.fillStyle = '#f5f6f4'; f.fillRect(0, 0, 512, 512);   // palette.md: mist near him
  for (let i = 0; i < 260; i++) { const x = rnd() * 512, y = rnd() * 512, r = 10 + rnd() * 34, g = f.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rnd() < 0.5 ? 'rgba(232,233,228,0.55)' : 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(245,246,244,0)'); f.fillStyle = g; f.beginPath(); f.arc(x, y, r, 0, 7); f.fill(); }
  f.globalCompositeOperation = 'destination-out';                                    // the gap: soft-edged ellipse cut out
  const px = (u) => u / (2 * FR) * 512, gx = px(gap.rx), gz = px(gap.rz);
  const hole = f.createRadialGradient(256, 256, 0, 256, 256, gx); hole.addColorStop(0.88, 'rgba(0,0,0,1)'); hole.addColorStop(1, 'rgba(0,0,0,0)');
  f.save(); f.translate(256, 256); f.scale(1, gz / gx); f.translate(-256, -256); f.fillStyle = hole; f.beginPath(); f.arc(256, 256, gx * 1.02, 0, 7); f.fill(); f.restore();
  const edgeFade = f.createRadialGradient(256, 256, 150, 256, 256, 256); edgeFade.addColorStop(0, 'rgba(0,0,0,0)'); edgeFade.addColorStop(1, 'rgba(0,0,0,1)');
  f.fillStyle = edgeFade; f.fillRect(0, 0, 512, 512);                               // melts into the white void at its edge
  const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(FR * 2, FR * 2), new THREE.MeshBasicMaterial({ map: ft, alphaTest: 0.5, fog: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.copy(center); floor.renderOrder = -1; group.add(floor);
  // the mist veil (UPDATE 28): far below, a white cloud layer hides the paper page round the town; the town itself shows
  // small through one soft, ragged opening, so through the ring you see only the town, far down, wrapped in cloud
  if (town) { const vc = document.createElement('canvas'); vc.width = vc.height = 512; const v = vc.getContext('2d'), VR = 320, hr = 34 / (2 * VR) * 512;   // a tighter opening: just the town, mist round it
    v.fillStyle = '#f5f6f4'; v.fillRect(0, 0, 512, 512); v.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 26; i++) { const a = i / 26 * 7, r = hr * (0.55 + rnd() * 0.3); v.beginPath(); v.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, hr * (0.42 + rnd() * 0.2), 0, 7); v.fill(); }
    v.beginPath(); v.arc(256, 256, hr * 0.8, 0, 7); v.fill();
    const vt = new THREE.CanvasTexture(vc); vt.colorSpace = THREE.SRGBColorSpace;
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(VR * 2, VR * 2), new THREE.MeshBasicMaterial({ map: vt, alphaTest: 0.5, fog: false }));
    veil.rotation.x = -Math.PI / 2; veil.position.set(town.x, 16, town.z); group.add(veil);
  }
  // walls and haze: tall far puffs all round, and a ring of huge pale ones farther still, so white meets white at every edge
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; cloud(center.x + Math.cos(a) * 110, center.y + 6 + rnd() * 10, center.z + Math.sin(a) * 90, 70 + rnd() * 30); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.2; const sp = cloud(center.x + Math.cos(a) * 190, center.y + 20, center.z + Math.sin(a) * 160, 180); sp.material = sp.material.clone(); sp.material.opacity = 0.7; sp.material.color.set('#dad4d9'); }   // palette.md: the far lilac-grey cloud band low behind everything
  // the seal: a thin ring of pale gold light round the gap (subtle), and a chain of light links from his ankle to it
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 120), new THREE.MeshBasicMaterial({ color: '#f9ead2', transparent: true, opacity: 0.55, fog: false }));
  ring.scale.set(gap.rx * 1.02, gap.rz * 1.02, 1); ring.rotation.x = -Math.PI / 2; ring.position.set(center.x, center.y - 1.2, center.z); group.add(ring);
  const linkGeo = new THREE.TorusGeometry(0.26, 0.045, 6, 14), linkMat = new THREE.MeshBasicMaterial({ color: '#efe4c6', transparent: true, opacity: 0.7, fog: false });
  const anchor = new THREE.Vector3(center.x - gap.rx * 1.02, center.y - 1.2, center.z), links = Array.from({ length: 120 }, (_, i) => {
    const c = new THREE.Mesh(linkGeo, linkMat); group.add(c); return c; });
  const _p = new THREE.Vector3();
  /** the chain of light follows him as he roams: ankle -> seal ring, a gentle sag, links ~0.7 apart (pool of 120) */
  function chain(from) { const n = Math.min(links.length, Math.ceil(from.distanceTo(anchor) / 0.45));
    links.forEach((c, i) => { c.visible = i < n; if (i >= n) return; const t = (i + 0.5) / n; _p.copy(from).lerp(anchor, t); _p.y -= Math.sin(Math.PI * t) * 1.6;
      c.position.copy(_p); c.lookAt(anchor); if (i % 2) c.rotateZ(Math.PI / 2); }); }
  chain(godAt.clone().add(new THREE.Vector3(0.6, -3.6, 1.2)));
  group.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  return { group, chain, floorY: center.y, center, gap };
}

// ---- Hitogami roams his realm by his own choice (UPDATE 27: he can move wherever he wants in that space).
// No path: every few seconds he picks his next wish from his mood (PERSONA.md, "How he moves") and what the visitor does.
//   wander: drift somewhere on the cloud floor  · soar: rise and hang over the gap, looking down at his town
//   perch: sit on the seal ring's edge, legs over the drop  · linger: stay put and run through his mannerisms
//   greet: when the visitor comes near or speaks, he turns to face them (welcome / wave), keeps facing while they stay
//   keep: wary or sulky, he drifts out of reach instead
export function createRoam(hito, heaven, { visitor, rand = Math.random } = {}) {
  const { center: C, gap, floorY } = heaven, root = hito.group, at = hito.at;
  const MOODS = {   // weights: wander, soar, perch, linger, and how much he seeks the visitor
    playful: [4, 3, 1, 2, 0.8], proud: [1, 4, 1, 2, 0.5], bored: [1, 0, 4, 3, 0.2], curious: [3, 1, 1, 1, 1],
    wary: [3, 1, 2, 1, -1], sulky: [1, 0, 4, 2, -1] };
  let mood = 'playful', wish = 'linger', until = 3, goal = null, goalY = floorY + 4.5, face = null, greeted = false, spoken = 0;
  const onFloor = () => { for (let i = 0; i < 30; i++) {   // a spot on the cloud floor, out of the gap, inside the realm
    const a = rand() * 7, r = 1.25 + rand() * 1.6, x = C.x + Math.cos(a) * gap.rx * r, z = C.z + Math.sin(a) * gap.rz * r * 1.4;
    if (Math.hypot(x - C.x, z - C.z) < 80) return new THREE.Vector3(x, 0, z); } return new THREE.Vector3(C.x, 0, C.z + gap.rz * 1.6); };
  const onRim = () => { const a = rand() * 7; return new THREE.Vector3(C.x + Math.cos(a) * gap.rx * 1.02, 0, C.z + Math.sin(a) * gap.rz * 1.02); };
  function choose() {
    const w = MOODS[mood] || MOODS.playful, v = visitor?.(), near = v && Math.hypot(v.x - root.position.x, v.z - root.position.z);
    if (v && w[4] > 0 && near > 22 && rand() < w[4] * 0.35) { wish = 'seek'; goal = new THREE.Vector3(v.x, 0, v.z); goalY = floorY + 4.5; until = 9; hito.hold('float'); return; }
    if (v && w[4] < 0 && near < 16) { wish = 'keep'; const d = new THREE.Vector3(root.position.x - v.x, 0, root.position.z - v.z).setLength(26); goal = root.position.clone().add(d); goal.y = 0; goalY = floorY + 4.5; until = 8; hito.hold('float'); return; }
    const tot = w[0] + w[1] + w[2] + w[3]; let r = rand() * tot;
    wish = (r -= w[0]) < 0 ? 'wander' : (r -= w[1]) < 0 ? 'soar' : (r -= w[2]) < 0 ? 'perch' : 'linger';
    if (wish === 'wander') { goal = onFloor(); goalY = floorY + 4.5; until = 12; hito.hold('float'); }
    if (wish === 'soar') { goal = new THREE.Vector3(C.x + (rand() - 0.5) * gap.rx, 0, C.z + (rand() - 0.5) * gap.rz); goalY = floorY + 8 + rand() * 6; until = 14; hito.hold('float'); }
    if (wish === 'perch') { goal = onRim(); goalY = floorY + 3.2; until = 16; hito.hold('float'); }
    if (wish === 'linger') { goal = null; until = 7 + rand() * 6; hito.hold(null); }   // his own idle cycle of mannerisms
  }
  const v3 = new THREE.Vector3();
  function update(dt) {
    until -= dt; const v = visitor?.();
    const near = v ? Math.hypot(v.x - root.position.x, v.z - root.position.z) : 1e9, w = MOODS[mood] || MOODS.playful;
    if (v && (near < 14 || spoken > 0) && w[4] >= 0 && wish !== 'greet') { wish = 'greet'; goal = null; until = 6; greeted = false; }
    if (wish === 'greet') {
      face = v; if (!greeted) { greeted = true; hito.play(spoken > 0 ? 'tilt' : near < 9 ? 'wave' : 'welcome'); }
      if (near < 14 || spoken > 0) until = Math.max(until, 2);
      if (until < 0 && near > 18) { greeted = false; choose(); }
    } else if (until < 0) choose();
    spoken = Math.max(0, spoken - dt);
    if (goal) {   // glide toward the wish: a calm float, faster from far away, easing in
      v3.set(goal.x - root.position.x, 0, goal.z - root.position.z); const d = v3.length();
      if (d > 0.4) { const sp = Math.min(6, 1 + d * 0.35) * dt; v3.setLength(Math.min(d, sp)); root.position.x += v3.x; root.position.z += v3.z; face = goal; }
      else if (wish === 'perch' && hito.move !== 'lounge') { hito.hold('lounge'); face = new THREE.Vector3(C.x, 0, C.z); }   // legs over the edge, looking down at the town
      else if (wish !== 'perch' && hito.move === 'float' && rand() < dt * 0.3) { hito.play(['smug', 'tilt', 'beckon'][Math.floor(rand() * 3)]); }
      else if ((wish === 'wander' || wish === 'seek' || wish === 'keep') && d <= 0.4) until = Math.min(until, 0.5);
    }
    at.y += (goalY - at.y) * Math.min(1, dt * 0.8); at.x = root.position.x; at.z = root.position.z;
    if (face) { const want = Math.atan2(face.x - root.position.x, face.z - root.position.z); let dy = want - root.rotation.y;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy)); root.rotation.y += dy * Math.min(1, dt * 2.2); }
    heaven.chain(root.localToWorld(v3.set(0.6, -3.6, 1.2)));
  }
  /** the visitor has just arrived: he is at pos, facing them, greeting (lead 12-02: face to face on arrival, whatever his mood) */
  function arrive(pos, visitorAt) { root.position.set(pos.x, pos.y, pos.z); at.set(pos.x, pos.y, pos.z); goalY = pos.y; goal = null;
    root.rotation.y = Math.atan2(visitorAt.x - pos.x, visitorAt.z - pos.z); face = visitorAt; wish = 'greet'; until = 6; greeted = false; root.updateMatrixWorld(true); }
  return { update, arrive, setMood(m) { if (m && m !== mood) { mood = m; until = Math.min(until, 1); } }, spoke() { spoken = 5; }, get wish() { return wish; }, get mood() { return mood; } };
}
