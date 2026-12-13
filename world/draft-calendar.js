import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addDraftCalendar(H, C, rose, seat) {
  const width = 5.2, depth = 3.6, wallH = 1.95, roofH = 2.4;
  const plum = mix(rose, C.ink, 0.63);
  const print = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 48 };
  const stock = { ...print, paper: H.paper, thickness: 0.07, edgeWidth: 0.045 };
  const opening = [[-1.9, 0.65], [1.9, 0.65], [1.9, 1.64], [-1.9, 1.64]];
  const stall = boxFold({ ...stock, w: width, d: depth, wallH, roofH, overhang: 0.15,
    seed: 1620, print, holes: { front: [opening] }, paints: {
      front(P) {
        P.fill(rose);
        P.layer(g => D.rect(g, -2.08, 0.48, 4.16, 1.32, 0.1), plum);
        P.layer(g => g.fillRect(-2.18, 0.47, 4.36, 0.19), C.gold);
        P.layer(g => {
          for (const x of [-2.34, 2.34]) D.ell(g, x, 1.5, 0.12, 0.12);
        }, C.wall);
      },
      gable(P) {
        const mid = (P.box.x0 + P.box.x1) / 2;
        P.fill(plum);
        P.layer(g => D.poly(g, [[mid - 1.48, 1.88], [mid, 3.94], [mid + 1.48, 1.88]]), rose);
        P.layer(g => D.ell(g, mid, 2.61, 0.36, 0.36), C.gold);
        P.layer(g => g.fillRect(mid - 1.8, 0.47, 3.6, 0.19), C.stone);
      },
      roof(P) {
        P.fill(plum);
        P.layer(g => g.fillRect(-2.60, P.box.y0 + 0.12, 5.20, P.box.h - 0.24), rose);
        P.layer(g => {
          for (const x of [-1.6, 0, 1.6]) g.fillRect(x - 0.09, P.box.y0 + 0.18, 0.18, P.box.h - 0.36);
        }, C.gold);
      },
    } });
  stall.name = 'Posts calendar stall';
  stall.position.x = 3.55;
  seat.pivot.add(stall);

  const page = makeCard([[-2.43, 0], [1.86, 0], [2.43, 0.57], [2.43, 2.86], [-2.43, 2.86]], {
    ...stock, seed: 1631, folds: ['top'], paint(P) {
      P.fill(C.wall);
      P.layer(g => g.fillRect(-2.43, 1.91, 4.86, 0.95), rose);
      P.layer(g => {
        g.save();
        g.translate(0, 2.09);
        g.scale(0.01, -0.01);
        g.font = 'bold 68px Georgia, serif';
        g.textAlign = 'center';
        g.fillText('DRAFTS', 0, 0);
        g.restore();
      }, C.cloud);
      P.layer(g => {
        for (let day = 0; day < 7; day++) {
          for (const y of [0.49, 1.20]) g.fillRect(-2.19 + day * 0.64, y, 0.54, 0.55);
        }
      }, C.stone);
      for (const [day, y, ink] of [[1, 1.20, rose], [4, 1.20, C.gold], [2, 0.49, rose]]) {
        const x = -2.19 + day * 0.64;
        P.layer(g => D.poly(g, [[x, y], [x + 0.54, y], [x + 0.54, y + 0.41],
          [x + 0.4, y + 0.55], [x, y + 0.55]]), ink);
        P.layer(g => g.fillRect(x + 0.10, y + 0.13, 0.30, 0.11), plum);
      }
      P.layer(g => D.poly(g, [[1.86, 0], [2.43, 0.57], [1.86, 0.57]]), C.gold);
    },
  });
  stall.userData.parts.roofFront.add(page);
  page.position.set(0, -0.08, 0.085);

  const loop = [[-0.40, -0.14], [0.40, -0.14], [0.48, 0.46], [0.32, 0.79],
    [0.12, 0.92], [-0.17, 0.92], [-0.40, 0.71], [-0.48, 0.46]];
  const ring = makeCard(loop, { ...stock, seed: 1632, back: 'mirror',
    holes: [[[-0.23, 0.13], [0.23, 0.13], [0.24, 0.42], [0.12, 0.65], [-0.08, 0.65], [-0.24, 0.48]]],
    paint(P) {
      P.fill(C.gold);
      P.layer(g => g.fillRect(-0.5, -0.14, 1, 0.37), plum);
      P.layer(g => D.rect(g, -0.25, 0.73, 0.44, 0.10, 0.05), C.wall);
    },
  });
  for (const [i, x] of [-1.63, 1.63].entries()) {
    const binding = i ? ring.clone() : ring;
    binding.rotation.y = -0.58;
    binding.position.set(x, 0, 0);
    stall.userData.ridge.add(binding);
  }
  const figure = seat.pivot.children[0];
  figure.userData.follow = stall.userData.follow;
  figure.userData.follow(seat.p);
}
