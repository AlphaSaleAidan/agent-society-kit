import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addReceiptAbacus(H, C, guilds, seat) {
  const plum = guilds.crafts.color;
  const binding = mix(plum, C.ink, 0.54);
  const slips = [
    { id: 'A17', count: 3, ink: guilds.studio.color, y: 2.26 },
    { id: 'B04', count: 2, ink: guilds.website.color, y: 1.04 },
  ];
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.065, edgeWidth: 0.045, pxPerUnit: 52 };
  function label(P, words, x, y, size, ink) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(words, 0, 0);
      g.restore();
    }, ink);
  }
  function edge(P) {
    P.fill(plum);
    P.layer(g => g.fillRect(0, 0.05, P.box.w, 0.18), binding);
    P.layer(g => g.fillRect(0, 1.17, P.box.w, 0.12), C.gold);
  }
  const counter = prismFold([[0, 0], [5.8, 0], [5.8, -2.9], [0, -2.9]], {
    ...stock, h: 1.33, print: stock, seed: 2903,
    paints: {
      wall: [P => {
        edge(P);
        P.layer(g => D.rect(g, 0.70, 0.29, 4.4, 0.79, 0.18), C.wall);
        label(P, 'Data Guild', 2.9, 0.47, 62, binding);
      }, edge, edge, edge],
      roof(P) {
        P.fill(binding);
        slips.forEach(({ id, count, ink }, i) => {
          const x = -2.37 + i * 2.54;
          P.layer(g => D.poly(g, [[x, 0.15], [x + 2.10, 0.15], [x + 2.10, 1.86],
            [x + 1.8, 2.16], [x, 2.16]]), C.wall);
          P.layer(g => {
            g.fillRect(x + 0.18, 1.52, 1.75, 0.13);
            for (let n = 0; n < count; n++) g.fillRect(x + 0.32 + n * 0.50, 0.34, 0.18, 0.58);
          }, ink);
          label(P, id, x + 1.04, 0.99, 52, binding);
        });
      },
    },
  });
  counter.name = 'Data Guild receipt abacus';
  counter.position.x = 3.75;
  seat.group.rotation.y = 0;
  seat.pivot.add(counter);

  // Paired openings leave a narrow rail in the same sheet as the frame.
  const slots = slips.flatMap(({ y }) => [-0.49, 0.08].map(dy => [
    [-1.27, y + dy], [2.13, y + dy], [2.13, y + dy + 0.41], [-1.27, y + dy + 0.41],
  ]));
  const frame = makeCard([[-2.52, 0], [-2.09, 0], [-1.96, 0.25], [1.96, 0.25],
    [2.09, 0], [2.52, 0], [2.52, 2.92], [2.28, 3.20], [1.24, 3.20],
    [1.04, 3.62], [-1.04, 3.62], [-1.24, 3.20], [-2.28, 3.20], [-2.52, 2.92]], {
    ...stock, back: 'kraft', holes: slots, seed: 2941,
    paint(P) {
      P.fill(plum);
      P.layer(g => {
        for (const { y } of slips) g.fillRect(-1.4, y - 0.11, 3.67, 0.22);
        D.rect(g, -1.34, 2.90, 2.68, 0.61, 0.18);
      }, C.gold);
      label(P, 'Total ' + slips.reduce((sum, slip) => sum + slip.count, 0), 0, 3.01, 52, binding);
      for (const { id, y, ink } of slips) {
        P.layer(g => D.rect(g, -2.46, y - 0.33, 1.15, 0.66, 0.10), C.wall);
        P.layer(g => g.fillRect(-2.43, y - 0.28, 0.12, 0.56), ink);
        label(P, id, -1.81, y - 0.14, 37, binding);
      }
    },
  });
  counter.userData.top.add(frame);
  frame.position.set(0, stock.thickness, -0.97);
  const beadDie = [[-0.33, -0.18], [-0.19, -0.40], [0.18, -0.40], [0.33, -0.18],
    [0.33, 0.18], [0.18, 0.40], [-0.19, 0.40], [-0.33, 0.18]];
  for (const { count, y, ink } of slips) {
    const bead = makeCard(beadDie, { ...stock, folds: [], back: 'mirror', seed: 2951,
      paint(P) {
        P.fill(ink);
        P.layer(g => D.poly(g, [[-0.29, 0.13], [-0.15, 0.34], [0.15, 0.34], [0.26, 0.14]]), mix(ink, C.wall, 0.55));
        P.layer(g => g.fillRect(-0.27, -0.20, 0.54, 0.11), mix(ink, C.ink, 0.4));
      },
    });
    for (let n = 0; n < count; n++) {
      const counterBead = n === 0 ? bead : bead.clone();
      counterBead.position.set(-0.79 + n * 0.76, y, stock.thickness);
      frame.add(counterBead);
    }
  }
  const follow = p => {
    counter.userData.follow(p);
    // The beaded face folds over the receipts. Leave room for its extra ply at the crease.
    const opened = H.THREE.MathUtils.clamp(p, 0, 1);
    frame.rotation.x = Math.PI / 2 - (Math.PI / 2 + 0.15) * opened;
    frame.position.y = stock.thickness * (1.8 - opened);
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
