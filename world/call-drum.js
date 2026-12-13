import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { Spring } from 'papercraft/lib/paper-motion.js';

const lines = [
  ['Tap to dial', 'The practice line is ready for another call.'],
  ['Friday for two.', 'Caller · “A table for two on Friday, please.”'],
  ['What time?', 'Phone Guild · “What time would you like the table?”'],
  ['Six, please.', 'Caller · “Six in the evening, please.” The practice call is complete.'],
];

function lettering(g, words, x, y, size, width) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `bold ${size}px Georgia, serif`;
  g.fillText(words, 0, 0, width * 100);
  g.restore();
}

export function addCallDrum(H, C, plum, seat) {
  const booth = seat.pivot.getObjectByName('Phone Guild test exchange');
  const stock = { paper: H.paper, thickness: 0.025, edgeWidth: 0.018, pxPerUnit: 128 };
  const binding = mix(plum, C.ink, 0.52);
  const side = 1.0, span = 2.90;
  const drum = prismFold([[0, 0], [side, 0], [side, -side], [0, -side]], {
    ...stock, print: stock, center: true, h: span, roof: 'none', seed: 10921,
    paints: { wall: lines.map(([words], i) => P => {
      const dark = i === 0 || i === 2;
      P.fill(dark ? binding : C.wall);
      P.layer(g => D.rect(g, 0.07, 0.10, 0.86, span - 0.20, 0.08), dark ? plum : C.plaza);
      P.layer(g => {
        for (const y of [0.17, span - 0.25]) g.fillRect(0.22, y, 0.56, 0.08);
      }, C.gold);
      P.layer(g => {
        g.save();
        g.translate(side / 2, span / 2);
        g.rotate(-Math.PI / 2);
        lettering(g, words, 0, 0, 34, 2.13);
        g.restore();
      }, dark ? C.path : C.ink);
    }) },
  });
  drum.name = 'Four folded call slips';
  drum.rotation.z = Math.PI / 2;
  drum.position.x = span / 2;
  const axle = new H.THREE.Group();
  axle.name = 'Practice call axle';
  axle.position.set(0, 0.89, -0.74);
  axle.add(drum);
  booth.add(axle);

  const plate = makeCard([[-1.53, 0], [1.53, 0], [1.65, 0.22], [1.53, 0.44],
    [-1.53, 0.44], [-1.65, 0.22]], { ...stock, seed: 10951, folds: [], paint(P) {
    P.fill(binding);
    P.layer(g => D.rect(g, -1.45, 0.05, 2.90, 0.34, 0.10), C.gold);
    P.layer(g => lettering(g, 'PRACTICE LINE', 0, 0.21, 27, 2.58), C.ink);
  } });
  plate.position.set(0, 0.12, 0.06);
  booth.add(plate);

  const turn = new Spring({ hz: 3.4, zeta: 0.70 });
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  function pose(p) {
    axle.rotation.x = turn.x * Math.PI / 2 * H.THREE.MathUtils.smoothstep(p, 0.65, 1);
  }
  figure.userData.follow = p => { follow(p); drum.userData.follow(p); pose(p); };
  figure.userData.follow(seat.p);
  function refresh() { pose(seat.p); H.renderer.shadowMap.needsUpdate = true; }
  return {
    flip(reduced) {
      const next = turn.target + 1;
      if (reduced) turn.reset(next); else turn.set(next);
      refresh();
      return lines[next % lines.length][1];
    },
    step(dt) {
      if (turn.x === turn.target && turn.v === 0) return;
      turn.step(dt);
      if (turn.settled) turn.reset(turn.target);
      refresh();
    },
    reset() { turn.reset(); refresh(); },
  };
}
