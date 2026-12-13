import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addParcelShop(H, C, rust, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.075, edgeWidth: 0.055 };
  const kraft = mix(C.wall, C.timber, 0.35), crease = mix(rust, C.ink, 0.50);
  const w = 5.6, d = 3.2, h = 2.65;
  const hatch = [[2.0, 0.76], [5.18, 0.76], [5.18, 2.13], [2.0, 2.13]];
  function wrapping(P, band) {
    P.fill(kraft);
    P.layer(g => g.fillRect(0, 0.14, P.box.w, 0.22), C.timber);
    P.layer(g => g.fillRect(band, 0, 0.72, h), rust);
    P.layer(g => g.fillRect(band + 0.11, 0, 0.10, h), C.wall);
  }
  function side(P) {
    wrapping(P, d / 2 - 0.36);
    P.layer(g => D.poly(g, [[0.18, 1.94], [0.94, 1.94], [0.94, 2.36], [0.18, 2.36]]), C.wall);
    P.layer(g => { for (const x of [0.31, 0.52, 0.72]) g.fillRect(x, 2.03, 0.10, 0.25); }, crease);
  }
  const shop = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    ...stock, h, seed: 1720, print: stock, holes: { 0: [hatch] },
    paints: {
      wall: [
        P => {
          wrapping(P, 1.05);
          P.layer(g => D.rect(g, 1.83, 0.61, 3.52, 1.68, 0.12), crease);
          P.layer(g => g.fillRect(1.71, 0.59, 3.74, 0.19), C.gold);
        },
        side, P => wrapping(P, w - 1.77), side,
      ],
      roof(P) {
        P.fill(kraft);
        P.layer(g => g.fillRect(-w / 2, d / 2 - 0.36, w, 0.72), rust);
        P.layer(g => g.fillRect(-1.75, 0, 0.72, d), rust);
        P.layer(g => {
          g.fillRect(-w / 2, d / 2 - 0.25, w, 0.10);
          g.fillRect(-1.64, 0, 0.10, d);
        }, C.wall);
        P.layer(g => D.poly(g, [[0.17, 0.20], [2.39, 0.36], [2.26, 1.97], [0.05, 1.81]]), C.cloud);
        P.layer(g => {
          D.poly(g, [[1.63, 1.28], [2.10, 1.32], [2.06, 1.73], [1.59, 1.69]]);
          g.fillRect(0.43, 0.82, 0.91, 0.14);
          g.fillRect(0.43, 0.52, 1.20, 0.14);
        }, crease);
      },
    },
  });
  const orders = makeCard([[0, 0], [2.39, 0], [2.39, 0.53], [1.57, 0.66],
    [1.33, 0.55], [1.33, 0.93], [0.40, 1.05], [0, 0.86]], {
    ...stock, seed: 1740, back: 'mirror', paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g, [[0, 0.86], [0.40, 1.05], [1.33, 0.93], [0.95, 0.73]]), C.wall);
      P.layer(g => D.poly(g, [[0, 0], [0.95, 0], [0.95, 0.73], [0, 0.86]]), kraft);
      P.layer(g => D.poly(g, [[0.33, 0], [0.54, 0], [0.54, 0.79], [0.93, 0.98],
        [0.73, 1.01], [0.33, 0.82]]), rust);
      P.layer(g => D.poly(g, [[1.18, 0], [2.39, 0], [2.39, 0.53], [1.57, 0.66], [1.18, 0.49]]), C.gold);
      P.layer(g => g.fillRect(1.63, 0.15, 0.51, 0.24), C.cloud);
    },
  });
  orders.position.set(-0.63, 0.76, 0);
  shop.add(orders);
  const bow = makeCard([[-1.51, 0.61], [-1.61, 1.29], [-1.35, 1.66], [-0.90, 1.64],
    [-0.12, 0.84], [0.12, 0.86], [1.09, 1.49], [1.53, 1.38], [1.61, 0.94],
    [1.33, 0.53], [0.41, 0.32], [0.99, 0.04], [0.48, 0.09], [0.29, 0],
    [0, 0.32], [-0.50, 0], [-0.66, 0.14], [-1.08, 0.07], [-0.45, 0.43]], {
    ...stock, seed: 1741, back: 'mirror',
    holes: [
      [[-1.23, 0.92], [-1.27, 1.28], [-1.08, 1.32], [-0.47, 0.72]],
      [[0.49, 0.69], [1.15, 1.14], [1.29, 1.07], [1.17, 0.81]],
    ],
    paint(P) {
      P.fill(rust);
      P.layer(g => D.poly(g, [[-1.55, 0.86], [-0.16, 0.56], [1.50, 0.83], [1.42, 0.42], [0, 0.29], [-1.52, 0.56]]), crease);
      P.layer(g => D.rect(g, -0.30, 0.32, 0.62, 0.55, 0.13), C.gold);
      P.layer(g => g.fillRect(-0.13, 0.42, 0.13, 0.34), C.wall);
    },
  });
  bow.position.set(-1.39, 0.02, 0);
  shop.userData.top.add(bow);
  shop.name = 'Ecommerce parcel shop';
  shop.position.x = 3.9;
  seat.group.rotation.y = 0;
  seat.pivot.add(shop);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    shop.userData.follow(p);
    // The bow stays parallel to the shopfront as the lid turns under it.
    bow.rotation.x = -Math.PI / 2 - shop.userData.top.parent.rotation.x;
  };
  figure.userData.follow(seat.p);
}
