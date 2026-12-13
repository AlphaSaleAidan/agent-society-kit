import { draw2 as D, mix, shade } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function sheriffCourt(H, C, blue, x, z, seed) {
  const dark = shade(blue, -0.38), blueGrey = mix(blue, C.wall, 0.44);
  const print = { ...H.cardOpts(x, z), pxPerUnit: 40 };
  const stock = { ...print, paper: H.paper, thickness: 0.075, back: 'mirror' };
  const plan = [[0, 0], [5.8, 0], [6.8, -1], [6.8, -3.8], [5.8, -4.8],
    [0, -4.8], [-1, -3.8], [-1, -1]];
  const opening = [[1.45, 0.98], [4.35, 0.98], [4.35, 2.15], [3.85, 2.62],
    [1.95, 2.62], [1.45, 2.15]];

  function hearingWindow(P) {
    P.fill(C.wall);
    P.layer(g => D.poly(g, [[1.19, 0.77], [4.61, 0.77], [4.61, 2.27],
      [3.96, 2.89], [1.84, 2.89], [1.19, 2.27]]), blue);
    P.layer(g => {
      for (const u of [0.45, 4.92]) {
        D.poly(g, [[u, 2.74], [u + 0.43, 2.74], [u + 0.43, 1.59],
          [u + 0.215, 1.37], [u, 1.59]]);
      }
    }, blue);
    P.layer(g => {
      for (const u of [0.665, 5.135]) D.ell(g, u, 2.39, 0.16, 0.16);
      D.rect(g, 1.03, 0.74, 3.74, 0.27, 0.07);
    }, C.gold);
    P.layer(g => g.fillRect(0, 0, 5.8, 0.29), C.stone);
  }

  function docketWall(P) {
    const w = P.box.w;
    P.fill(blue);
    P.layer(g => g.fillRect(0, 0, w, 0.3), dark);
    P.layer(g => g.fillRect(0, 2.78, w, 0.38), blueGrey);
    if (w < 2) {
      P.layer(g => D.poly(g, [[w / 2, 2.38], [w - 0.27, 1.76], [w / 2, 1.14], [0.27, 1.76]]), C.gold);
      return;
    }
    const n = w > 4 ? 4 : 2, bay = w / n;
    P.layer(g => {
      for (let i = 0; i < n; i++) D.rect(g, (i + 0.14) * bay, 0.73, 0.72 * bay, 1.61, 0.09);
    }, dark);
    P.layer(g => {
      for (let i = 0; i < n; i++) g.fillRect((i + 0.23) * bay, 1.34, 0.54 * bay, 0.75);
    }, C.wall);
    P.layer(g => {
      for (let i = 0; i < n; i++) g.fillRect((i + 0.31) * bay, 1.57, 0.38 * bay, 0.19);
    }, C.timber);
  }

  function roof(P) {
    P.fill(dark);
    P.layer(g => D.poly(g, plan.map(([u, v]) => [(u - 2.9) * 0.93, 2.4 + (-v - 2.4) * 0.88])), blueGrey);
    P.layer(g => D.poly(g, plan.map(([u, v]) => [(u - 2.9) * 0.84, 2.4 + (-v - 2.4) * 0.73])), blue);
    P.layer(g => {
      for (const u of [-2.52, 2.52]) D.poly(g, [[u, 1.82], [u + 0.36, 2.4], [u, 2.98], [u - 0.36, 2.4]]);
    }, C.gold);
  }

  const node = prismFold(plan, { h: 3.2, paper: H.paper, seed, print, holes: { 0: [opening] },
    paints: { wall: plan.map((_, i) => i === 0 ? hearingWindow : docketWall), roof } });
  const standard = makeCard([[-0.88, 0], [0.88, 0], [0.75, 0.32], [0.33, 0.57],
    [0.22, 2.77], [0.41, 3.05], [0, 3.54], [-0.41, 3.05], [-0.22, 2.77], [-0.33, 0.57], [-0.75, 0.32]], {
    ...stock, seed: seed + 131, paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g, [[-0.64, 0.12], [0.64, 0.12], [0.47, 0.35], [-0.47, 0.35]]), C.gold);
      P.layer(g => D.poly(g, [[-0.11, 0.59], [0.1, 0.59], [0.09, 2.71], [-0.07, 2.83]]), C.wall);
    },
  });
  standard.position.z = 1.38;
  node.userData.top.add(standard);
  const beam = makeCard([[-2.98, -0.28], [-2.98, 0.13], [-2.68, 0.27], [-1.71, 0.12], [0, 0.30],
    [1.71, 0.12], [2.68, 0.27], [2.98, 0.13], [2.98, -0.28], [1.74, -0.15], [0, -0.23], [-1.74, -0.15]], {
    ...stock, seed: seed + 132, folds: [], paint(P) {
      P.fill(C.gold);
      P.layer(g => D.ell(g, 0, 0, 0.26, 0.26), dark);
      P.layer(g => D.ell(g, 0, 0, 0.12, 0.12), C.wall);
    },
  });
  beam.position.set(0, 2.96, 0.09);
  standard.add(beam);
  const pans = [-2.64, 2.64].map((u, i) => {
    const pan = makeCard([[-0.12, 0.09], [0.12, 0.09], [0.95, -1.38], [1.04, -1.4],
      [0.91, -1.72], [0.50, -1.99], [-0.50, -1.99], [-0.91, -1.72], [-1.04, -1.4], [-0.95, -1.38]], {
      ...stock, seed: seed + 133 + i, folds: [], holes: [[[-0.67, -1.37], [0, -0.24], [0.67, -1.37]]],
      paint(P) {
        P.fill(C.gold);
        P.layer(g => g.fillRect(-1.04, -1.57, 2.08, 0.18), C.wall);
        P.layer(g => D.poly(g, [[-0.76, -1.66], [0.76, -1.66], [0.41, -1.89], [-0.41, -1.89]]), C.timber);
        P.layer(g => D.ell(g, 0, -0.025, 0.09, 0.09), dark);
      },
    });
    beam.add(pan);
    pan.position.set(u, -0.07, 0.09);
    return pan;
  });
  const foldCourt = node.userData.follow;
  node.userData.follow = p => {
    foldCourt(p);
    const rise = H.THREE.MathUtils.smoothstep(p, 0.55, 1);
    standard.rotation.x = (rise - 1) * Math.PI / 2;
    beam.rotation.z = 0.14 * Math.sin(Math.PI * rise);
    for (const pan of pans) pan.rotation.z = -beam.rotation.z;
  };
  return { node, height: 6.84 };
}
