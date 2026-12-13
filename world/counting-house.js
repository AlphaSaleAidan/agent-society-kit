import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addCountingHouse(H, C, green, seat) {
  const w = 5, d = 2.6, h = 2.7;
  const print = H.cardOpts(seat.x, seat.z);
  const stock = { ...print, paper: H.paper, thickness: 0.065, edgeWidth: 0.045, back: 'mirror' };
  const brass = mix(C.gold, C.wall, 0.32);
  const hatch = [[0.48, 1.16], [w - 0.48, 1.16], [w - 0.48, 2.29], [0.48, 2.29]];
  function drawers(P) {
    P.fill(green);
    const width = P.box.w / 2;
    for (let i = 0; i < 2; i++) {
      const x = i * width + 0.16;
      P.layer(g => g.fillRect(x, 0.18, width - 0.32, 0.74), C.timber);
      P.layer(g => g.fillRect(x + 0.09, 0.27, width - 0.50, 0.53), C.stone);
      P.layer(g => g.fillRect(x + width / 2 - 0.39, 0.51, 0.46, 0.15), brass);
    }
    P.layer(g => g.fillRect(0, 1.03, P.box.w, 0.16), C.timber);
    P.layer(g => g.fillRect(0, h - 0.22, P.box.w, 0.16), brass);
  }
  const house = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    h, paper: H.paper, seed: 813, print, holes: { 0: [hatch] },
    paints: { wall: drawers, roof(P) {
      P.fill(green);
      P.layer(g => g.fillRect(-2.33, 0.13, 4.66, 2.34), C.wall);
      P.layer(g => {
        g.fillRect(-0.06, 0.13, 0.12, 2.34);
        for (const x of [-2.12, 0.29]) {
          for (const y of [0.6, 1.15, 1.70]) g.fillRect(x, y, 1.84, 0.09);
        }
      }, C.stone);
      P.layer(g => D.poly(g, [[1.39, 2.48], [1.76, 2.48], [1.76, 0.09], [1.57, 0.32], [1.39, 0.09]]), C.timber);
    } },
  });
  house.name = 'Treasurer’s counting house';
  house.position.x = 3.15;
  seat.pivot.add(house);
  const counter = makeCard([[-2.08, 0], [2.08, 0], [2.08, 0.68], [1.91, 0.85], [-1.91, 0.85], [-2.08, 0.68]], {
    ...stock, seed: 847, paint(P) {
      P.fill(C.timber);
      P.layer(g => g.fillRect(-1.91, 0.09, 3.82, 0.58), green);
      P.layer(g => D.poly(g, [[-1.65, 0.18], [-0.63, 0.15], [-0.55, 0.68], [-1.57, 0.72]]), C.wall);
      for (const [x, y] of [[0.53, 0.32], [0.87, 0.47], [1.34, 0.35]]) {
        P.layer(g => D.ell(g, x, y, 0.24, 0.20), C.gold);
        P.layer(g => D.ell(g, x, y, 0.12, 0.10), brass);
      }
    },
  });
  counter.position.set(0, 1.12, 0.06);
  house.add(counter);

  const frame = makeCard([[-2.13, 0], [2.13, 0], [2.13, 2.11], [1.94, 2.30], [-1.94, 2.30], [-2.13, 2.11]], {
    ...stock, seed: 854, holes: [[[-1.83, 0.24], [1.83, 0.24], [1.83, 2.02], [-1.83, 2.02]]],
    paint(P) {
      P.fill(C.timber);
      P.layer(g => g.fillRect(-2.00, 2.08, 4, 0.13), green);
      for (const x of [-1.98, 1.98]) P.layer(g => D.ell(g, x, 0.17, 0.09, 0.09), brass);
    },
  });
  house.userData.top.add(frame);
  // Each wire and its beads share one cut silhouette with daylight between the rows.
  const beadRows = [[-1.40, -0.88, 1.38], [-1.40, 0.86, 1.38], [0.34, 0.86, 1.38]];
  beadRows.forEach((centers, i) => {
    const top = [[-1.86, 0.055]];
    for (const x of centers) top.push([x - 0.23, 0.055], [x - 0.17, 0.21], [x + 0.15, 0.21], [x + 0.23, 0.055]);
    top.push([1.86, 0.055]);
    const rod = makeCard([...top, ...top.slice().reverse().map(([x, y]) => [x, -y])], {
      ...stock, seed: 855 + i, folds: [], paint(P) {
        P.fill(C.stone);
        for (const x of centers) {
          P.layer(g => g.fillRect(x - 0.23, -0.22, 0.46, 0.44), i === 1 ? green : C.gold);
          P.layer(g => g.fillRect(x - 0.12, -0.14, 0.09, 0.29), C.wall);
        }
      },
    });
    rod.position.set(0, 0.55 + i * 0.58, 0.045);
    frame.add(rod);
  });
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    house.userData.follow(p);
    counter.rotation.x = Math.PI / 2 * H.THREE.MathUtils.smoothstep(p, 0.36, 0.84);
    frame.rotation.x = -Math.PI / 2 * (1 - H.THREE.MathUtils.smoothstep(p, 0.56, 1));
  };
  figure.userData.follow(seat.p);
}
