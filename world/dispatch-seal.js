import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function letters(P, words, x, y, size, ink, width) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0, width * 100);
    g.restore();
  }, ink);
}

// Both cut impressions use the same die. Its centre sits on the free edge of the folded leaf.
function halfSeal(P, x, side, ink, C) {
  const y = 0.81;
  const half = (g, radius, scalloped) => {
    const pts = Array.from({ length: 17 }, (_, i) => {
      const angle = i * Math.PI / 16;
      const r = radius * (scalloped && i % 2 ? 0.89 : 1);
      return [x + side * r * Math.sin(angle), y + r * Math.cos(angle)];
    });
    D.poly(g, pts);
  };
  P.layer(g => half(g, 0.51, true), ink);
  P.layer(g => half(g, 0.36, false), C.gold);
  P.layer(g => D.poly(g, [[x,y+0.24],[x+side*0.23,y],[x,y-0.24]]), C.path);
}

export function addDispatchSeal(H, C, wax, seat) {
  const ink = mix(C.ink, wax, 0.20);
  const stock = { paper: H.paper, thickness: 0.036, edgeWidth: 0.024, pxPerUnit: 102 };
  const desk = platform({ ...stock, print: stock, seed: 11020, w: 4.45, d: 2.72, h: 1.16,
    facePts: [[-2.225,0],[-1.81,0],[-1.64,0.30],[1.64,0.30],[1.81,0],[2.225,0],
      [2.225,1.16],[-2.225,1.16]], paints: {
      face(P) {
        P.fill(ink);
        P.layer(g => D.rect(g,-2.05,0.39,4.10,0.65,0.13), C.gold);
        letters(P,'Second-seat seal',0,0.71,44,ink,3.60);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-2.11,0.10,4.22,2.48,0.12), C.plaza);
        P.layer(g => D.rect(g,-1.38,0.16,2.76,0.54,0.10), ink);
        letters(P,'Turn the proof',0,0.43,36,C.wall,2.48);
      },
      support(P) {
        P.fill(ink);
        P.layer(g => g.fillRect(-1.80,-0.66,3.60,0.21), wax);
      },
    } });
  desk.name = 'Herald’s second-seat seal';
  const deskHinge = new H.THREE.Group();
  deskHinge.position.set(-3.65, 0, 4.03);
  deskHinge.add(desk);
  seat.group.add(deskHinge);

  const sheet = makeCard([[-2.10,0],[2.10,0],[2.10,2.14],[1.92,2.32],[1.42,2.32],
    [1.28,2.49],[-1.28,2.49],[-1.42,2.32],[-1.92,2.32],[-2.10,2.14]], {
    ...stock, seed: 11028, paint(P) {
      P.fill(ink);
      letters(P,'Practice dispatch',0,2.14,42,C.path,3.34);
      P.layer(g => D.rect(g,-2.00,0.12,4.00,1.70,0.09), C.plaza);
      P.layer(g => D.poly(g,[[-1.96,1.75],[0.25,1.75],[-0.91,0.85]]), C.wall);
      letters(P,'Lamp lit',-1.46,1.48,26,ink,0.94);
      halfSeal(P,-0.97,-1,wax,C);
      letters(P,'Herald',-1.40,0.30,22,ink,0.95);
      P.layer(g => D.rect(g,0.38,0.25,1.18,1.36,0.12), ink);
      P.layer(g => D.poly(g,[[0.55,0.98],[0.70,1.10],[0.88,0.92],[1.26,1.32],
        [1.39,1.20],[0.89,0.64]]), C.gold);
      letters(P,'Checked',0.97,0.45,26,C.path,1.04);
    } });
  sheet.position.set(0, 0.05, -2.56);
  desk.userData.deck.add(sheet);

  const leaf = makeCard([[0,0.18],[1.29,0.18],[1.29,1.56],[1.12,1.73],[0,1.73]], {
    ...stock, seed: 11029, folds: ['left'], backRes: 1, paint(P) {
      P.fill(wax);
      P.layer(g => D.rect(g,0.10,0.28,1.08,1.31,0.08), ink);
      P.layer(g => D.poly(g,[[0.31,1.25],[0.65,1.52],[0.99,1.25],[0.88,1.21],
        [0.84,0.76],[0.45,0.76],[0.41,1.21]]), C.gold);
      P.layer(g => D.poly(g,[[0.50,1.19],[0.79,1.19],[0.75,0.88],[0.55,0.88]]), C.path);
      letters(P,'Test lit',0.65,0.51,29,C.path,0.96);
    }, back(P) {
      P.fill(C.plaza);
      halfSeal(P,-1.29,1,wax,C);
      letters(P,'Witness',-0.63,0.36,20,ink,0.86);
    } });
  leaf.name = 'Witness half of the dispatch seal';
  leaf.position.set(0.32, 0, 0.052);
  sheet.add(leaf);

  const spring = new FlapSpring({ size: 0.33 });
  function pose(p) {
    const rise = H.THREE.MathUtils.smoothstep(p, 0.30, 1);
    sheet.rotation.x = Math.PI / 2 - 1.86 * rise;
    leaf.rotation.y = -Math.PI * rise * H.THREE.MathUtils.clamp(spring.p, 0, 1);
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => {
    follow(p);
    deskHinge.rotation.x = seat.pivot.rotation.x;
    desk.userData.follow(p);
    pose(p);
  };
  figure.userData.follow(seat.p);
  function refresh() { pose(seat.p); H.renderer.shadowMap.needsUpdate = true; }

  return {
    desk,
    flip(reduced) {
      const checked = 1 - spring.target;
      if (reduced) spring.reset(checked); else spring.set(checked);
      refresh();
      return checked ? 'The lamp test shows light. A second seat confirms the Herald’s practice letter and completes its seal.'
        : '“The lamp is lit.” The Herald has signed. Turn the lamp test to add the second seat’s half.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      refresh();
    },
    reset() { spring.reset(); refresh(); },
  };
}
