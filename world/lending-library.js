import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addLendingLibrary(H, C, clay, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 80, thickness: 0.055, edgeWidth: 0.035 };
  const ink = mix(C.ink, clay, 0.18);
  function type(P, words, x, y, size, color) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = `bold ${size}px Georgia, serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(words, 0, 0);
      g.restore();
    }, color);
  }

  const books = ['Fold Atlas', 'Town Birds'];
  const library = boxFold({
    ...stock, print: stock, w: 5.2, d: 3, wallH: 3.06, roofH: 1.18, seed: 5900,
    paints: {
      front(P) {
        P.fill(clay);
        P.layer(g => D.rect(g, -2.40, 0.25, 4.80, 2.55, 0.08), ink);
        type(P, `Ada · ${books.length} on loan`, 0, 2.19, 41, C.path);
        books.forEach((book, i) => {
          const y = 1.27 - i * 0.67;
          P.layer(g => D.rect(g, -1.91, y, 3.82, 0.55, 0.08), i ? C.wall : C.gold);
          P.layer(g => {
            for (const x of [-1.69, 1.55]) g.fillRect(x, y, 0.12, 0.55);
          }, clay);
          type(P, book, 0, y + 0.27, 38, ink);
        });
      },
      gable(P) {
        const x = P.box.x0;
        P.fill(C.wall);
        P.layer(g => g.fillRect(x, 0.19, 3, 0.17), C.timber);
        P.layer(g => D.rect(g, x + 0.45, 0.95, 2.1, 1.81, 0.13), ink);
        for (const [i, color] of [C.gold, clay, C.stone].entries()) {
          const left = x + 0.61 + i * 0.6;
          const height = 1.07 + (i % 2) * 0.38;
          P.layer(g => D.rect(g, left, 1.06, 0.48, height, 0.05), color);
          P.layer(g => g.fillRect(left + 0.06, 1.31, 0.36, 0.10), C.wall);
        }
      },
      roof(P) {
        P.fill(clay);
        P.layer(g => D.rect(g, -2.38, 0.11, 4.76, 1.53, 0.09), ink);
        P.layer(g => D.rect(g, -2.27, 0.22, 4.54, 1.31, 0.06), C.wall);
        P.layer(g => D.poly(g, [[1.77,1.91],[2.10,1.91],[2.10,0.32],[1.93,0.52],[1.77,0.32]]), C.gold);
        type(P, 'Lending Library', -0.23, 0.89, 48, ink);
      },
    },
  });
  library.name = 'Lending Library';
  library.position.set(3.75, 0, 0);
  seat.group.rotation.y = 0;
  seat.pivot.add(library);

  const card = makeCard([[-2.31,0],[2.31,0],[2.31,2.23],[2.10,2.44],[-2.10,2.44],[-2.31,2.23]], {
    ...stock, seed: 5911, folds: ['bottom'], paint(P) {
      P.fill(C.path);
      P.layer(g => g.fillRect(-2.31, 1.73, 4.62, 0.48), ink);
      type(P, 'READER CARD', 0, 1.96, 34, C.wall);
      P.layer(g => D.rect(g, -2.08, 0.25, 1.04, 1.25, 0.06), clay);
      P.layer(g => {
        D.ell(g, -1.56, 1.12, 0.23, 0.25);
        D.ell(g, -1.56, 0.58, 0.37, 0.24);
      }, C.wall);
      type(P, 'Ada Vale', 0.50, 1.14, 54, ink);
      type(P, 'Open my loans', 0.50, 0.52, 31, ink);
    },
  });
  card.name = 'Ada’s reader card';
  card.position.set(0, 0.31, 0.095);
  library.add(card);

  let open = 0, goal = 0;
  function pose(p) {
    library.userData.follow(p);
    card.rotation.x = open * 1.48 * H.THREE.MathUtils.smoothstep(p, 0.72, 1);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      goal = 1 - goal;
      if (reduced) { open = goal; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return goal ? `Ada’s sample account has ${books.length} books on loan: ${books.join(' and ')}.`
        : 'Ada signs out. Her reader card covers the loan shelf.';
    },
    step(dt) {
      if (open === goal) return;
      open = H.THREE.MathUtils.damp(open, goal, 9, dt);
      if (Math.abs(open - goal) < 0.001) open = goal;
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
