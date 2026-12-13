import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { crossCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addIntakeCounter(H, C, guilds, seat) {
  const brass = guilds.leader.color, ink = guilds.grader.color;
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.065, pxPerUnit: 52 };
  const w = 4.4, d = 2.9, h = 1.55;
  const binding = mix(C.timber, C.ink, 0.46);
  function lettering(P, word, x, y, size, color) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = `bold ${size}px Georgia, serif`;
      g.textAlign = 'center';
      g.fillText(word, 0, 0);
      g.restore();
    }, color);
  }
  function frame(P) {
    P.fill(C.timber);
    P.layer(g => g.fillRect(0, 0.08, P.box.w, 0.22), binding);
    P.layer(g => g.fillRect(0, h - 0.22, P.box.w, 0.16), brass);
  }
  const slot = [[0.76, 0.36], [3.64, 0.36], [3.64, 0.63], [0.76, 0.63]];
  const counter = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    ...stock, h, seed: 1923, print: stock, holes: { 0: [slot] },
    paints: {
      wall: [P => {
        frame(P);
        P.layer(g => D.rect(g, 0.44, 0.26, 3.52, 1.04, 0.12), brass);
        P.layer(g => g.fillRect(0.63, 0.69, 3.14, 0.52), C.wall);
        lettering(P, 'INTAKE', w / 2, 0.75, 47, binding);
      }, frame, frame, frame],
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -2.06, 0.14, 4.12, 2.62, 0.14), C.timber);
        P.layer(g => D.poly(g, [[-1.89, 0.31], [0.28, 0.22], [0.39, 2.41], [-1.77, 2.53]]), C.stone);
        P.layer(g => g.fillRect(-1.95, 0.39, 2.16, 2.19), C.wall);
        P.layer(g => {
          g.fillRect(-1.72, 2.13, 1.03, 0.16);
          for (const [y, width] of [[1.76, 1.58], [1.49, 1.25]]) g.fillRect(-1.72, y, width, 0.10);
          D.rect(g, 0.46, 0.52, 1.47, 1.91, 0.13);
        }, binding);
        P.layer(g => D.rect(g, 0.56, 0.64, 1.27, 1.66, 0.09), ink);
        lettering(P, 'FILED', -0.89, 0.74, 48, ink);
      },
    },
  });
  counter.name = 'Intake stamp counter';
  counter.position.set(1.55, 0, -0.92);
  seat.group.rotation.y = 0;
  seat.group.add(counter);

  // The two halves of the side profile fold against the handle's main card.
  const half = [[0, 0], [0.91, 0], [0.91, 0.30], [0.82, 0.48], [0.41, 0.54],
    [0.29, 0.77], [0.24, 1.09], [0.34, 1.29], [0.58, 1.48], [0.68, 1.75],
    [0.65, 2.02], [0.48, 2.22], [0.25, 2.32]];
  const outline = [...half, ...half.slice(1).reverse().map(([x, y]) => [-x, y])];
  const stamp = crossCard(outline, {
    ...stock, seed: 1930, folds: ['bottom'],
    paint(P) {
      P.fill(C.timber);
      P.layer(g => g.fillRect(-0.95, 0, 1.90, 0.22), ink);
      P.layer(g => {
        g.fillRect(-0.88, 0.25, 1.76, 0.13);
        D.ell(g, 0, 1.88, 0.58, 0.46);
      }, binding);
      P.layer(g => {
        g.fillRect(-0.43, 0.56, 0.86, 0.18);
        D.ell(g, -0.14, 2.02, 0.25, 0.12);
      }, brass);
    },
  });
  stamp.name = 'Clerk’s hand stamp';
  stamp.position.set(1.19, 0.012, 0);
  counter.userData.top.add(stamp);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    counter.rotation.x = seat.pivot.rotation.x;
    counter.userData.follow(p);
    const spread = H.THREE.MathUtils.smoothstep(p, 0.64, 1);
    stamp.rotation.x = -Math.PI / 2 - counter.userData.top.parent.rotation.x;
    stamp.rotation.y = -0.31 * spread;
    stamp.userData.follow(spread);
  };
  figure.userData.follow(seat.p);
}
