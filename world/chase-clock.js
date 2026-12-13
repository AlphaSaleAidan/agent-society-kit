import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addChaseClock(H, C, green, seat) {
  const w = 4.2, d = 2.7, h = 1.85;
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, pxPerUnit: 52, thickness: 0.065, edgeWidth: 0.04 };
  const binding = mix(green, C.ink, 0.48);
  const slot = [[0.48, 0.88], [3.72, 0.88], [3.72, 1.40], [0.48, 1.40]];
  function siding(P) {
    P.fill(green);
    P.layer(g => {
      g.fillRect(0, 0, P.box.w, 0.22);
      g.fillRect(0, h - 0.21, P.box.w, 0.21);
    }, binding);
    P.layer(g => {
      for (const x of [0.18, P.box.w - 0.18]) D.ell(g, x, h - 0.34, 0.09, 0.09);
    }, C.gold);
  }
  const booth = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    h, paper: H.paper, seed: 952, print: stock, holes: { 0: [slot] },
    paints: { wall: [P => {
      siding(P);
      P.layer(g => g.fillRect(0.32, 0.75, 3.56, 0.77), C.wall);
      P.layer(g => D.poly(g, [[1.45, 0.67], [2.67, 0.67], [2.48, 0.34], [1.64, 0.34]]), C.gold);
    }, siding, siding, siding], roof(P) {
      P.fill(binding);
      P.layer(g => g.fillRect(-1.95, 0.14, 3.90, 2.42), C.timber);
      P.layer(g => {
        for (const x of [-1.81, 1.48]) g.fillRect(x, 0.30, 0.33, 2.10);
      }, C.gold);
    } },
  });
  booth.name = 'Park and chase timer booth';
  booth.position.x = 2.9;
  seat.pivot.add(booth);

  const cradle = makeCard([[-1.86, 0], [1.86, 0], [1.86, 1.56], [1.66, 1.80], [1.37, 1.80],
    [1.24, 1.55], [1.24, 0.24], [-1.24, 0.24], [-1.24, 1.55], [-1.37, 1.80],
    [-1.66, 1.80], [-1.86, 1.56]], {
    ...stock, seed: 987, folds: ['bottom'], paint(P) {
      P.fill(binding);
      for (const x of [-1.55, 1.55]) {
        P.layer(g => g.fillRect(x - 0.11, 0.27, 0.22, 1.08), green);
        P.layer(g => D.ell(g, x, 1.48, 0.23, 0.23), C.gold);
      }
    },
  });
  booth.userData.top.add(cradle);
  // The narrow strip through the waist is the paper axle. Both faces carry the sand print.
  const half = [[1.08, 1.32], [1.08, 1.11], [0.91, 1.04], [0.78, 0.63], [0.26, 0.16],
    [0.22, 0.085], [1.55, 0.085], [1.55, -0.085], [0.22, -0.085], [0.26, -0.16],
    [0.78, -0.63], [0.91, -1.04], [1.08, -1.11], [1.08, -1.32]];
  const glass = makeCard([...half, ...half.map(([x, y]) => [-x, -y])], {
    ...stock, seed: 988, back: 'mirror', folds: [], paint(P) {
      P.fill(C.timber);
      for (const sign of [-1, 1]) {
        P.layer(g => D.poly(g, [[-0.85, 1.03], [0.85, 1.03], [0.72, 0.66],
          [0.13, 0.13], [-0.13, 0.13], [-0.72, 0.66]].map(([x, y]) => [x, y * sign])), C.wall);
        P.layer(g => g.fillRect(-1.01, sign * 1.22 - 0.055, 2.02, 0.11), green);
      }
      P.layer(g => {
        D.poly(g, [[-0.62, 0.66], [0.62, 0.66], [0.10, 0.19], [-0.10, 0.19]]);
        D.poly(g, [[-0.78, -0.94], [0, -0.56], [0.78, -0.94]]);
        g.fillRect(-0.055, -0.52, 0.11, 0.79);
      }, C.gold);
    },
  });
  glass.name = 'Turning paper hourglass';
  glass.position.set(0, 1.48, 0.09);
  cradle.add(glass);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    booth.userData.follow(p);
    cradle.rotation.x = -Math.PI / 2 + 1.31 * H.THREE.MathUtils.smoothstep(p, 0.63, 1);
  };
  figure.userData.follow(seat.p);
  let from = 0, to = 0, elapsed = 1;
  return {
    turn() {
      if (elapsed < 1) return;
      from = to;
      to = from === 0 ? Math.PI : 0;
      elapsed = 0;
    },
    step(dt) {
      if (elapsed >= 1) return;
      elapsed = Math.min(1, elapsed + dt / 0.85);
      glass.rotation.x = from + (to - from) * H.THREE.MathUtils.smoothstep(elapsed, 0, 1);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
