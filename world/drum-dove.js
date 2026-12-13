import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addDrumDove(H, C, plum, seat, drum) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.036, edgeWidth: 0.027,
    pxPerUnit: 96, back: 'mirror', folds: ['bottom'] };
  const shadow = mix(plum, C.ink, 0.62);
  const swivel = new H.THREE.Group();
  swivel.name = 'Wingbeat dove';
  drum.userData.top.add(swivel);

  const bird = makeCard([[-0.43,0],[0.37,0],[0.30,0.14],[0.21,0.17],[0.22,0.74],
    [0.62,0.86],[0.91,1.13],[1.02,1.41],[1.33,1.50],[1.03,1.63],
    [0.92,1.87],[0.72,1.98],[0.47,1.95],[0.30,1.80],[0.19,1.53],
    [-0.53,1.39],[-1.43,1.76],[-1.38,1.49],[-1.59,1.51],[-1.32,1.18],
    [-0.73,0.90],[-0.23,0.74],[-0.22,0.17],[-0.38,0.13]], {
    ...stock, seed: 16540, paint(P) {
      P.fill(C.wall);
      P.layer(g => D.poly(g, [[-0.43,0],[0.37,0],[0.30,0.14],[0.21,0.17],
        [0.22,0.78],[-0.23,0.78],[-0.22,0.17],[-0.38,0.13]]), plum);
      P.layer(g => D.rect(g, -0.19, 0.36, 0.38, 0.14, 0.025), C.gold);
      P.layer(g => D.poly(g, [[-1.47,1.49],[-0.68,1.15],[0.01,1.11],[0.43,1.29],
        [0.76,1.25],[0.56,0.94],[0.14,0.82],[-0.57,0.96],[-1.27,1.22]]), C.stone);
      P.layer(g => D.poly(g, [[0.13,1.50],[0.37,1.66],[0.50,1.54],[0.81,1.42],
        [0.66,1.34],[0.38,1.43]]), plum);
      P.layer(g => D.poly(g, [[1.00,1.62],[1.33,1.50],[1.00,1.43]]), C.gold);
      P.layer(g => D.ell(g, 0.82, 1.71, 0.083, 0.083), shadow);
    },
  });
  swivel.add(bird);

  const wing = makeCard([[-0.45,0],[0.31,0],[0.38,0.39],[0.22,0.77],[-0.19,1.15],
    [-0.81,1.49],[-0.73,1.21],[-1.01,1.32],[-0.94,1.05],[-1.16,1.11],
    [-1.03,0.79],[-0.72,0.42]], {
    ...stock, seed: 16541, paint(P) {
      P.fill(C.plaza);
      P.layer(g => D.poly(g, [[-1.12,1.07],[-0.52,0.71],[-0.26,0.32],
        [-0.56,0.44],[-0.97,0.81]]), C.stone);
      P.layer(g => D.poly(g, [[-0.96,1.27],[-0.33,0.88],[-0.01,0.50],
        [-0.29,0.62],[-0.86,1.03]]), C.wall);
      P.layer(g => D.poly(g, [[-0.77,1.43],[-0.16,1.09],[0.18,0.75],
        [0.29,0.44],[-0.04,0.68],[-0.65,1.18]]), C.cloud);
      P.layer(g => D.poly(g, [[-0.43,0.04],[0.29,0.04],[0.31,0.27],
        [0.13,0.39],[-0.04,0.29],[-0.23,0.37],[-0.52,0.26]]), C.wall);
    },
  });
  const farWing = wing.clone();
  bird.add(wing, farWing);
  wing.position.set(0, 1.25, stock.thickness);
  farWing.position.set(0, 1.25, -stock.thickness);

  // The cap revolves under a fixed spindle. Both wing creases read the same third-turn as the pictures.
  const stops = [0.55, Math.PI / 2, 2.20];
  return function pose(p) {
    const raised = H.THREE.MathUtils.smoothstep(p, 0.68, 1);
    const angle = drum.rotation.y;
    const phase = H.THREE.MathUtils.euclideanModulo(-angle * 3 / (2 * Math.PI), 3);
    const frame = Math.floor(phase);
    const t = H.THREE.MathUtils.smoothstep(phase - frame, 0, 1);
    const spread = H.THREE.MathUtils.lerp(stops[frame], stops[(frame + 1) % 3], t);
    swivel.rotation.y = -angle;
    bird.rotation.x = -(1 - raised) * Math.PI / 2;
    wing.rotation.x = spread * raised;
    farWing.rotation.x = -wing.rotation.x;
  };
}
