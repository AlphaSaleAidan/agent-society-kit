import { draw2 as D, mix, shade } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function slateStudio(H, C, teal, x, z, seed) {
  const width = 7.6, depth = 4.4, height = 4;
  const slate = shade(teal, -0.55), seaGlass = mix(teal, C.wall, 0.48);
  const print = { ...H.cardOpts(x, z), pxPerUnit: 40 };

  function stripes(P, left, bottom, h) {
    P.layer(g => {
      for (let i = 0; i < 4; i++) {
        const u = left + i * 1.5;
        D.poly(g, [[u, bottom], [u + 0.72, bottom], [u + 1.24, bottom + h], [u + 0.52, bottom + h]]);
      }
    }, C.wall);
  }

  function front(P) {
    P.fill(teal);
    P.layer(g => g.fillRect(0, 0, width, 0.23), slate);
    P.layer(g => D.rect(g, 1.89, 0, 3.82, 3.05, 0.12), C.gold);
    P.layer(g => g.fillRect(2.11, 0, 3.38, 2.81), slate);
    P.layer(g => {
      D.poly(g, [[2.11, 2.81], [3.65, 2.81], [2.59, 1.28], [2.76, 0.16], [2.11, 0.16]]);
      D.poly(g, [[5.49, 2.81], [3.95, 2.81], [5.01, 1.28], [4.84, 0.16], [5.49, 0.16]]);
    }, seaGlass);
    P.layer(g => {
      for (const u of [1.01, width - 1.01]) D.ell(g, u, 1.83, 0.46, 0.46);
    }, C.wall);
    P.layer(g => {
      for (const u of [1.01, width - 1.01]) D.ell(g, u, 1.83, 0.24, 0.24);
    }, C.gold);
    P.layer(g => g.fillRect(0, height - 0.78, width, 0.78), slate);
    stripes(P, 1.02, height - 0.7, 0.63);
  }

  function lightBank(P) {
    const w = P.box.w;
    P.fill(teal);
    P.layer(g => g.fillRect(0.26, 1.22, w - 0.52, 1.74), slate);
    const n = Math.round(w / 1.8), bay = (w - 0.84) / n;
    P.layer(g => {
      for (let i = 0; i < n; i++) D.rect(g, 0.5 + i * bay, 1.42, bay - 0.16, 1.32, 0.12);
    }, C.window);
    P.layer(g => g.fillRect(0, 1.09, w, 0.23), seaGlass);
  }

  function contactSheet(P) {
    P.fill(slate);
    P.layer(g => {
      for (const row of [0.22, depth - 0.5]) {
        for (let i = 0; i < 9; i++) D.rect(g, -3.5 + i * 0.82, row, 0.43, 0.28, 0.05);
      }
    }, C.wall);
    for (let i = 0; i < 3; i++) {
      const u = (i - 1) * 2.4, v = 1.67 + i * 0.34;
      P.layer(g => D.rect(g, u - 1.1, 0.79, 2.2, 2.82, 0.09), teal);
      P.layer(g => D.poly(g, [[u - 1.1, 0.79], [u - 1.1, 1.46], [u + 1.1, 0.99], [u + 1.1, 0.79]]), seaGlass);
      P.layer(g => D.poly(g, [[u - 0.88, v + 0.15], [u - 0.4, v + 0.03], [u + 0.09, v],
        [u + 0.52, v + 0.46], [u + 0.91, v + 0.33], [u + 0.21, v - 0.27], [u - 0.39, v - 0.29]]), C.wall);
      P.layer(g => D.poly(g, [[u - 0.39, v - 0.23], [u + 0.26, v + 0.11],
        [u - 0.69 + i * 0.12, v + 0.27 + i * 0.37]]), mix(C.gold, C.wall, 0.44));
    }
  }

  const node = prismFold([[0, 0], [width, 0], [width, -depth], [0, -depth]], {
    h: height, paper: H.paper, print, seed, paints: { wall: [front, lightBank, lightBank, lightBank], roof: contactSheet },
  });
  // The arm and its pin share an origin just outside the front wall so the arm clears the roof on the way down.
  const arm = makeCard([[-0.38, -0.31], [width - 0.54, -0.31], [width - 0.41, -0.15],
    [width - 0.41, 0.54], [width - 0.58, 0.65], [-0.23, 0.65], [-0.38, 0.47]], {
    ...print, paper: H.paper, seed: seed + 151, thickness: 0.09, folds: [], back: 'mirror',
    paint(P) {
      P.fill(slate);
      stripes(P, 0.6, -0.31, 0.96);
      P.layer(g => D.ell(g, 0, 0, 0.27, 0.27), C.gold);
      P.layer(g => D.ell(g, 0, 0, 0.12, 0.12), C.ink);
    },
  });
  arm.position.set(-width / 2 + 0.41, height - 0.32, 0.16);
  node.add(arm);
  const foldWalls = node.userData.follow;
  node.userData.follow = p => {
    foldWalls(p);
    arm.rotation.z = 0.36 * H.THREE.MathUtils.smoothstep(p, 0.62, 1);
  };
  return { node, height: height + 2.85 };
}
