import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addReviewDesk(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, pxPerUnit: 54, thickness: 0.065 };
  const binding = mix(red, C.ink, 0.48);
  const desk = prismFold([[0, 0], [4.8, 0], [4.8, -2.45], [0, -2.45]], {
    h: 1.35, paper: H.paper, seed: 1101, print: stock, paints: {
      wall(P) {
        const w = P.box.w;
        P.fill(binding);
        for (const y of [0.16, 0.72]) {
          P.layer(g => g.fillRect(0.15, y, w - 0.30, 0.47), red);
          P.layer(g => D.rect(g, w / 2 - 0.49, y + 0.09, 0.98, 0.30, 0.07), C.gold);
          P.layer(g => g.fillRect(w / 2 - 0.30, y + 0.17, 0.60, 0.11), C.wall);
        }
      },
      roof(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-2.27, 0.11, 4.54, 2.23), C.stone);
        P.layer(g => g.fillRect(-2.18, 0.19, 4.36, 0.21), binding);
      },
    },
  });

  const proof = makeCard([[-2.20, 0], [2.20, 0], [2.20, 2.89], [1.88, 3.21],
    [0.15, 3.21], [0, 3.07], [-0.15, 3.21], [-2.20, 3.21]], {
    ...stock, seed: 1110, folds: ['bottom'], paint(P) {
      P.fill(C.wall);
      P.layer(g => {
        g.fillRect(-2.20, 0, 4.40, 0.24);
        g.fillRect(-0.05, 0.24, 0.10, 2.91);
        D.poly(g, [[1.88, 3.21], [2.20, 2.89], [1.88, 2.89]]);
      }, C.stone);
      for (const [column, accent] of [[-2.05, red], [0.14, C.greenB]]) {
        P.layer(g => g.fillRect(column, 2.58, 1.90, 0.37), binding);
        P.layer(g => g.fillRect(column, 1.53, 1.90, 0.66), accent);
        P.layer(g => {
          g.fillRect(column + 0.15, 1.80, 0.42, 0.12);
          if (column > 0) g.fillRect(column + 0.30, 1.65, 0.12, 0.42);
          g.fillRect(column + 0.74, 1.78, column < 0 ? 0.69 : 0.98, 0.17);
        }, C.cloud);
        P.layer(g => {
          g.fillRect(column + 0.12, 2.32, 1.24, 0.12);
          g.fillRect(column + 0.28, 1.10, 1.35, 0.15);
          g.fillRect(column + 0.12, 0.73, 0.79, 0.15);
        }, C.timber);
      }
    },
  });
  proof.position.set(0, 0.06, 0.61);
  desk.userData.top.add(proof);

  // The arm and rim are one die cut. The amended line is on the sheet behind the aperture.
  const radius = 1.18, center = 2.27, neck = 0.18, join = Math.asin(neck / radius);
  const rim = Array.from({ length: 49 }, (_, i) => {
    const a = -Math.PI / 2 + join + (2 * Math.PI - 2 * join) * i / 48;
    return [radius * Math.cos(a), center + radius * Math.sin(a)];
  });
  const hole = Array.from({ length: 48 }, (_, i) => {
    const a = 2 * Math.PI * i / 48;
    return [0.84 * Math.cos(a), center + 0.84 * Math.sin(a)];
  });
  const loupe = makeCard([[neck, 0.10], ...rim,
    [-neck, 0.10], [-0.11, 0], [0.11, 0]], {
    ...stock, seed: 1111, holes: [hole], folds: [], back: 'mirror', paint(P) {
      P.fill(binding);
      P.layer(g => D.ell(g, 0, center, 1.12, 1.12), C.gold);
      P.layer(g => D.ell(g, 0, center, 0.94, 0.94), C.timber);
      P.layer(g => g.fillRect(-0.13, 0.41, 0.26, 0.73), red);
      P.layer(g => D.ell(g, 0, 0.18, 0.105, 0.105), C.gold);
    },
  });
  loupe.position.set(1.96, 0.32, 0.10);
  proof.add(loupe);
  desk.position.set(3.20, 0, 0.46);
  desk.name = 'Code Reviewer’s proof desk';
  seat.pivot.add(desk);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    desk.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p, 0.54, 1);
    proof.rotation.x = -Math.PI / 2 + rise * 1.03;
    loupe.rotation.z = 1.25 - rise * 0.80;
  };
  figure.userData.follow(seat.p);
}
