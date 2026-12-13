import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

// Each die starts at the stalk. The opposite edge is the tip of the leaf.
const specimens = [
  { name: 'Elm', color: 'greenB', rim: [
    [0,-.07],[.19,-.07],[.28,-.24],[.45,-.19],[.50,-.33],[.68,-.27],[.76,-.37],
    [.92,-.27],[1.05,-.29],[1.16,-.17],[1.43,.06],[1.19,.16],[1.08,.30],[1,.26],
    [.84,.40],[.74,.32],[.55,.42],[.48,.34],[.33,.37],[.20,.23],[.18,.07],[0,.07]],
    veins: [[.34,.32],[.57,.36],[.79,.34]] },
  { name: 'Ash', color: 'greenC', rim: [
    [0,-.06],[.25,-.06],[.34,-.26],[.62,-.43],[.58,-.23],[.40,-.06],
    [.69,-.05],[.79,-.24],[1.04,-.34],[.99,-.17],[.85,-.04],
    [1.12,-.13],[1.47,.04],[1.17,.16],[.86,.07],[1.02,.22],[1.08,.40],
    [.83,.30],[.69,.08],[.40,.07],[.59,.23],[.65,.44],[.37,.32],[.25,.07],[0,.07]],
    veins: [[.31,.26],[.75,.24]] },
  { name: 'Oak', color: 'gold', rim: [
    [0,-.065],[.20,-.065],[.29,-.24],[.43,-.29],[.50,-.24],[.49,-.14],
    [.60,-.18],[.70,-.34],[.85,-.37],[.93,-.30],[.89,-.17],[.99,-.17],
    [1.11,-.25],[1.23,-.23],[1.25,-.13],[1.18,-.06],[1.37,-.06],
    [1.47,.02],[1.46,.11],[1.36,.17],[1.17,.13],[1.24,.26],[1.17,.33],
    [1.04,.30],[.93,.18],[.85,.19],[.89,.34],[.80,.41],[.66,.38],
    [.56,.22],[.46,.18],[.47,.30],[.37,.34],[.26,.29],[.20,.07],[0,.065]],
    veins: [[.33,.23],[.64,.30],[.98,.21]] },
];

export function addLineLeaves(H, C, seat, reader) {
  const top = seat.pivot.getObjectByName('CLI Guild line reader').userData.top;
  const [elm, dial] = top.children;
  const ash = elm.children[0], oak = ash.children[0];
  const bands = [elm, ash, oak], wheel = dial.children[0];
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: .024, edgeWidth: .019, pxPerUnit: 128 };
  const leaves = specimens.map(({ name, color, rim, veins }, i) => {
    const leaf = makeCard(rim.map(([x,y]) => [-x,y]), {
      ...stock, seed: 18010 + i, folds: ['right'], back: 'mirror', paint(P) {
        P.fill(C[color]);
        P.layer(g => D.poly(g, [[-.20,0],[-.46,.33],[-.83,.44],[-1.47,.09],[-1.34,.025]]),
          mix(C[color], C.wall, .48));
        P.layer(g => {
          for (const [x, height] of veins) {
            for (const sign of [-1, 1]) {
              D.poly(g, [[-x+.055,0],[-x-.17,sign*height],[-x-.085,sign*.09],[-x-.035,0]]);
            }
          }
        }, mix(C[color], C.ink, .43));
        P.layer(g => D.poly(g, [[0,-.05],[-.39,-.045],[-1.39,.043],[-.41,.052],[0,.05]]), C.timber);
      },
    });
    leaf.name = name + ' line-ending leaf';
    leaf.position.set(-1.07, .52, -.042);
    bands[i].add(leaf);
    return leaf;
  });

  let lastAngle, showing = false;
  function followDial() {
    if (wheel.rotation.z === lastAngle) return;
    lastAngle = wheel.rotation.z;
    leaves.forEach((leaf, i) => {
      // The top word is read first. The stalk at the tape edge is the book hinge.
      const start = (2 - i) * .18;
      const open = H.THREE.MathUtils.smoothstep(lastAngle / Math.PI, start, start + .64);
      leaf.rotation.y = -Math.PI + open * (Math.PI - .14);
    });
    H.renderer.shadowMap.needsUpdate = true;
  }
  followDial();
  return {
    flip(reduced) {
      const reading = reader.flip(reduced);
      showing = !showing;
      followDial();
      return showing ? 'Oak, ash, elm. Each leaf marks one newline on the sample tape. wc -l counts three.' : reading;
    },
    step(dt) { reader.step(dt); followDial(); },
    reset() {
      if (showing) reader.flip(true);
      else reader.step(2);
      showing = false;
      followDial();
    },
  };
}
