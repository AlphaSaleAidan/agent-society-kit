import { draw2 as D, shade } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function browserHall(H, C, clay, x, z, seed) {
  const w = 7.2, d = 4.3, h = 2.65;
  const binding = shade(clay, -0.53);
  const print = { ...H.cardOpts(x, z), pxPerUnit: 42 };

  function siding(P) {
    const span = P.box.w;
    P.fill(clay);
    P.layer(g => {
      g.fillRect(0, 0, span, 0.26);
      g.fillRect(0, h - 0.34, span, 0.34);
    }, binding);
    P.layer(g => {
      for (const u of [0.28, span - 0.28]) D.ell(g, u, h - 0.17, 0.1, 0.1);
    }, C.gold);
  }

  const windowXs = [0.68, 4.6];
  const windows = windowXs.map(u => [[u, 0.83], [u + 1.92, 0.83],
    [u + 1.92, 1.78], [u + 1.66, 2.04], [u, 2.04]]);
  const node = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    h, paper: H.paper, print, seed, holes: { 0: windows },
    paints: {
      wall: [P => {
        siding(P);
        P.layer(g => {
          for (const u of windowXs) D.rect(g, u - 0.14, 0.67, 2.2, 1.51, 0.09);
          D.rect(g, 2.88, -0.1, 1.44, 2.28, 0.23);
        }, C.wall);
        P.layer(g => D.rect(g, 3.03, -0.09, 1.14, 2.09, 0.17), binding);
        P.layer(g => D.ell(g, 3.9, 0.88, 0.11, 0.11), C.gold);
      }, siding, siding, siding],
      roof(P) {
        P.fill(clay);
        P.layer(g => D.rect(g, -3.21, 1.14, 6.42, 2.43, 0.2), binding);
        P.layer(g => {
          for (let row = 0; row < 3; row++) {
            for (let key = 0; key < 8; key++) {
              D.rect(g, -3.01 + key * 0.75 + (row % 2) * 0.12,
                1.92 + row * 0.53, 0.58, 0.37, 0.07);
            }
          }
          D.rect(g, -1.66, 1.35, 3.32, 0.36, 0.08);
        }, C.wall);
        P.layer(g => D.rect(g, -0.91, 0.25, 1.82, 0.63, 0.12), C.plaza);
      },
    },
  });

  const screen = makeCard([[-3.49, 0], [-2.92, 0], [-2.92, -0.19], [-1.94, -0.19],
    [-1.94, 0], [1.94, 0], [1.94, -0.19], [2.92, -0.19], [2.92, 0], [3.49, 0], [3.49, 3.44], [3.25, 3.68],
    [-0.63, 3.68], [-0.96, 4.1], [-2.99, 4.1], [-3.49, 3.62]], {
    ...print, paper: H.paper, seed: seed + 123, folds: ['bottom'], thickness: 0.09,
    paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g, -3.23, 0.24, 6.46, 3.14, 0.14), C.wall);
      P.layer(g => {
        D.rect(g, -2.96, 0.53, 2.58, 2.39, 0.07);
        D.rect(g, -2.88, 3.58, 1.64, 0.23, 0.1);
        D.rect(g, -0.06, 2.48, 2.67, 0.34, 0.06);
        D.rect(g, -0.06, 2.09, 1.94, 0.19, 0.05);
        D.rect(g, -0.06, 0.72, 2.28, 0.19, 0.05);
      }, clay);
      P.layer(g => {
        D.ell(g, -2.23, 2.31, 0.31, 0.31);
        D.rect(g, -0.06, 1.46, 1.7, 0.51, 0.15);
      }, C.gold);
      P.layer(g => D.poly(g, [[-2.95, 0.54], [-2.95, 1.27], [-2.34, 1.88],
        [-1.89, 1.44], [-1.25, 2.16], [-0.39, 1.34], [-0.39, 0.54]]), binding);
    },
  });
  const pointer = makeCard([[0, 1.31], [1.27, 0.53], [0.73, 0.42],
    [1.02, -0.12], [0.66, -0.32], [0.36, 0.23], [0.02, -0.09]], {
    ...print, paper: H.paper, seed: seed + 124, thickness: 0.075, paint(P) {
      P.fill(C.ink);
      P.layer(g => D.poly(g, [[0.13, 1.07], [0.94, 0.58], [0.54, 0.51],
        [0.84, -0.07], [0.71, -0.13], [0.39, 0.43], [0.14, 0.2]]), C.path);
    },
  });
  pointer.position.set(1.03, 0.59, 0.105);
  screen.add(pointer);
  node.userData.top.add(screen);
  screen.position.set(0, 0.17, -1.89);
  const foldBase = node.userData.follow;
  node.userData.follow = p => {
    foldBase(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.66, 1);
    screen.rotation.x = Math.PI / 2 - open * (Math.PI / 2 + 0.16);
  };
  node.userData.follow(1);
  return { node, height: h + 4.25 };
}
