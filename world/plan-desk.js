import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

export function addPlanDesk(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.065, edgeWidth: 0.045, pxPerUnit: 56 };
  const binding = mix(blue, C.ink, 0.42);
  const legs = [[-2.16, 0], [-1.62, 0], [-1.4, 0.84], [1.4, 0.84], [1.62, 0],
    [2.16, 0], [2.16, 1.42], [-2.16, 1.42]];
  function lettering(g, word, x, y, em) {
    g.save();
    g.translate(x, y);
    g.scale(em / 100, -em / 100);
    g.font = 'bold 100px Georgia, serif';
    g.fillText(word, 0, 0);
    g.restore();
  }
  const desk = platform({ ...stock, w: 4.32, d: 2.65, h: 1.42, facePts: legs,
    supportPts: legs.map(([x, y]) => [x, y - 1.42]), seed: 1511, print: stock,
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => g.fillRect(-2.16, 1.02, 4.32, 0.28), C.gold);
        P.layer(g => { for (const x of [-1.85, 1.85]) D.ell(g, x, 0.72, 0.11, 0.11); }, C.wall);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-2, 0.12, 4, 2.41), C.gold);
        P.layer(g => g.fillRect(-1.85, 0.28, 3.70, 2.10), C.stone);
      },
      support(P) {
        P.fill(binding);
        P.layer(g => g.fillRect(-2.16, -0.44, 4.32, 0.20), C.gold);
      },
    },
  });
  desk.name = 'MD Writer’s clipboard desk';
  desk.position.x = 3.15;
  seat.pivot.add(desk);

  const board = makeCard([[-2.04, 0], [2.04, 0], [2.04, 2.94], [1.87, 3.11],
    [-1.87, 3.11], [-2.04, 2.94]], { ...stock, seed: 1522, paint(P) {
    P.fill(binding);
    P.layer(g => g.fillRect(-1.82, 0, 3.64, 2.91), C.wall);
    P.layer(g => lettering(g, 'PLAN', -1.44, 1.96, 0.69), binding);
    P.layer(g => {
      for (const [y, width] of [[1.33, 2.41], [0.76, 1.81]]) {
        g.fillRect(-1.43, y, 0.32, 0.32);
        g.fillRect(-0.86, y + 0.06, width, 0.20);
      }
    }, blue);
    P.layer(g => {
      for (let i = 0; i < 8; i++) g.fillRect(-1.73 + i * 0.45, 0.08, 0.24, 0.08);
    }, C.timber);
  } });
  board.position.set(0, 0.05, 0.02);
  desk.userData.deck.add(board);

  // The bail has a cut-through finger hole. Its wider jaw laps over the plan.
  const clip = makeCard([[-1.04, 0], [1.04, 0], [1.04, 0.30], [0.63, 0.44],
    [0.49, 0.99], [0.30, 1.16], [-0.30, 1.16], [-0.49, 0.99], [-0.63, 0.44], [-1.04, 0.30]], {
    ...stock, seed: 1523, folds: [], holes: [[[-0.27, 0.64], [0.27, 0.64], [0.19, 0.94], [-0.19, 0.94]]],
    paint(P) {
      P.fill(C.gold);
      P.layer(g => g.fillRect(-1.04, 0, 2.08, 0.19), C.timber);
      P.layer(g => g.fillRect(-0.83, 0.21, 1.66, 0.12), C.wall);
    },
  });
  clip.position.set(0, 2.62, 0.09);
  board.add(clip);

  // The perforation at the foot of the plan doubles as the slip's hinge.
  const slip = makeCard([[-1.82, 0], [-1.82, -0.80], [-1.58, -0.91], [-1.31, -0.81],
    [-1.05, -0.92], [1.65, -0.92], [1.82, -0.75], [1.82, 0]], {
    ...stock, seed: 1524, folds: ['top'], back: 'mirror', paint(P) {
      P.fill(C.wall);
      P.layer(g => g.fillRect(-1.54, -0.68, 0.71, 0.47), binding);
      P.layer(g => D.poly(g, [[-1.32, -0.60], [-0.98, -0.45], [-1.32, -0.30]]), C.gold);
      P.layer(g => lettering(g, 'TEST', -0.61, -0.66, 0.59), binding);
    },
  });
  board.add(slip);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    desk.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.39, 0.95);
    board.rotation.x = -Math.PI / 2 + 0.97 * open;
    slip.rotation.x = 0.41 * open;
  };
  figure.userData.follow(seat.p);
}
