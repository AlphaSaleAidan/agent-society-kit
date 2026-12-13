import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addStoryboardCounter(H, C, teal, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.06, pxPerUnit: 64 };
  const slate = mix(teal, C.ink, 0.58), sky = mix(teal, C.wall, 0.65);
  function letter(g, words, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(words, 0, 0);
    g.restore();
  }
  const caseWidth = 7.4, depth = 2.6, height = 2.05;
  function caseWall(P) {
    P.fill(teal);
    P.layer(g => {
      g.fillRect(0, 0, P.box.w, 0.24);
      g.fillRect(0, height - 0.24, P.box.w, 0.24);
    }, slate);
    P.layer(g => {
      for (const u of [0.19, P.box.w - 0.40]) g.fillRect(u, 0.12, 0.21, height - 0.24);
    }, C.gold);
  }
  const counter = prismFold([[0, 0], [caseWidth, 0], [caseWidth, -depth], [0, -depth]], {
    ...stock, h: height, seed: 1387, print: stock,
    holes: { 0: [[[1.18, 0.76], [3.56, 0.76], [3.56, 1.46], [1.18, 1.46]]] },
    paints: {
      wall: [P => {
        caseWall(P);
        P.layer(g => D.rect(g, 0.92, 0.52, 2.90, 1.16, 0.14), C.wall);
        P.layer(g => D.rect(g, 4.10, 0.52, 2.41, 1.16, 0.14), slate);
        P.layer(g => letter(g, 'QUOTES', 5.30, 0.92, 45), C.wall);
      }, caseWall, caseWall, caseWall],
      roof(P) {
        P.fill(slate);
        P.layer(g => g.fillRect(-3.50, 0.19, 7.00, depth - 0.38), C.timber);
        P.layer(g => g.fillRect(-3.36, 0.30, 6.72, depth - 0.60), C.wall);
        P.layer(g => {
          for (let i = 0; i < 17; i++) g.fillRect(-3.20 + 0.40 * i, 0.30, 0.07, i % 4 ? 0.17 : 0.31);
        }, slate);
      },
    },
  });
  counter.name = 'Storyboard and quote counter';
  counter.position.x = 4.45;
  seat.pivot.add(counter);

  const w = 2.38, h = 2.32;
  function shot(P, i) {
    P.fill(C.wall);
    P.layer(g => D.rect(g, -1.11, 0.49, 2.22, 1.69, 0.08), slate);
    P.layer(g => g.fillRect(-1.00, 0.60, 2.00, 1.47), sky);
    if (i === 0) {
      P.layer(g => g.fillRect(-0.68, 0.60, 1.36, 0.93), teal);
      P.layer(g => D.poly(g, [[-0.91, 1.50], [0, 2.00], [0.91, 1.50]]), slate);
      P.layer(g => D.ell(g, 0, 1.19, 0.30, 0.30), C.wall);
      P.layer(g => D.ell(g, 0, 1.19, 0.22, 0.22), slate);
      P.layer(g => D.ell(g, 0.04, 1.14, 0.13, 0.15), C.gold);
    } else if (i === 1) {
      P.layer(g => D.ell(g, -0.06, 1.34, 0.72, 0.71), C.wall);
      P.layer(g => D.ell(g, -0.06, 1.34, 0.62, 0.61), slate);
      P.layer(g => {
        D.ell(g, -0.10, 1.34, 0.40, 0.43);
        D.poly(g, [[0.22, 1.45], [0.57, 1.33], [0.22, 1.24]]);
      }, C.gold);
      P.layer(g => D.ell(g, 0.07, 1.45, 0.075, 0.075), C.ink);
    } else {
      P.layer(g => D.poly(g, [[-1, 0.60], [-1, 0.82], [-0.67, 1.04], [-0.25, 0.76],
        [0.14, 0.94], [0.52, 0.73], [0.78, 0.87], [1, 0.73], [1, 0.60]]), teal);
      P.layer(g => {
        D.poly(g, [[-0.85, 1.49], [-0.32, 1.45], [0.12, 1.63], [0.52, 1.61],
          [0.78, 1.49], [0.39, 1.42], [0.07, 1.23], [-0.36, 1.27]]);
        D.poly(g, [[-0.31, 1.39], [-0.57, 1.98], [-0.13, 1.86], [0.21, 1.50]]);
      }, C.gold);
      P.layer(g => D.poly(g, [[-0.57, 1.98], [-0.14, 1.70], [0.10, 1.44], [-0.27, 1.54]]), C.timber);
    }
    P.layer(g => letter(g, ['LOFT', 'CLOSE', 'FLIGHT'][i], 0, 0.12, 31), slate);
  }
  const panels = Array.from({ length: 3 }, (_, i) => makeCard([
    [-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h],
  ], { ...stock, seed: 1418 + i, folds: [['right'], ['left', 'right', 'bottom'], ['left']][i],
    paint: P => shot(P, i) }));
  const board = panels[1];
  board.position.set(0, 0.08, -0.37);
  counter.userData.top.add(board);
  // Opposite crease directions let the three shots close into a single accordion stack.
  const wings = [-1, 1].map((side, i) => {
    const crease = new H.THREE.Group();
    crease.position.set(side * w / 2, 0, -side * stock.thickness);
    const panel = panels[i * 2];
    panel.position.x = side * w / 2;
    crease.add(panel);
    board.add(crease);
    return crease;
  });
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    counter.userData.follow(p);
    const sm = H.THREE.MathUtils.smoothstep;
    board.rotation.x = -Math.PI / 2 + 1.40 * sm(p, 0.45, 0.88);
    wings.forEach((wing, i) => {
      const open = sm(p, 0.61 + 0.06 * i, 0.94 + 0.06 * i);
      wing.rotation.y = Math.PI + (0.34 - Math.PI) * open;
    });
  };
  figure.userData.follow(seat.p);
}
