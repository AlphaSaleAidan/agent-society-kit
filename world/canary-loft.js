import { draw2 as D, fromDrawing, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addCanaryLoft(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.065, edgeWidth: 0.045, pxPerUnit: 54 };
  const binding = mix(blue, C.ink, 0.46);
  const windowY = 1.73;
  const flightHole = Array.from({ length: 32 }, (_, i) => {
    const a = i * Math.PI / 16;
    return [0.60 * Math.cos(a), windowY + 0.60 * Math.sin(a)];
  });
  const loft = boxFold({
    w: 3.8, d: 2.65, wallH: 2.75, roofH: 0.98, overhang: 0.23,
    ...stock, seed: 1007, print: stock, holes: { front: [flightHole] },
    paints: {
      front(P) {
        P.fill(C.wall);
        P.layer(g => {
          g.fillRect(-1.90, 0, 3.80, 0.44);
          for (const x of [-1.73, 1.47]) g.fillRect(x, 0.43, 0.26, 2.32);
          D.ell(g, 0, windowY, 0.87, 0.87);
        }, blue);
        P.layer(g => D.ell(g, 0, windowY, 0.72, 0.72), binding);
        P.layer(g => g.fillRect(-0.83, 0.73, 1.66, 0.21), C.gold);
      },
      gable(P) {
        const mid = (P.box.x0 + P.box.x1) / 2;
        P.fill(blue);
        P.layer(g => g.fillRect(mid - 1.16, 0.42, 2.32, 1.94), binding);
        P.layer(g => D.poly(g, [[mid - 0.90, 1.48], [mid - 0.18, 2.11], [mid - 0.18, 1.73],
          [mid + 0.73, 1.73], [mid + 0.73, 0.80], [mid + 0.38, 0.80], [mid + 0.38, 1.27],
          [mid - 0.18, 1.27], [mid - 0.18, 0.91]]), C.wall);
        P.layer(g => D.ell(g, mid, 2.94, 0.22, 0.22), C.gold);
      },
      roof(P) {
        P.fill(binding);
        for (const y of [0.80, 0.05]) {
          P.layer(g => {
            for (let i = 0; i < 5; i++) {
              const x = -2.06 + i * 0.83;
              D.poly(g, [[x, y + 0.81], [x + 0.79, y + 0.81], [x + 0.79, y + 0.22],
                [x + 0.40, y], [x, y + 0.22]]);
            }
          }, y > 0.1 ? mix(blue, C.wall, 0.24) : blue);
        }
      },
    },
  });
  const birdPts = fromDrawing(g => {
    g.beginPath();
    g.moveTo(-0.42, 0); g.lineTo(0.39, 0); g.lineTo(0.33, 0.34);
    g.bezierCurveTo(0.91, 0.46, 1.09, 1.03, 1.06, 1.30);
    g.lineTo(1.49, 1.48); g.lineTo(1.06, 1.66);
    g.bezierCurveTo(0.94, 2.15, 0.33, 2.18, 0.04, 1.82);
    g.bezierCurveTo(-0.18, 1.56, -0.24, 1.39, -0.66, 1.30);
    g.lineTo(-1.65, 1.55); g.lineTo(-1.51, 1.10); g.lineTo(-1.66, 1.04);
    g.lineTo(-0.95, 0.69); g.quadraticCurveTo(-0.67, 0.38, -0.34, 0.33);
    g.closePath(); g.fill();
  }, { w: 3.6, h: 2.24, name: 'Release canary' });
  const bird = makeCard(birdPts, {
    ...stock, seed: 1027, back: 'mirror', folds: ['bottom'], paint(P) {
      P.fill(C.gold);
      P.layer(g => D.poly(g, [[0.31, 1.00], [-0.26, 1.34], [-1.40, 1.43],
        [-0.98, 0.95], [-0.54, 0.72], [-0.02, 0.72]]), binding);
      P.layer(g => D.poly(g, [[0.14, 1.05], [-0.24, 1.25], [-1.23, 1.35],
        [-0.75, 1.05], [-0.26, 0.90]]), C.wall);
      P.layer(g => {
        D.ell(g, 0.73, 1.70, 0.18, 0.18);
        D.poly(g, [[1.03, 1.67], [1.49, 1.48], [1.04, 1.31]]);
        g.fillRect(-0.42, 0, 0.84, 0.32);
      }, C.timber);
      P.layer(g => D.ell(g, 0.74, 1.72, 0.095, 0.095), C.ink);
    },
  });
  loft.userData.ridge.add(bird);
  loft.name = 'Release Keeper’s canary loft';
  loft.position.set(2.95, 0, 0);
  seat.pivot.add(loft);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    loft.userData.follow(p);
    bird.rotation.x = -0.84 * (1 - H.THREE.MathUtils.smoothstep(p, 0.55, 1));
  };
  figure.userData.follow(seat.p);
}
