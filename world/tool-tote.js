import { draw2 as D, shade } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function toolTote(H, C, blue, x, z, seed) {
  const w = 7.2, d = 3.9, h = 2.85;
  const seam = shade(blue, -0.45);
  const print = { ...H.cardOpts(x, z), pxPerUnit: 40 };

  function boards(P) {
    const span = P.box.w;
    P.fill(blue);
    P.layer(g => {
      g.fillRect(0, 0.08, span, 0.31);
      g.fillRect(0, h - 0.36, span, 0.36);
      for (const u of [0.15, span - 0.52]) g.fillRect(u, 0.38, 0.37, h - 0.72);
    }, seam);
    P.layer(g => {
      for (const u of [0.34, span - 0.34]) {
        for (const v of [0.57, h - 0.53]) D.ell(g, u, v, 0.12, 0.12);
      }
    }, C.gold);
  }

  const hatch = [[1.52, 0.91], [5.68, 0.91], [5.68, 1.94],
    [5.42, 2.18], [1.78, 2.18], [1.52, 1.94]];
  const node = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    h, paper: H.paper, seed, print, holes: { 0: [hatch] },
    paints: {
      wall: [P => {
        boards(P);
        P.layer(g => D.rect(g, 1.28, 0.76, 4.64, 1.59, 0.2), C.wall);
        P.layer(g => D.rect(g, 1.11, 0.68, 4.98, 0.24, 0.08), C.timber);
      }, boards, boards, boards],
      roof(P) {
        P.fill(blue);
        P.layer(g => D.rect(g, -w / 2 + 0.17, 0.16, w - 0.34, d - 0.32, 0.2), C.timber);
        P.layer(g => {
          D.rect(g, -3.24, 0.34, 3.83, d - 0.68, 0.12);
          D.rect(g, 0.82, 0.34, 2.44, d - 0.68, 0.12);
        }, seam);
      },
    },
  });
  const stock = { ...print, paper: H.paper, thickness: 0.09, back: 'mirror' };
  const counter = makeCard([[-2.21, 0], [2.21, 0], [2.21, 1.02],
    [1.98, 1.24], [-1.98, 1.24], [-2.21, 1.02]], {
    ...stock, seed: seed + 109, paint(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g, -2.04, 0.09, 4.08, 1, 0.14), C.wall);
      P.layer(g => {
        for (let i = 0; i < 9; i++) {
          const length = i % 2 ? 0.19 : 0.36;
          g.fillRect(-1.85 + i * 0.45, 1.09 - length, 0.1, length);
        }
      }, seam);
    },
  });
  node.add(counter);
  counter.position.set(0, 0.9, 0.1);
  const grip = makeCard([[-3.28, 0], [-2.55, 0], [-2.24, 1.76], [-1.83, 2.12],
    [1.83, 2.12], [2.24, 1.76], [2.55, 0], [3.28, 0], [2.89, 2.24],
    [2.24, 2.96], [-2.24, 2.96], [-2.89, 2.24]], {
    ...stock, seed: seed + 110, paint(P) {
      P.fill(blue);
      P.layer(g => D.rect(g, -2.11, 2.12, 4.22, 0.84, 0.25), C.timber);
      P.layer(g => {
        for (const u of [-1.33, -0.66, 0, 0.66, 1.33])
          D.poly(g, [[u - 0.23, 2.12], [u, 2.12], [u + 0.23, 2.96], [u, 2.96]]);
      }, C.gold);
      P.layer(g => {
        for (const side of [-1, 1]) D.ell(g, side * 2.86, 0.42, 0.16, 0.16);
      }, C.wall);
    },
  });
  const spanner = makeCard([[-0.34, 0], [0.34, 0], [0.34, 2.39], [0.83, 2.74],
    [1, 3.36], [0.8, 3.89], [0.57, 4.01], [0.48, 3.26], [-0.04, 3.04],
    [-0.54, 3.42], [-0.46, 4.11], [-0.76, 3.98], [-1.02, 3.49], [-0.95, 2.87],
    [-0.34, 2.39]], {
    ...stock, seed: seed + 111, paint(P) {
      P.fill(C.wall);
      P.layer(g => D.rect(g, -0.23, -0.1, 0.46, 2.19, 0.19), blue);
      P.layer(g => D.poly(g, [[-0.9, 3.23], [-0.41, 2.76], [0.16, 2.68],
        [0.83, 3.07], [0.72, 2.78], [0.27, 2.41], [-0.32, 2.41], [-0.86, 2.85]]), C.stone);
    },
  });
  const rule = makeCard([[-0.32, 0], [0.32, 0], [0.32, 2.91], [0.2, 3.03], [-0.32, 3.03]], {
    ...stock, seed: seed + 112, paint(P) {
      P.fill(C.gold);
      P.layer(g => g.fillRect(-0.32, 0, 0.13, 3.03), C.wall);
      P.layer(g => {
        for (let i = 1; i < 10; i++) {
          const tick = i % 3 === 0 ? 0.41 : 0.23;
          g.fillRect(0.32 - tick, i * 0.3, tick, 0.09);
        }
      }, C.ink);
    },
  });

  const tray = node.userData.top;
  tray.add(grip, spanner, rule);
  grip.position.z = -0.62;
  spanner.position.set(-1.58, 0.04, 0.77);
  spanner.rotation.z = 0.34;
  rule.position.set(1.31, 0.04, 0.92);
  rule.rotation.z = -0.37;
  const foldCase = node.userData.follow;
  const lift = (p, start) => (H.THREE.MathUtils.smoothstep(p, start, 1) - 1) * Math.PI / 2;
  node.userData.follow = p => {
    foldCase(p);
    counter.rotation.x = H.THREE.MathUtils.smoothstep(p, 0.72, 1) * Math.PI / 2;
    grip.rotation.x = lift(p, 0.5);
    spanner.rotation.x = lift(p, 0.61);
    rule.rotation.x = lift(p, 0.65);
  };
  node.userData.follow(1);
  return { node, height: h + 4.1 };
}
