import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addPhoneExchange(H, C, plum, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.065, edgeWidth: 0.045 };
  const binding = mix(plum, C.ink, 0.52);
  const w = 5.1, d = 3.12, h = 1.95;
  function casing(P) {
    P.fill(plum);
    P.layer(g => g.fillRect(0, 0.08, P.box.w, 0.25), binding);
    P.layer(g => g.fillRect(0, h - 0.23, P.box.w, 0.12), C.gold);
  }
  const window = [[1.33, 0.76], [3.77, 0.76], [3.77, 1.49], [1.33, 1.49]];
  const booth = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    ...stock, h, print: stock, seed: 1811, holes: { 0: [window] },
    paints: {
      wall: [P => {
        casing(P);
        P.layer(g => D.rect(g, 1.18, 0.61, 2.74, 1.02, 0.13), binding);
        P.layer(g => g.fillRect(1.06, 0.61, 2.98, 0.15), C.wall);
        P.layer(g => {
          for (const x of [0.24, 4.28]) {
            [0.31, 0.71, 0.46].forEach((height, i) =>
              D.rect(g, x + i * 0.21, 1.08 - height / 2, 0.13, height, 0.055));
          }
        }, C.plaza);
      }, casing, casing, casing],
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -2.41, 0.13, 4.82, 2.85, 0.30), plum);
        P.layer(g => D.ell(g, 0, 1.27, 1.18, 1.18), C.timber);
        P.layer(g => D.ell(g, 0, 1.27, 1.06, 1.06), binding);
        P.layer(g => {
          for (const x of [-1.83, 1.83]) D.rect(g, x - 0.33, 2.38, 0.66, 0.48, 0.10);
        }, C.gold);
      },
    },
  });
  booth.name = 'Phone Guild test exchange';
  booth.position.x = 3.7;
  seat.group.rotation.y = 0;
  seat.pivot.add(booth);

  function circle(cx, cy, r, n) {
    return Array.from({ length: n }, (_, i) => {
      const a = i * Math.PI * 2 / n;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });
  }
  const dial = makeCard(circle(0, 0, 1.04, 36), {
    ...stock, seed: 1821, folds: [], holes: Array.from({ length: 10 }, (_, i) => {
      const a = (0.28 + i * 0.176) * Math.PI;
      return circle(0.76 * Math.cos(a), 0.76 * Math.sin(a), 0.145, 12);
    }),
    paint(P) {
      P.fill(C.gold);
      P.layer(g => D.ell(g, 0, 0, 0.49, 0.49), binding);
      P.layer(g => D.ell(g, 0, 0, 0.37, 0.37), C.wall);
      P.layer(g => D.poly(g, [[0.52, -0.22], [1.01, -0.22], [1.04, 0], [0.58, -0.02]]), C.wall);
    },
  });
  dial.rotation.x = -Math.PI / 2;
  dial.position.set(0, 0.075, d / 2 - 1.27);
  booth.userData.top.add(dial);

  // The cradle and handset share one cut. Daylight shows through beneath the grip.
  const receiver = makeCard([[-2.11, 0], [-1.53, 0], [-1.42, 0.54], [-0.98, 0.71],
    [-1.03, 1.16], [-0.75, 1.32], [0.75, 1.32], [1.03, 1.16], [0.98, 0.71],
    [1.42, 0.54], [1.53, 0], [2.11, 0], [2.09, 0.47], [2.48, 0.55],
    [2.50, 1.12], [2.24, 1.72], [1.69, 2.01], [0.91, 2.21], [-0.91, 2.21],
    [-1.69, 2.01], [-2.24, 1.72], [-2.50, 1.12], [-2.48, 0.55], [-2.09, 0.47]], {
    ...stock, folds: ['bottom'], back: 'mirror', seed: 1822, paint(P) {
      P.fill(binding);
      P.layer(g => D.poly(g, [[-2.30, 1.29], [-1.62, 1.90], [-0.86, 2.08],
        [0.86, 2.08], [1.62, 1.90], [2.30, 1.29], [1.42, 1.49],
        [0.81, 1.67], [-0.81, 1.67], [-1.42, 1.49]]), plum);
      for (const sign of [-1, 1]) {
        P.layer(g => D.poly(g, [[1.00, 0.73], [2.48, 0.55], [2.49, 0.82],
          [1.02, 1.00]].map(([x, y]) => [x * sign, y])), C.wall);
        P.layer(g => g.fillRect(sign * 1.83 - 0.32, 0.03, 0.64, 0.38), C.gold);
      }
    },
  });
  receiver.position.set(0, 0.04, d / 2 - 2.62);
  booth.userData.top.add(receiver);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    booth.userData.follow(p);
    receiver.rotation.x = -Math.PI / 2 - booth.userData.top.parent.rotation.x;
  };
  figure.userData.follow(seat.p);
}
