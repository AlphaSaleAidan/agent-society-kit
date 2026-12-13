import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addAppealsCounter(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.042, pxPerUnit: 64 };
  const binding = mix(blue, C.ink, 0.48), lining = mix(blue, C.wall, 0.48);
  const file = new H.THREE.Group();
  file.name = 'Judge’s concertina appeals counter';
  file.position.x = 3.65;
  seat.group.rotation.y = -0.12;
  seat.pivot.add(file);

  function card(points, seed, paint, folds = ['bottom']) {
    return makeCard(points, { ...stock, seed, paint, folds });
  }
  function type(P, words, x, y, size, ink) {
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
  const half = 2.65, pleat = 0.84;
  const back = card([[-half, 0], [half, 0], [half, 2.72], [2.46, 2.92],
    [1.47, 2.92], [1.20, 3.93], [0.97, 4.08], [-0.97, 4.08],
    [-1.20, 3.93], [-1.47, 2.92], [-2.46, 2.92], [-half, 2.72]], 3151, P => {
    P.fill(blue);
    P.layer(g => D.rect(g, -2.48, 0.18, 4.96, 2.54, 0.14), lining);
    P.layer(g => D.poly(g, [[-1.14, 3.24], [1.14, 3.24], [0.98, 3.91], [-0.98, 3.91]]), C.gold);
    type(P, 'Judge', 0, 3.40, 48, binding);
  });
  file.add(back);

  const front = card([[-half, 0], [half, 0], [half, 1.98], [2.48, 2.17],
    [0.77, 2.17], [0.60, 1.91], [0.33, 1.76], [-0.33, 1.76],
    [-0.60, 1.91], [-0.77, 2.17], [-2.48, 2.17], [-half, 1.98]], 3152, P => {
    P.fill(blue);
    P.layer(g => D.rect(g, -2.48, 0.18, 4.96, 1.32, 0.14), binding);
    P.layer(g => D.rect(g, -1.80, 0.39, 3.60, 0.91, 0.12), C.wall);
    type(P, 'Appeals', 0, 0.60, 73, binding);
    P.layer(g => { for (const x of [-2.14, 2.14]) D.ell(g, x, 0.85, 0.14, 0.14); }, C.gold);
  });
  file.add(front);

  const gussets = [-1, 1].map(side => {
    const width = -side * pleat;
    const outline = [[0, 0], [width, 0], [width, 1.80], [0, 2.01]];
    const paint = P => {
      P.fill(lining);
      P.layer(g => D.poly(g, [[0, 0.23], [width, 0.23], [width, 0.54], [0, 0.68]]), blue);
      P.layer(g => D.poly(g, [[0, 1.72], [width, 1.51], [width, 1.66], [0, 1.87]]), C.gold);
    };
    const rear = card(outline, 3154, paint, ['left', 'right']);
    const fore = card(outline, 3155, paint, ['left', 'right']);
    file.add(rear, fore);
    rear.position.x = fore.position.x = side * half;
    return { side, rear, fore };
  });

  const slips = ['Charge', 'Reply'].map((word, i) => {
    const left = i ? -1.07 : -0.65, right = i ? 0.65 : 1.07;
    const sheet = card([[left, 0], [right, 0], [right, 1.83], [1.07, 2.08],
      [1.07, 2.94], [0.70, 3.31], [-1.07, 3.31], [-1.07, 2.08], [left, 1.83]],
      3158 + i, P => {
        const ink = i ? blue : C.timber;
        P.fill(i ? C.path : C.wall);
        P.layer(g => D.poly(g, [[0.69, 3.31], [0.69, 2.93], [1.07, 2.93]]), C.stone);
        P.layer(g => {
          g.fillRect(-0.85, 1.45, 1.45, 0.11);
          g.fillRect(-0.85, 1.20, 1.01, 0.11);
          if (i) D.poly(g, [[-0.82, 2.39], [-0.33, 2.78], [-0.33, 2.55], [0.56, 2.55],
            [0.76, 2.35], [0.76, 2.05], [0.45, 2.23], [-0.33, 2.23], [-0.33, 2.02]]);
          else D.ell(g, 0, 2.42, 0.40, 0.40);
        }, ink);
        if (!i) P.layer(g => D.poly(g, [[0, 2.69], [0.22, 2.50], [0.17, 2.32],
          [0, 2.18], [-0.17, 2.32], [-0.22, 2.50]]), C.gold);
        type(P, word, -0.08, 2.85, 43, ink);
      });
    sheet.position.x = i ? 1.12 : -1.12;
    file.add(sheet);
    return sheet;
  });

  // The two equal leaves of each gusset meet at the same inward crease throughout the fold.
  function follow(p) {
    const open = H.THREE.MathUtils.smoothstep(p, 0.18, 0.94);
    const angle = 0.10 + 1.13 * open;
    const depth = 2 * pleat * Math.sin(angle);
    front.position.z = depth;
    for (const { side, rear, fore } of gussets) {
      rear.rotation.y = side * angle;
      fore.rotation.y = -side * angle;
      fore.position.z = depth;
    }
    for (const [i, sheet] of slips.entries()) {
      sheet.position.z = depth * (i ? 0.62 : 0.43);
      sheet.rotation.z = (i ? -0.055 : 0.055) * open;
    }
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
