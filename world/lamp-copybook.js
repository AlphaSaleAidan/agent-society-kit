import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(P, words, x, y, size, width, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = `bold ${size}px Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0, width * 100);
    g.restore();
  }, ink);
}

export function addLampCopybook(H, C, seat) {
  const cloth = mix(C.greenB, C.ink, 0.40);
  const print = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 104 };
  const stand = platform({
    paper: H.paper, print, w: 4.48, d: 2.76, h: 0.93, thickness: 0.048, seed: 10700,
    facePts: [[-2.24,0],[-1.82,0],[-1.68,0.20],[1.68,0.20],[1.82,0],[2.24,0],[2.24,0.93],[-2.24,0.93]],
    paints: {
      face(P) {
        P.fill(cloth);
        P.layer(g => D.rect(g,-1.97,0.30,3.94,0.51,0.10), C.gold);
        type(P,'Clerk’s copybook',0,0.55,42,3.60,C.ink);
      },
      deck(P) {
        P.fill(cloth);
        P.layer(g => D.rect(g,-2.13,0.10,4.26,2.56,0.08), C.gold);
        P.layer(g => D.rect(g,-2.05,0.16,4.10,2.44,0.05), C.wall);
        P.layer(g => g.fillRect(-0.08,0.16,0.16,2.44), C.stone);
        type(P,'LAMP  V2',-1.07,2.19,38,1.74,cloth);
        P.layer(g => D.poly(g,[[-1.67,1.50],[-1.07,1.94],[-0.47,1.50],
          [-0.63,0.83],[-1.51,0.83]]), cloth);
        P.layer(g => D.poly(g,[[-1.46,1.45],[-0.68,1.45],[-0.80,0.97],[-1.34,0.97]]), C.gold);
        P.layer(g => g.fillRect(-1.58,0.70,1.02,0.12), C.timber);
        type(P,'Practice file',-1.07,0.43,27,1.70,C.ink);
        type(P,'Fast Grade',1.04,2.15,39,1.76,C.ink);
        P.layer(g => D.ell(g,1.05,1.39,0.53,0.53), C.gold);
        P.layer(g => D.ell(g,1.05,1.39,0.42,0.42), cloth);
        P.layer(g => D.poly(g,[[0.78,1.40],[0.90,1.50],[1.00,1.36],[1.28,1.62],
          [1.38,1.51],[0.98,1.13]]), C.path);
        type(P,'Signed',1.04,0.60,45,1.65,cloth);
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-1.90,-0.65,3.80,0.19), C.gold);
      },
    },
  });
  stand.name = 'Intake lamp copybook';
  const foot = new H.THREE.Group();
  foot.position.set(1.82, 0.015, 3.36);
  seat.group.add(foot);
  foot.add(stand);

  const leaf = makeCard([[0,0],[1.84,0],[2.00,0.16],[2.00,0.95],[2.14,1.08],
    [2.14,1.49],[2.00,1.61],[2.00,2.40],[0,2.40]], {
    ...print, thickness: 0.042, edgeWidth: 0.025, seed: 10708, folds: ['left'], backRes: 1,
    paint(P) {
      P.fill(cloth);
      P.layer(g => D.rect(g,0.14,0.14,1.73,2.10,0.09), C.gold);
      P.layer(g => D.rect(g,0.22,0.23,1.57,1.93,0.06), C.path);
      type(P,'Did we',1.00,1.64,48,1.45,C.ink);
      type(P,'mend it?',1.00,1.15,44,1.45,C.ink);
      type(P,'Turn leaf',1.00,0.54,28,1.38,cloth);
    },
    back(P) {
      P.fill(C.path);
      P.layer(g => D.rect(g,-1.89,0.18,1.72,2.03,0.09), cloth);
      type(P,'Lamp test',-1.03,1.82,34,1.49,C.path);
      type(P,'V2 lit',-1.03,1.17,51,1.47,C.path);
      P.layer(g => g.fillRect(-1.56,0.61,1.06,0.12), C.gold);
    },
  });
  leaf.name = 'Lamp test leaf';
  const spine = new H.THREE.Group();
  spine.position.set(0,0.041,-0.18);
  spine.rotation.x = -Math.PI / 2;
  stand.userData.deck.add(spine);
  spine.add(leaf);

  const spring = new FlapSpring({ size: 0.36 });
  function pose(p) {
    const rise = H.THREE.MathUtils.smoothstep(p,0.45,1);
    // Stop the leaf against the paper beneath it at either end of its turn.
    leaf.rotation.y = -Math.PI * H.THREE.MathUtils.clamp(spring.p,0,1) * rise;
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => {
    follow(p);
    foot.rotation.x = seat.pivot.rotation.x;
    stand.userData.follow(p);
    pose(p);
  };
  figure.userData.follow(seat.p);
  function refresh() {
    pose(seat.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    stand,
    flip(reduced) {
      const open = 1 - spring.target;
      if (reduced) spring.reset(open); else spring.set(open);
      refresh();
      return open ? 'The V2 lamp lit on test. Fast Grade signed the repair. The Clerk finds the answer in the file and spares the owner another question.'
        : 'Practice file · Did we mend the V2 lamp? Turn the leaf to check the record.';
    },
    step(dt) { if (!spring.atRest) { spring.step(dt); refresh(); } },
    reset() { spring.reset(); refresh(); },
  };
}
