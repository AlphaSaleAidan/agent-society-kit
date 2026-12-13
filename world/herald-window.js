import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addHeraldWindow(H, C, wax, seat) {
  const w = 4.5, d = 2.7, h = 2.8;
  const print = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 52 };
  const warm = mix(C.wall, C.gold, 0.33);
  const hatch = [[0.52, 1.05], [3.98, 1.05], [3.98, 2.26], [0.52, 2.26]];
  const booth = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    h, paper: H.paper, seed: 613, print, holes: { 0: [hatch] },
    paints: {
      wall(P) {
        const width = P.box.w;
        P.fill(C.gold);
        P.layer(g => g.fillRect(0, 0.14, width, 0.27), C.timber);
        P.layer(g => g.fillRect(0.28, 0.88, width - 0.56, 1.57), C.wall);
        P.layer(g => {
          for (let i = 0; i < 2; i++) {
            const x = 0.46 + i * (width - 0.8) / 2;
            g.fillRect(x, 1.12, (width - 1.18) / 2, 1.06);
          }
        }, C.timber);
        P.layer(g => {
          for (let i = 0; i < 2; i++) {
            const x = 0.52 + i * (width - 0.8) / 2;
            D.poly(g, [[x, 1.12], [x, 1.71], [x + (width - 1.5) / 2, 1.89], [x + (width - 1.5) / 2, 1.12]]);
          }
        }, warm);
      },
      roof(P) {
        P.fill(warm);
        P.layer(g => D.poly(g, [[-w / 2, 0], [0, 1.85], [w / 2, 0]]), C.path);
        P.layer(g => D.poly(g, [[-w / 2, d], [w / 2, d], [0.2, 0.78], [-0.2, 0.78]]), C.wall);
        P.layer(g => D.ell(g, 0, 1.04, 0.48, 0.43), wax);
        P.layer(g => D.poly(g, [[-0.31, 1.25], [0.29, 1.23], [0.16, 1.07], [-0.03, 1.04],
          [0.13, 1.02], [-0.04, 0.88], [-0.18, 0.91]]), C.gold);
      },
    },
  });
  const stock = { ...print, paper: H.paper, thickness: 0.06, edgeWidth: 0.045, back: 'mirror' };
  const shelf = makeCard([[-1.85, 0], [1.85, 0], [1.85, 0.76], [1.67, 0.9], [-1.67, 0.9], [-1.85, 0.76]], {
    ...stock, seed: 645, paint(P) {
      P.fill(C.timber);
      P.layer(g => g.fillRect(-1.66, 0.12, 3.32, 0.64), warm);
      P.layer(g => g.fillRect(0.27, 0.21, 1.04, 0.46), C.wall);
      P.layer(g => D.poly(g, [[0.27, 0.67], [1.31, 0.67], [0.79, 0.34]]), C.gold);
    },
  });
  shelf.position.set(0, 1.05, 0.09);
  const post = makeCard([[-1.49, 0], [1.49, 0], [1.49, 0.39], [1.33, 0.39],
    [1.25, 0.93], [0.19, 0.8], [0.21, 0.48], [-0.12, 0.48], [-0.06, 0.75],
    [-1.23, 0.95], [-1.33, 0.39], [-1.49, 0.39]], {
    ...stock, seed: 646, paint(P) {
      P.fill(C.path);
      P.layer(g => {
        D.poly(g, [[-1.23, 0.95], [-0.06, 0.75], [-0.72, 0.45]]);
        D.poly(g, [[0.19, 0.8], [1.25, 0.93], [0.78, 0.47]]);
      }, warm);
      P.layer(g => g.fillRect(-1.49, 0, 2.98, 0.39), C.timber);
      P.layer(g => g.fillRect(-0.34, 0.11, 0.68, 0.17), C.gold);
    },
  });
  post.position.set(0, 1.03, -0.12);
  const flag = makeCard([[-0.19, -0.18], [0.19, -0.18], [0.19, 1.48], [1.19, 1.48],
    [1.19, 2.34], [-0.19, 2.34]], {
    ...stock, seed: 647, paint(P) {
      P.fill(wax);
      P.layer(g => g.fillRect(-0.09, 0.22, 0.14, 1.84), C.gold);
      P.layer(g => D.ell(g, 0, 0, 0.12, 0.12), C.timber);
      P.layer(g => g.fillRect(0.21, 1.68, 0.77, 0.46), C.wall);
      P.layer(g => D.poly(g, [[0.21, 2.14], [0.98, 2.14], [0.6, 1.83]]), warm);
    },
  });
  flag.position.set(1.99, 2.34, 0.14);
  booth.add(shelf, flag, post);
  booth.name = 'Herald’s dispatch window';
  booth.position.x = 3.08;
  seat.pivot.add(booth);
  // The figure hops on ledger events. Its neighbour shares only the ground hinge.
  seat.pivot.children[0].userData.follow = p => {
    booth.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.48, 1);
    shelf.rotation.x = open * Math.PI / 2;
    flag.rotation.z = (1 - open) * Math.PI / 2 + open * 0.1;
  };
  seat.pivot.children[0].userData.follow(seat.p);
}
