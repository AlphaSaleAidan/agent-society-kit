import { draw2 as D, shade } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function socialPress(H, C, rose, x, z, seed) {
  const width = 7.4, depth = 4.5, bench = 2.85;
  const plum = shade(rose, -0.53);
  const print = { ...H.cardOpts(x, z), pxPerUnit: 44 };

  function typeCase(P) {
    const w = P.box.w;
    P.fill(plum);
    const cols = Math.round(w / 2.4), pitch = w / cols;
    for (const y of [0.28, 1.44]) {
      P.layer(g => {
        for (let i = 0; i < cols; i++) D.rect(g, i * pitch + 0.12, y, pitch - 0.24, 1.01, 0.08);
      }, rose);
      P.layer(g => {
        for (let i = 0; i < cols; i++) {
          const u = (i + 0.5) * pitch;
          D.rect(g, u - 0.31, y + 0.4, 0.62, 0.32, 0.12);
        }
      }, C.gold);
    }
    P.layer(g => g.fillRect(0, bench - 0.22, w, 0.22), C.timber);
  }

  function front(P) {
    typeCase(P);
    P.layer(g => g.fillRect(1.95, 0.53, 3.5, bench - 0.53), C.wall);
    P.layer(g => {
      g.save();
      g.translate(width / 2, 1.48);
      g.scale(1, -1);
      g.textAlign = 'center';
      g.font = 'bold 0.78px Georgia, serif';
      g.fillText('DRAFT', 0, 0);
      g.restore();
    }, plum);
    P.layer(g => {
      g.fillRect(2.34, 1.18, 2.72, 0.12);
      D.poly(g, [[3.47, 0.92], [3.7, 1.08], [3.93, 0.92], [3.7, 0.76]]);
    }, rose);
  }

  function bed(P) {
    P.fill(C.timber);
    P.layer(g => D.rect(g, -3.42, 0.17, 6.84, depth - 0.34, 0.17), plum);
    P.layer(g => g.fillRect(-1.75, 0, 3.5, 3.62), C.wall);
    P.layer(g => {
      D.ell(g, 0, 1.36, 0.65, 0.65);
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(0, 1.36);
        g.rotate(i * Math.PI / 4);
        D.poly(g, [[-0.15, 0.76], [0, 1.14], [0.15, 0.76]]);
        g.restore();
      }
    }, rose);
    P.layer(g => D.ell(g, 0, 1.36, 0.34, 0.34), C.gold);
  }

  const node = prismFold([[0, 0], [width, 0], [width, -depth], [0, -depth]], {
    h: bench, paper: H.paper, seed, print, paints: { wall: [front, typeCase, typeCase, typeCase], roof: bed },
  });
  const stock = { ...print, paper: H.paper, thickness: 0.09, back: 'mirror' };
  const yoke = makeCard([[-3.2, 0], [-2.25, 0], [-2.25, 2.18], [-1.85, 2.56],
    [1.85, 2.56], [2.25, 2.18], [2.25, 0], [3.2, 0], [3, 0.48], [3, 2.95],
    [2.55, 3.4], [0.65, 3.4], [0.42, 3.68], [-0.42, 3.68], [-0.65, 3.4],
    [-2.55, 3.4], [-3, 2.95], [-3, 0.48]], {
    ...stock, seed: seed + 120, paint(P) {
      P.fill(plum);
      P.layer(g => {
        for (const u of [-2.63, 2.63]) D.rect(g, u - 0.18, 0.22, 0.36, 2.64, 0.12);
        D.rect(g, -2.4, 2.86, 4.8, 0.3, 0.12);
      }, rose);
      P.layer(g => {
        for (const u of [-2.63, 2.63]) D.ell(g, u, 2.93, 0.19, 0.19);
      }, C.gold);
    },
  });
  node.userData.top.add(yoke);
  yoke.position.z = -0.55;

  const screw = makeCard([[-1.88, 1.02], [1.88, 1.02], [1.88, 1.32], [0.64, 1.5],
    [0.38, 1.76], [0.38, 3.9], [0.24, 4.05], [-0.24, 4.05], [-0.38, 3.9],
    [-0.38, 1.76], [-0.64, 1.5], [-1.88, 1.32]], {
    ...stock, seed: seed + 121, folds: [], paint(P) {
      P.fill(C.timber);
      P.layer(g => {
        for (const y of [1.75, 2.12, 2.49, 3.53]) {
          D.poly(g, [[-0.38, y], [0.38, y + 0.16], [0.38, y + 0.32], [-0.38, y + 0.16]]);
        }
      }, C.gold);
      P.layer(g => g.fillRect(-1.88, 1.02, 3.76, 0.23), plum);
    },
  });
  yoke.add(screw);
  screw.position.z = 0.1;
  const platen = makeCard([[-1.88, 0], [1.88, 0], [1.88, 1.48], [-1.88, 1.48]], {
    ...stock, seed: seed + 122, paint(P) {
      P.fill(plum);
      P.layer(g => D.rect(g, -1.69, 0.19, 3.38, 1.1, 0.08), C.timber);
    },
  });
  screw.add(platen);
  platen.geometry.translate(0, 0, stock.thickness / 2);
  platen.position.set(0, 1.06, stock.thickness / 2);
  const lever = makeCard([[-0.3, -0.2], [2.31, -0.15], [2.5, -0.29], [2.89, -0.29],
    [3.05, -0.1], [3.05, 0.15], [2.88, 0.3], [2.5, 0.3], [2.31, 0.14], [-0.3, 0.2]], {
    ...stock, seed: seed + 123, folds: [], paint(P) {
      P.fill(C.gold);
      P.layer(g => D.rect(g, 2.41, -0.33, 0.66, 0.66, 0.17), rose);
      P.layer(g => D.ell(g, 0, 0, 0.15, 0.15), plum);
    },
  });
  screw.add(lever);
  lever.position.set(0, 3.25, 0.11);
  lever.rotation.z = 0.32;

  const foldCase = node.userData.follow;
  node.userData.follow = p => {
    foldCase(p);
    const lift = H.THREE.MathUtils.smoothstep(p, 0.48, 1);
    yoke.rotation.x = (1 - lift) * Math.PI / 2;
    platen.rotation.x = lift * Math.PI / 2;
  };
  node.userData.follow(1);
  return { node, height: bench + 4.5 };
}
