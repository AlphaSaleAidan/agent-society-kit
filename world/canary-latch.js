import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(P, words, x, y, size, ink) {
  P.draw(g => {
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
  });
}

export function addCanaryLatch(H, C, blue, seat, loft) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.034,
    edgeWidth: 0.022, pxPerUnit: 110 };
  const ink = mix(blue, C.ink, 0.65);
  const shutter = makeCard([[-0.20,0],[0.20,0],[0.25,0.18],[0.53,0.22],[0.77,0.50],
    [0.77,1.27],[0.59,1.48],[-0.59,1.48],[-0.77,1.27],[-0.77,0.50],[-0.53,0.22],[-0.25,0.18]], {
    ...stock, seed: 11680, folds: ['top'], paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g,-0.66,0.34,1.32,1.04,0.18), blue);
      P.layer(g => D.poly(g,[[-0.56,1.26],[0.44,1.26],[0.29,1.05],[-0.02,0.90],[-0.27,0.91]]), C.wall);
      P.layer(g => {
        D.ell(g,0.42,1.23,0.09,0.09);
        D.rect(g,-0.13,0.10,0.26,0.28,0.06);
      }, C.gold);
      lettering(P,'Lift',0,0.61,40,C.path);
    },
    back(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g,-0.58,0.32,1.16,0.98,0.13), C.plaza);
      P.layer(g => D.poly(g,[[-0.24,0.88],[0,1.21],[0.24,0.88],[0.10,0.88],[0.10,0.71],[-0.10,0.71],[-0.10,0.88]]), ink);
      P.layer(g => D.ell(g,0,0.51,0.10,0.10), C.gold);
    },
  });
  const crease = new H.THREE.Group();
  crease.name = 'Mended canary hatch';
  crease.position.set(0,2.45,0.085);
  shutter.position.y = -1.48;
  crease.add(shutter);
  loft.add(crease);

  const tally = makeCard([[-1.65,0],[1.55,0],[1.70,0.16],[1.70,0.66],[1.55,0.82],[-1.65,0.82]], {
    ...stock, seed: 11681, folds: [], paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g,-1.54,0.09,3.08,0.64,0.09), C.wall);
      lettering(P,'Latch trial',-0.73,0.41,32,ink);
      for (const x of [0.47,1.14]) {
        P.layer(g => D.ell(g,x,0.41,0.25,0.25), C.greenB);
        P.layer(g => D.poly(g,[[x-0.17,0.42],[x-0.10,0.49],[x-0.02,0.40],
          [x+0.12,0.55],[x+0.19,0.48],[x-0.02,0.26]]), C.path);
      }
    },
  });
  tally.position.set(0,0.12,0.081);
  loft.add(tally);
  const leaves = [0.47,1.14].map((x,i) => {
    const tab = makeCard([[-0.29,0],[0.29,0],[0.29,0.49],[0.20,0.59],[-0.29,0.59]], {
      ...stock, seed: 11682 + i, paint(P) {
        P.fill(C.gold);
        P.layer(g => D.rect(g,-0.22,0.06,0.44,0.45,0.06), ink);
        lettering(P,String(i+1),0,0.29,37,C.path);
      },
    });
    tally.add(tab);
    tab.position.set(x,0.12,0.046);
    return { tab, spring: new FlapSpring({ size: 0.19 }) };
  });

  const hinge = new FlapSpring({ size: 0.45 });
  let catches = 0, pendingCatch = false, lastRise;
  function pose() {
    lastRise = seat.p;
    const rise = H.THREE.MathUtils.smoothstep(seat.p,0.5,1);
    crease.rotation.x = -2.47 * hinge.p * rise;
    for (const { tab, spring } of leaves) tab.rotation.x = 1.40 * spring.p * rise;
    H.renderer.shadowMap.needsUpdate = true;
  }
  function catchLatch(reduced) {
    pendingCatch = false;
    const spring = leaves[catches++].spring;
    if (reduced) spring.reset(1);
    else spring.set(1);
  }
  function reset() {
    catches = 0;
    pendingCatch = false;
    hinge.reset();
    for (const leaf of leaves) leaf.spring.reset();
    pose();
  }
  reset();
  return {
    reset,
    flip(reduced) {
      if (!hinge.atRest) return 'The hatch is swinging. Let it settle on its crease.';
      if (catches === 2) reset();
      const opening = 1 - hinge.target;
      const firstCatch = catches === 0;
      pendingCatch = !opening;
      if (reduced) {
        hinge.reset(opening);
        if (pendingCatch) catchLatch(true);
        pose();
      } else hinge.set(opening);
      if (opening) return 'Practice run · The Keeper lifts the hatch. Tap again to shut it and try the catch.';
      return firstCatch
        ? 'First catch. The Scribe asks for two. Lift the hatch once more.'
        : 'Second catch. The mended latch passes the Keeper’s practice run. Tap to try again.';
    },
    step(dt) {
      const moving = !hinge.atRest || leaves.some(leaf => !leaf.spring.atRest);
      if (!moving && lastRise === seat.p) return;
      hinge.step(dt);
      if (pendingCatch && hinge.atRest) catchLatch(false);
      for (const leaf of leaves) leaf.spring.step(dt);
      pose();
    },
  };
}
