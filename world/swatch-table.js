import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

export function addSwatchTable(H, C, guilds, seat) {
  const plum = guilds.crafts.color;
  const binding = mix(plum, C.ink, 0.56);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, pxPerUnit: 60 };
  const trestle = [[-2.8, 0], [-2.32, 0], [-2.12, 0.42], [2.12, 0.42],
    [2.32, 0], [2.8, 0], [2.8, 1.5], [-2.8, 1.5]];
  const table = platform({
    ...stock, print: stock, seed: 2801, w: 5.6, d: 3.8, h: 1.5, facePts: trestle,
    supportPts: trestle.map(([x, y]) => [x, y - 1.5]),
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => g.fillRect(-2.8, 1.28, 5.6, 0.22), C.gold);
        P.layer(g => D.rect(g, -1.98, 0.49, 3.96, 0.74, 0.13), C.wall);
        P.layer(g => {
          g.save();
          g.translate(0, 0.61);
          g.scale(0.01, -0.01);
          g.textAlign = 'center';
          g.font = 'bold 63px Georgia, serif';
          g.fillText('Design Guild', 0, 0);
          g.restore();
        }, binding);
      },
      support(P) {
        P.fill(plum);
        P.layer(g => g.fillRect(-2.8, -0.35, 5.6, 0.22), binding);
      },
      deck(P) {
        P.fill(plum);
        P.layer(g => D.rect(g, -2.66, 0.14, 5.32, 3.52, 0.10), binding);
        // One layout proof in two trims. The narrow sheet stacks the same blocks.
        for (const [x, width, stacked] of [[-2.38, 2.68, false], [0.63, 1.33, true]]) {
          P.layer(g => g.fillRect(x, 0.43, width, 1.96), C.wall);
          P.layer(g => {
            g.fillRect(x + 0.12, 2.05, width - 0.24, 0.18);
            const left = stacked ? x + 0.13 : x + 1.43;
            const top = stacked ? 0.87 : 1.65;
            g.fillRect(left, top, stacked ? 0.92 : 1.02, 0.13);
            g.fillRect(left, top - 0.23, 0.65, 0.10);
          }, binding);
          P.layer(g => g.fillRect(x + 0.13, stacked ? 1.13 : 0.68,
            stacked ? 1.07 : 1.12, stacked ? 0.73 : 1.18), guilds.studio.color);
        }
      },
    },
  });
  table.name = 'Design Guild swatch table';
  table.position.x = 3.5;
  seat.group.rotation.y = 0;
  seat.pivot.add(table);

  const clasp = makeCard([[-0.65, 0], [0.65, 0], [0.48, 0.62], [0.26, 0.81],
    [-0.26, 0.81], [-0.48, 0.62]], {
    ...stock, seed: 2810, paint(P) {
      P.fill(binding);
      P.layer(g => g.fillRect(-0.64, 0.08, 1.28, 0.18), C.gold);
      P.layer(g => D.ell(g, 0, 0.51, 0.17, 0.17), C.gold);
      P.layer(g => D.ell(g, -0.03, 0.55, 0.065, 0.065), C.wall);
    },
  });
  clasp.position.set(0, stock.thickness, -3.2);
  table.userData.deck.add(clasp);
  const die = [[-0.32, -0.19], [0.32, -0.19], [0.51, 0.04], [0.51, 2.66],
    [0.37, 2.82], [-0.37, 2.82], [-0.51, 2.66], [-0.51, 0.04]];
  const inks = [guilds.website.color, C.gold, guilds.studio.color, guilds.tools.color, plum];
  const blades = inks.map((ink, i) => {
    const card = makeCard(die, {
      ...stock, seed: 2820 + i, folds: [], back: 'mirror', paint(P) {
        P.fill(C.wall);
        for (const [j, tint] of [0.62, 0.31, 0].entries()) {
          P.layer(g => g.fillRect(-0.43, 0.51 + j * 0.74, 0.86, 0.68), mix(ink, C.wall, tint));
        }
      },
    });
    card.position.set(0, 0.51, -(i + 1) * 0.066);
    clasp.add(card);
    return card;
  });
  const follow = p => {
    table.userData.follow(p);
    const raised = H.THREE.MathUtils.smoothstep(p, 0.16, 0.80);
    clasp.rotation.x = (1 - raised) * Math.PI / 2;
    blades.forEach((card, i) => {
      card.rotation.z = (2 - i) * 0.42 * H.THREE.MathUtils.smoothstep(p, 0.48, 1);
    });
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
