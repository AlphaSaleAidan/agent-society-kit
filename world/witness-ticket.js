import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

export function addWitnessTicket(H, C, red, seat) {
  const binding = mix(red, C.ink, 0.66);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 60 };
  function type(P, words, x, y, size, ink) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.textAlign = 'center';
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.fillText(words, 0, 0);
      g.restore();
    }, ink);
  }
  const stand = platform({
    ...stock, print: stock, w: 5.8, d: 3.45, h: 1.15, seed: 3083,
    facePts: [[-2.9, 0], [-2.38, 0], [-2.20, 0.27], [2.20, 0.27],
      [2.38, 0], [2.9, 0], [2.9, 1.15], [-2.9, 1.15]],
    paints: {
      face(P) {
        P.fill(red);
        P.layer(g => D.rect(g, -2.37, 0.34, 4.74, 0.69, 0.14), C.wall);
        type(P, 'Sloth Monitor', 0, 0.49, 53, binding);
      },
      deck(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -2.76, 0.14, 5.52, 3.14, 0.10), red);
        P.layer(g => D.poly(g, [[-2.57, 0.25], [2.48, 0.18], [2.54, 1.34], [-2.44, 1.44]]), C.stone);
        P.layer(g => D.poly(g, [[-2.62, 0.34], [2.40, 0.34], [2.40, 1.17],
          [2.12, 1.44], [-2.62, 1.44]]), C.wall);
        P.layer(g => D.rect(g, -2.46, 0.50, 1.69, 0.78, 0.06), binding);
        type(P, 'CLAIM', -1.62, 0.71, 45, C.wall);
        type(P, 'All pass', 0.74, 0.62, 68, binding);
      },
      support(P) {
        P.fill(binding);
        P.layer(g => g.fillRect(-2.62, -0.32, 5.24, 0.17), C.gold);
      },
    },
  });
  stand.name = 'Sloth Monitor proof desk';
  stand.position.x = 3.75;
  seat.group.rotation.y = 0;
  seat.pivot.add(stand);

  const cols = [-1.42, 0, 1.42];
  const slip = makeCard([[-2.43, 0], [2.43, 0], [2.43, 2.39], [2.15, 2.66],
    [1.50, 2.66], [1.34, 2.49], [-2.43, 2.49]], {
    ...stock, seed: 3090, paint(P) {
      P.fill(C.wall);
      for (const [i, x] of cols.entries()) {
        P.layer(g => D.ell(g, x, 1.09, 0.55, 0.55), i === 2 ? red : C.greenB);
        if (i === 2) {
          type(P, '×', x, 0.84, 91, C.wall);
        } else {
          P.layer(g => D.poly(g, [[x - 0.34, 1.09], [x - 0.12, 0.84], [x + 0.35, 1.31],
            [x + 0.22, 1.45], [x - 0.12, 1.10], [x - 0.23, 1.22]]), C.wall);
        }
      }
    },
  });
  slip.position.set(0, stock.thickness, -1.98);
  stand.userData.deck.add(slip);

  // The scallops, tear-off stub and three punched windows are all cut in one sheet.
  const outline = [[-2.66, 0], [2.66, 0], [2.66, 0.66], [2.44, 0.80], [2.36, 1.01],
    [2.44, 1.22], [2.66, 1.36], [2.66, 2.80], [2.48, 2.98], [-2.48, 2.98],
    [-2.66, 2.80], [-2.66, 1.36], [-2.44, 1.22], [-2.36, 1.01], [-2.44, 0.80], [-2.66, 0.66]];
  const windows = cols.map(x => Array.from({ length: 32 }, (_, i) => {
    const a = i * Math.PI / 16;
    return [x + 0.55 * Math.cos(a), 1.18 + 0.55 * Math.sin(a)];
  }));
  const ticket = makeCard(outline, {
    ...stock, seed: 3097, holes: windows,
    paint(P) {
      P.fill(C.gold);
      P.layer(g => D.rect(g, -2.53, 1.94, 5.06, 0.85, 0.15), binding);
      P.layer(g => D.rect(g, 0.90, 2.06, 1.50, 0.62, 0.09), C.wall);
      type(P, 'RUN 07', -0.83, 2.13, 66, C.wall);
      type(P, '2/3', 1.65, 2.16, 56, binding);
      P.layer(g => {
        for (const x of cols) D.ell(g, x, 1.18, 0.65, 0.65);
        for (let i = 0; i < 11; i++) g.fillRect(-2.29 + i * 0.43, 0.30, 0.23, 0.10);
      }, binding);
    },
  });
  ticket.name = 'Three punched test windows';
  ticket.position.set(0, stock.thickness, -1.78);
  stand.userData.deck.add(ticket);
  const follow = p => {
    stand.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep;
    // The punched cover lies on the result slip and lifts first.
    ticket.rotation.x = -Math.PI / 2 + 1.22 * open(p, 0.24, 0.84);
    slip.rotation.x = -Math.PI / 2 + 1.22 * open(p, 0.42, 1);
    ticket.position.y = stock.thickness * (2.4 - open(p, 0.24, 0.84));
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
