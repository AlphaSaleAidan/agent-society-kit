import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const hare = [
  [-0.30,0], [0.29,0], [0.30,0.10], [0.21,0.14], [0.27,0.37],
  [0.20,0.48], [0.24,0.54], [0.32,0.57], [0.31,0.62], [0.22,0.66],
  [0.18,0.73], [0.26,0.96], [0.25,1.08], [0.18,1.06], [0.04,0.79],
  [-0.03,0.79], [-0.14,1.11], [-0.22,1.15], [-0.25,1.06], [-0.19,0.75],
  [-0.24,0.66], [-0.23,0.56], [-0.15,0.48], [-0.25,0.37],
  [-0.29,0.29], [-0.35,0.32], [-0.39,0.26], [-0.36,0.19], [-0.27,0.17],
];

export function addFairgoers(H, C, rust, seat, booth) {
  // The two admission shutters are the free cards attached directly to the prism.
  const shutters = booth.children.filter(child => child.isMesh).sort((a, b) => a.position.x - b.position.x);
  if (shutters.length !== 2) return;
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.018, edgeWidth: 0.021, pxPerUnit: 126 };
  const ink = mix(rust, C.ink, 0.75);
  const coats = [C.greenB, rust, C.timber, C.greenB];
  let guest = 0;
  const groups = shutters.map((shutter, windowIndex) => {
    const step = makeCard([[-1.10,0],[1.10,0],[1.15,0.16],[1.15,1.02],[1.03,1.14],
      [-1.03,1.14],[-1.15,1.02],[-1.15,0.16]], {
      ...stock, seed: 16420 + windowIndex, folds: ['bottom'], back: 'mirror', paint(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -1.06, 0.07, 2.12, 0.98, 0.09), rust);
        P.layer(g => {
          for (const y of [0.20, 0.49, 0.78]) {
            for (const x of [-0.80, 0, 0.80]) D.poly(g, [[x-0.21,y],[x,y+0.12],[x+0.21,y],[x,y+0.22]]);
          }
        }, C.gold);
      },
    });
    step.name = 'Hare Fair folding step';
    shutter.position.z += 0.025;
    step.position.set(0, 1.18, -0.060);
    shutter.add(step);
    const cards = (windowIndex ? [-0.76, 0, 0.76] : [0]).map(x => {
      const coat = coats[guest++];
      const card = makeCard(hare, { ...stock, seed: 16410 + guest, folds: ['bottom'], back: 'mirror',
        paint(P) {
          P.fill(C.wall);
          P.layer(g => {
            D.poly(g, [[-0.17,1.04],[-0.09,0.78],[-0.15,0.78]]);
            D.poly(g, [[0.20,0.98],[0.13,0.77],[0.08,0.78]]);
          }, rust);
          P.layer(g => D.poly(g, [[-0.15,0.50],[0.17,0.51],[0.26,0.37],[0.20,0.12],[-0.26,0.12],[-0.23,0.37]]), coat);
          P.layer(g => {
            D.poly(g, [[-0.17,0.49],[0.18,0.50],[0.20,0.43],[-0.04,0.40]]);
            D.rect(g, -0.08, 0.22, 0.27, 0.14, 0.025);
          }, C.gold);
          P.layer(g => {
            D.ell(g, 0.12, 0.66, 0.035, 0.046);
            D.poly(g, [[0.25,0.62],[0.32,0.61],[0.29,0.57]]);
            g.fillRect(-0.22, 0.045, 0.41, 0.06);
          }, ink);
        },
      });
      card.name = 'Hare Fair guest ' + guest;
      card.position.set(x, 1.07, -0.021);
      step.add(card);
      return card;
    });
    return { shutter, step, cards };
  });

  let previous;
  function sync() {
    const angle = shutters[0].rotation.x;
    if (angle === previous) return;
    previous = angle;
    for (const { shutter, step, cards } of groups) {
      // First the window lets down its step. The guests then rise beyond the printed invitation.
      const landing = H.THREE.MathUtils.smoothstep(shutter.rotation.x, 1.10, 1.65);
      step.rotation.x = -Math.PI + landing * (Math.PI - 0.20);
      const rise = H.THREE.MathUtils.smoothstep(shutter.rotation.x, 1.25, 1.78);
      for (const card of cards) card.rotation.x = -Math.PI + rise * (Math.PI - 1.58);
    }
  }
  sync();
  return sync;
}
