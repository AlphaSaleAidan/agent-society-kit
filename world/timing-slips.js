import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(g, text, x, y, size, reversed = false) {
  g.save();
  g.translate(x, y);
  if (reversed) g.rotate(Math.PI);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 0);
  g.restore();
}

export function addTimingSlips(H, C, red, seat) {
  const deck = seat.pivot.getObjectByName('Benchmark timing bench').userData.deck;
  const ink = mix(red, C.ink, 0.67);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.042, edgeWidth: 0.028,
    pxPerUnit: 88, backRes: 1 };
  const pulls = [6, 4].map((ticks, i) => {
    const height = 1.24 + 0.23 * ticks;
    const outline = [[-0.96,0],[0.96,0],[0.96,height-0.54],[0.85,height-0.43],
      [0.96,height-0.32],[0.96,height-0.13],[0.81,height],[-0.81,height],
      [-0.96,height-0.13],[-0.96,height-0.32],[-0.85,height-0.43],[-0.96,height-0.54]];
    const slip = makeCard(outline, {
      ...stock, seed: 10260 + i * 2, paint(P) {
        P.fill(C.path);
        P.layer(g => D.rect(g, -0.87, 0.08, 1.74, 0.38, 0.06), ink);
        P.layer(g => type(g, 'EXAMPLE', 0, 0.27, 24), C.wall);
        P.layer(g => {
          for (let n = 0; n < ticks; n++) {
            D.rect(g, -0.66, 0.55 + n * 0.23, 1.32, 0.15, 0.04);
          }
        }, i ? red : ink);
        P.layer(g => type(g, ticks + ' ticks', 0, height - 0.36, 46), ink);
      },
      back(P) {
        P.fill(red);
        P.layer(g => D.rect(g, -0.87, 0.12, 1.74, height - 0.30, 0.12), ink);
        P.layer(g => type(g, 'SAMPLE', 0, 0.59, 26, true), C.path);
        P.layer(g => {
          for (const x of [-0.51, 0, 0.51]) D.rect(g, x - 0.22, 0.91, 0.44, 0.57, 0.06);
        }, C.plaza);
        // The backs lie face up, with the hinge at the far end of each receipt.
        P.layer(g => [...'ink'].forEach((ch, n) => type(g, ch, (1 - n) * 0.51, 1.20, 46, true)), ink);
        P.layer(g => type(g, 'LIFT', 0, height - 0.34, 28, true), C.gold);
      },
    });
    slip.name = (i ? 'Rust' : 'Original') + ' sample time slip';
    slip.position.set(i ? 1.25 : -1.25, 0.045, -2.81);
    deck.add(slip);
    return slip;
  });

  const hinge = new FlapSpring({ size: 0.34 });
  function pose(p) {
    const rise = H.THREE.MathUtils.smoothstep(p, 0.42, 1);
    for (const slip of pulls) slip.rotation.x = Math.PI / 2 - 1.52 * rise * hinge.p;
  }
  const figure = seat.pivot.children[0], followBench = figure.userData.follow;
  figure.userData.follow = p => { followBench(p); pose(p); };
  pose(seat.p);
  return {
    flip(reduced) {
      const open = 1 - hinge.target;
      if (reduced) hinge.reset(open);
      else hinge.set(open);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'Both count three letters in “ink”. On this sample clock the original takes six ticks and Rust takes four.'
        : 'The slips are face down. Lift them to compare the same sample on the same clock.';
    },
    step(dt) {
      if (hinge.atRest) return;
      hinge.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() { hinge.reset(0); pose(seat.p); },
  };
}
