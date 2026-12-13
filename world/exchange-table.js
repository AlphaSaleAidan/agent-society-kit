import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, y, height, width, ink) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + height + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0, width * 100);
    g.restore();
  }, ink);
}

export function addExchangeTable(H, C, plum, seat, axle) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.036, edgeWidth: 0.027, pxPerUnit: 96 };
  const damson = mix(plum, C.ink, 0.57);
  const table = platform({ ...stock, print: stock, w: 3.82, d: 1.85, h: 1.08, seed: 16600,
    facePts: [[-1.91,0],[-1.62,0],[-1.48,0.55],[1.48,0.55],[1.62,0],[1.91,0],[1.91,1.08],[-1.91,1.08]],
    paints: {
      face(P) {
        P.fill(damson);
        P.layer(g => D.rect(g, -1.72, 0.62, 3.44, 0.40, 0.12), C.wall);
        lettering(P, 'Exchange Café', 0.82, 32, 2.99, damson);
      },
      deck(P) {
        P.fill(plum);
        P.layer(g => g.fillRect(-0.56, 0, 1.12, 1.85), C.gold);
        for (const x of [-1.14, 1.14]) {
          P.layer(g => D.ell(g, x, 0.85, 0.51, 0.51), damson);
          P.layer(g => D.ell(g, x, 0.85, 0.45, 0.45), C.path);
          P.layer(g => D.ell(g, x, 0.85, 0.31, 0.31), C.wall);
          P.layer(g => D.poly(g, [[x-0.22,0.61],[x+0.24,0.67],[x+0.10,1.11]]), plum);
        }
      },
      support(P) {
        P.fill(damson);
        P.layer(g => g.fillRect(-1.64, -0.31, 3.28, 0.20), plum);
      },
    },
  });
  table.name = 'Exchange Café reservation table';
  table.position.set(-3.1, 0, 0.2);
  seat.pivot.add(table);

  const chair = makeCard([[-0.52,0],[0.52,0],[0.49,0.30],[0.62,0.89],[0.55,1.26],
    [0.29,1.46],[-0.29,1.46],[-0.55,1.26],[-0.62,0.89],[-0.49,0.30]], {
    ...stock, seed: 16607, holes: [[[-0.27,1.09],[0.27,1.09],[0.20,1.22],[-0.20,1.22]]],
    paint(P) {
      P.fill(damson);
      P.layer(g => D.rect(g, -0.49, 0.38, 0.98, 0.59, 0.18), C.gold);
      P.layer(g => D.rect(g, -0.42, 0.46, 0.84, 0.43, 0.12), C.wall);
      lettering(P, 'FRI', 0.67, 34, 0.75, damson);
      P.layer(g => g.fillRect(-0.46, 0.12, 0.92, 0.11), plum);
    },
    back(P) {
      P.fill(plum);
      P.layer(g => D.poly(g, [[-0.49,0.86],[0,0.22],[0.49,0.86],[0,0.57]]), C.gold);
    },
  });
  const chairs = [chair, chair.clone()];
  chairs.forEach((back, i) => {
    back.name = 'Friday chair ' + (i + 1);
    back.position.set(i ? 1.14 : -1.14, 0.047, -1.69);
    table.userData.deck.add(back);
  });

  const clock = makeCard([[-0.46,0],[0.46,0],[0.39,0.27],[0.57,0.51],[0.57,1.01],
    [0.35,1.26],[0,1.38],[-0.35,1.26],[-0.57,1.01],[-0.57,0.51],[-0.39,0.27]], {
    ...stock, seed: 16608, paint(P) {
      P.fill(damson);
      P.layer(g => D.ell(g, 0, 0.85, 0.43, 0.43), C.gold);
      P.layer(g => D.ell(g, 0, 0.85, 0.35, 0.35), C.path);
      P.layer(g => {
        g.fillRect(-0.033, 0.84, 0.066, 0.30);
        g.fillRect(-0.055, 0.65, 0.11, 0.20);
        D.ell(g, 0, 0.85, 0.076, 0.076);
      }, damson);
      lettering(P, '6 PM', 0.23, 28, 0.78, C.path);
    },
    back(P) {
      P.fill(C.gold);
      P.layer(g => D.ell(g, 0, 0.82, 0.32, 0.32), plum);
      P.layer(g => D.poly(g, [[0,1.03],[0.14,0.82],[0,0.61],[-0.14,0.82]]), C.path);
    },
  });
  clock.name = 'Six o’clock reservation clock';
  clock.position.set(0, 0.05, -1.52);
  table.userData.deck.add(clock);

  // A full revolution is one practice call. The fourth face carries the caller's answer.
  function pose(p) {
    table.userData.follow(p);
    const angle = axle.rotation.x;
    const open = H.THREE.MathUtils.smoothstep(p, 0.64, 1);
    const bookedDay = 1 - Math.max(0, Math.cos(angle));
    const bookedHour = Math.max(0, -Math.sin(angle));
    for (const back of chairs) back.rotation.x = Math.PI / 2 - open * bookedDay * 1.70;
    clock.rotation.x = Math.PI / 2 - open * bookedHour * 1.69;
  }
  pose(seat.p);
  return pose;
}
