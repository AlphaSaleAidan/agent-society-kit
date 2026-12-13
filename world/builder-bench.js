import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addBuilderBench(H, C, blue, seat) {
  const w = 4.3, d = 2.5, height = 1.28;
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, pxPerUnit: 48, thickness: 0.065, edgeWidth: 0.045 };
  const slate = mix(blue, C.ink, 0.45);
  const opening = span => [[0.31, 0.12], [span - 0.31, 0.12], [span - 0.42, 0.68],
    [span - 0.66, 0.91], [0.66, 0.91], [0.42, 0.68]];
  const desk = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    h: height, paper: H.paper, seed: 931, print: stock,
    holes: { 0: [opening(w)], 1: [opening(d)], 2: [opening(w)], 3: [opening(d)] },
    paints: {
      wall(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(0, 1.01, P.box.w, 0.21), C.gold);
        P.layer(g => {
          for (const x of [0.19, P.box.w - 0.19]) D.ell(g, x, 0.78, 0.085, 0.085);
        }, C.wall);
      },
      roof(P) {
        P.fill(blue);
        P.layer(g => g.fillRect(-1.91, 0.21, 3.82, 1.53), slate);
        P.layer(g => {
          for (let row = 0; row < 2; row++) {
            for (let key = 0; key < 7; key++) g.fillRect(-1.72 + key * 0.49 + row * 0.08, 0.84 + row * 0.43, 0.36, 0.28);
          }
          g.fillRect(-1.05, 0.41, 2.10, 0.23);
        }, C.wall);
        P.layer(g => g.fillRect(1.22, 0.41, 0.45, 0.23), C.gold);
      },
    },
  });
  const lid = makeCard([[-2.12, 0], [2.12, 0], [2.12, 2.16], [1.95, 2.33],
    [-0.32, 2.33], [-0.53, 2.61], [-1.92, 2.61], [-2.12, 2.41]], {
    ...stock, seed: 941, folds: ['bottom'], paint(P) {
      P.fill(blue);
      P.layer(g => g.fillRect(-1.90, 0.24, 3.80, 1.84), C.wall);
      P.layer(g => {
        g.fillRect(-1.79, 0.35, 2.04, 1.61);
        g.fillRect(0.38, 0.35, 1.41, 1.61);
      }, slate);
      P.layer(g => {
        D.poly(g, [[-1.57, 1.71], [-1.17, 1.41], [-1.57, 1.11], [-1.68, 1.25], [-1.46, 1.41], [-1.68, 1.57]]);
        g.fillRect(-1.00, 1.27, 0.59, 0.17);
        g.fillRect(-1.54, 0.68, 0.38, 0.20);
        g.fillRect(-1.79, 2.37, 0.93, 0.12);
      }, C.gold);
      P.layer(g => D.poly(g, [[0.54, 1.38], [1.08, 1.71], [1.62, 1.38], [1.62, 0.91],
        [1.08, 0.59], [0.54, 0.91]]), C.wall);
      P.layer(g => D.poly(g, [[0.54, 1.38], [1.08, 1.07], [1.08, 0.59], [0.54, 0.91]]), C.gold);
      P.layer(g => D.poly(g, [[1.08, 1.07], [1.62, 1.38], [1.62, 0.91], [1.08, 0.59]]), C.stone);
    },
  });
  lid.position.set(0, 0.07, -d / 2 + 0.14);
  desk.userData.top.add(lid);
  desk.position.set(2.98, 0, 0.40);
  desk.name = 'Builder’s split-pane workbench';
  seat.pivot.add(desk);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    desk.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.58, 1);
    lid.rotation.x = Math.PI / 2 - open * 1.82;
  };
  figure.userData.follow(seat.p);
}
