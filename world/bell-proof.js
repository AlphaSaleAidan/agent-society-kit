import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function letter(g, words, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(words, 0, 0);
  g.restore();
}

export function addBellProof(H, C, red, seat) {
  const desk = seat.pivot.getObjectByName('Code Reviewer’s proof desk');
  const [mount] = desk.userData.top.children;
  const [loupe] = mount.children;
  const binding = mix(red, C.ink, 0.56);
  const proof = makeCard([[-2.17, 0], [2.17, 0], [2.17, 2.86], [1.86, 3.17],
    [0.59, 3.17], [0.42, 3.47], [-0.42, 3.47], [-0.59, 3.17], [-2.17, 3.17]], {
    ...H.cardOpts(seat.x, seat.z), thickness: 0.032, edgeWidth: 0.028, pxPerUnit: 100, seed: 13721,
    paint(P) {
      P.fill(C.path);
      P.layer(g => {
        g.fillRect(-0.045, 0.13, 0.09, 2.70);
        D.poly(g, [[1.86, 3.17], [2.17, 2.86], [1.86, 2.86]]);
      }, C.stone);
      for (const [x, accent, caption] of [[-1.08, red, 'Before'], [1.08, C.greenB, 'After']]) {
        P.layer(g => D.rect(g, x - 0.92, 1.36, 1.84, 1.54, 0.17), accent);
        P.layer(g => D.rect(g, x - 0.71, 1.68, 1.42, 0.91, 0.11), C.wall);
        P.layer(g => {
          D.poly(g, [[x-0.47,2.39],[x-0.10,2.22],[x-0.10,2.14],[x-0.47,1.97],
            [x-0.47,2.07],[x-0.22,2.18],[x-0.47,2.29]]);
          if (x > 0) g.fillRect(x - 0.47, 1.83, 0.37, 0.075);
          letter(g, '3', x + 0.25, 2.12, 61);
        }, binding);
        P.layer(g => letter(g, caption, x * 1.16, 0.80, 40), binding);
        P.layer(g => {
          for (const dx of [-0.27, 0, 0.27]) D.ell(g, x + dx, 0.43, 0.085, 0.085);
        }, accent);
      }
      P.layer(g => D.ell(g, 0, 2.84, 0.14, 0.14), binding);
      P.layer(g => D.poly(g, [[-0.38, 2.91], [-0.25, 3.06], [-0.20, 3.27], [0, 3.37],
        [0.20, 3.27], [0.25, 3.06], [0.38, 2.91]]), C.gold);
    },
  });
  proof.name = 'Third-pull bell proof';
  proof.position.z = 0.065;
  mount.add(proof);
  loupe.position.set(0, 0.13, 0.15);
  const turn = new FlapSpring({ size: 0.25 });
  const figure = seat.pivot.children[0], followDesk = figure.userData.follow;
  function pose() {
    loupe.rotation.z = 0.495 * (1 - 2 * turn.p);
  }
  figure.userData.follow = p => { followDesk(p); pose(); };
  pose();
  function refresh() { pose(); H.renderer.shadowMap.needsUpdate = true; }
  return {
    desk,
    flip(reduced) {
      const after = 1 - turn.target;
      if (reduced) turn.reset(after);
      else turn.set(after);
      refresh();
      return after ? 'Bell proof · With ≥ 3, the bell rings on the third pull, just as the order asks.'
        : 'Bell proof · With > 3, the third pull is silent. The bell waits for a fourth.';
    },
    step(dt) {
      if (!turn.atRest) { turn.step(dt); refresh(); }
    },
    reset() { turn.reset(0); refresh(); },
  };
}
