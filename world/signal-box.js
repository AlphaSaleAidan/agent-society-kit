import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addSignalBox(H, C, green, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.06, pxPerUnit: 64 };
  const dark = mix(green, C.ink, 0.66), mint = mix(green, C.wall, 0.68);
  function label(P, word, x, y, size, ink) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(word, 0, 0);
      g.restore();
    }, ink);
  }

  const box = boxFold({
    ...stock, print: stock, seed: 2430, w: 4.9, d: 2.8, wallH: 2.9, roofH: 0.65, overhang: 0.22,
    paints: {
      front(P) {
        P.fill(green);
        P.layer(g => {
          g.fillRect(-2.45, 0, 4.9, 0.22);
          D.rect(g, -2.31, 1.30, 4.62, 1.46, 0.09);
        }, dark);
        // A terminal cursor and a load trace share the long observation window.
        P.layer(g => {
          g.fillRect(-2.13, 1.47, 1.96, 1.12);
          g.fillRect(0.05, 1.47, 2.08, 1.12);
        }, mint);
        P.layer(g => {
          D.poly(g, [[-1.91, 2.39], [-1.68, 2.39], [-1.33, 2.04], [-1.67, 1.68],
            [-1.94, 1.68], [-1.60, 2.04]]);
          g.fillRect(-1.20, 1.70, 0.58, 0.16);
          D.poly(g, [[0.19, 1.88], [0.62, 1.88], [0.93, 2.40], [1.29, 1.92],
            [1.52, 2.16], [1.99, 2.16], [1.99, 1.96], [1.60, 1.96],
            [1.27, 1.62], [0.95, 2.04], [0.74, 1.69], [0.19, 1.69]]);
        }, dark);
        P.layer(g => D.rect(g, -1.82, 0.39, 3.64, 0.72, 0.09), C.wall);
        label(P, 'MONITOR', 0, 0.54, 53, dark);
      },
      gable(P) {
        const mid = (P.box.x0 + P.box.x1) / 2;
        P.fill(dark);
        P.layer(g => g.fillRect(mid - 0.91, 0.06, 1.82, 2.40), green);
        P.layer(g => g.fillRect(mid - 0.67, 1.35, 1.34, 0.87), mint);
        P.layer(g => {
          g.fillRect(mid - 0.07, 1.33, 0.14, 0.92);
          g.fillRect(mid + 0.45, 0.94, 0.26, 0.13);
        }, C.gold);
      },
      roof(P) {
        P.fill(dark);
        P.layer(g => {
          for (const x of [-2.3, -1.15, 0, 1.15, 2.3]) g.fillRect(x - 0.07, -0.06, 0.14, 1.86);
        }, green);
        P.layer(g => g.fillRect(-2.65, 0.02, 5.30, 0.11), mint);
      },
    },
  });
  box.name = 'Monitor signal box';
  seat.group.rotation.y = 0;
  box.position.x = 3.62;
  seat.pivot.add(box);

  const mast = makeCard([[-0.63, 0], [0.63, 0], [0.63, 0.26], [0.36, 0.49], [0.33, 1.04],
    [0.57, 1.24], [0.57, 1.96], [0.30, 2.22], [-0.30, 2.22], [-0.57, 1.96],
    [-0.57, 1.24], [-0.33, 1.04], [-0.36, 0.49], [-0.63, 0.26]], {
    ...stock, seed: 2451, back: 'mirror', paint(P) {
      P.fill(dark);
      P.layer(g => g.fillRect(-0.17, 0.10, 0.34, 1.27), mint);
      P.layer(g => D.ell(g, 0, 1.62, 0.48, 0.48), C.gold);
    },
  });
  box.userData.ridge.add(mast);
  const arm = makeCard([[-0.31, -0.16], [-0.16, -0.31], [0.49, -0.26], [0.65, -0.48],
    [2.72, -0.48], [2.38, 0], [2.72, 0.48], [0.65, 0.48], [0.49, 0.26],
    [-0.16, 0.31], [-0.31, 0.16]], {
    ...stock, seed: 2452, back: 'mirror', folds: [], paint(P) {
      P.fill(C.gold);
      P.layer(g => g.fillRect(0.77, -0.36, 1.36, 0.72), C.wall);
      label(P, '5 MIN', 1.45, -0.14, 40, dark);
      P.layer(g => D.ell(g, 0, 0, 0.20, 0.20), dark);
      P.layer(g => D.ell(g, -0.02, 0.02, 0.085, 0.085), mint);
    },
  });
  arm.name = 'Five-minute semaphore';
  arm.position.set(0, 1.62, 0.09);
  mast.add(arm);
  const follow = p => {
    box.userData.follow(p);
    const lift = H.THREE.MathUtils.smoothstep(p, 0.52, 1);
    arm.rotation.z = 1.40 - 1.03 * lift;
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
