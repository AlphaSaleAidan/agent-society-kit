import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

export function addContactViewer(H, C, teal, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.065, pxPerUnit: 58 };
  const dark = mix(teal, C.ink, 0.68), pale = mix(teal, C.wall, 0.65);
  const w = 5.8, d = 3.1, h = 1.6;
  function letter(P, text, x, y, size, color) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(text, 0, 0);
      g.restore();
    }, color);
  }
  function rail(P) {
    P.fill(teal);
    P.layer(g => g.fillRect(-w / 2, 0.86, w, 0.16), dark);
    P.layer(g => g.fillRect(-w / 2, h - 0.15, w, 0.10), pale);
  }
  const viewer = platform({
    ...stock, w, d, h, print: stock, seed: 2310,
    facePts: [[-2.9, 0], [-2.39, 0], [-2.22, 0.67], [-1.97, 0.84], [1.97, 0.84],
      [2.22, 0.67], [2.39, 0], [2.9, 0], [2.9, h], [-2.9, h]],
    supportPts: [[-2.6, 0], [-2.6, -h], [-2.04, -h], [-2.04, -0.65],
      [2.04, -0.65], [2.04, -h], [2.6, -h], [2.6, 0]],
    paints: {
      face(P) {
        rail(P);
        P.layer(g => D.rect(g, -1.74, 0.91, 3.48, 0.60, 0.10), C.wall);
        letter(P, 'FRESH EYES', 0, 1.06, 42, dark);
      },
      support(P) { P.fill(dark); },
      deck(P) {
        P.fill(teal);
        P.layer(g => g.fillRect(-2.55, 0.23, 5.10, 2.49), dark);
        P.layer(g => g.fillRect(-2.33, 0.40, 3.13, 2.10), C.wall);
        P.layer(g => D.poly(g, [[-2.14, 1.42], [-1.64, 1.82], [-0.87, 2.05],
          [-0.10, 1.90], [0.58, 1.49], [0.03, 1.10], [-0.82, 0.90], [-1.62, 1.05]]), pale);
        P.layer(g => D.ell(g, -0.41, 1.48, 0.43, 0.48), teal);
        P.layer(g => D.ell(g, -0.35, 1.48, 0.20, 0.24), dark);
        P.layer(g => {
          for (const [x, y, dx, dy] of [[-2.18, 2.32, 1, -1], [0.67, 0.57, -1, 1]]) {
            g.fillRect(x, y, 0.46 * dx, 0.10 * dy);
            g.fillRect(x, y, 0.10 * dx, 0.34 * dy);
          }
          g.fillRect(1.03, 0.57, 1.25, 1.64);
        }, C.gold);
        letter(P, 'B', 1.65, 1.22, 83, dark);
        letter(P, 'GAZE', 1.65, 0.79, 36, dark);
      },
    },
  });
  viewer.name = 'Fresh eyes viewing table';
  viewer.position.x = 3.85;
  seat.group.rotation.y = 0;
  seat.pivot.add(viewer);

  const sheet = makeCard([[-2.72, 0], [2.72, 0], [2.72, 2.16], [2.55, 2.34],
    [0.65, 2.34], [0.46, 2.66], [-0.49, 2.66], [-0.66, 2.34], [-2.72, 2.34]], {
    ...stock, seed: 2319, folds: ['bottom'],
    paint(P) {
      P.fill(dark);
      for (const [i, cx] of [-1.72, 0, 1.72].entries()) {
        P.layer(g => g.fillRect(cx - 0.79, 0.27, 1.58, 1.82), i === 1 ? C.gold : pale);
        P.layer(g => g.fillRect(cx - 0.66, 0.41, 1.32, 1.54), teal);
        P.layer(g => {
          D.poly(g, [[cx - 0.60, 0.43], [cx - 0.53, 0.72], [cx, 0.94],
            [cx + 0.49, 0.76], [cx + 0.62, 0.43]]);
          D.ell(g, cx, 1.26, 0.44, 0.55);
        }, C.wall);
        P.layer(g => {
          for (const x of [-0.19, 0.16]) D.ell(g, cx + x, 1.34, 0.145, 0.105);
        }, pale);
        const gaze = i === 1 ? 0.075 : -0.065;
        P.layer(g => {
          for (const x of [-0.19, 0.16]) D.ell(g, cx + x + gaze, 1.34, 0.068, 0.085);
          D.poly(g, [[cx - 0.18, 1.10], [cx - 0.02, 1.04], [cx + 0.18, 1.10],
            [cx + 0.10, 0.99], [cx - 0.05, 0.97], [cx - 0.15, 1.01]]);
        }, dark);
      }
      P.layer(g => D.poly(g, [[-0.43, 2.66], [0.39, 2.66], [0.39, 2.27],
        [0, 2.05], [-0.43, 2.27]]), C.gold);
      letter(P, 'B', 0, 2.28, 38, dark);
    },
  });
  sheet.name = 'Three-frame gaze contact sheet';
  sheet.position.set(0, 0.08, -2.78);
  viewer.userData.deck.add(sheet);
  const follow = p => {
    viewer.userData.follow(p);
    // The sheet lies face down on the table until its rear crease lifts.
    sheet.rotation.x = Math.PI / 2 - 1.82 * H.THREE.MathUtils.smoothstep(p, 0.48, 0.98);
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
