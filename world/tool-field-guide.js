import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function type(P, words, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(words, 0, 0);
    g.restore();
  }, color);
}

function bean(g, x, y, scale) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.beginPath();
  g.moveTo(-0.41, -0.19);
  g.bezierCurveTo(-0.81, 0.17, -0.40, 0.88, 0.17, 0.69);
  g.bezierCurveTo(0.84, 0.46, 0.46, -0.62, 0.01, -0.58);
  g.bezierCurveTo(-0.33, -0.56, -0.10, -0.27, -0.41, -0.19);
  g.fill();
  g.restore();
}

export function addToolFieldGuide(H, C, guilds, seat) {
  const blue = guilds.tools.color, ink = mix(blue, C.ink, 0.69);
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 84, thickness: 0.055, edgeWidth: 0.032 };
  const book = new H.THREE.Group();
  book.position.x = 3.46;
  seat.pivot.add(book);
  const board = [[0,0],[2.62,0],[2.78,0.16],[2.78,3.43],[2.60,3.61],[0,3.61]];
  function sheet(parent, outline, name, seed, paint, folds) {
    const card = makeCard(outline, { ...stock, seed, paint, folds });
    card.name = name;
    parent.add(card);
    return card;
  }
  const result = sheet(book, board, 'Counted sample', 9130, P => {
    P.fill(ink);
    P.layer(g => D.rect(g,0.07,0.10,2.59,3.39,0.10), C.plaza);
    type(P,'Check output',1.36,3.12,36,ink);
    P.layer(g => D.rect(g,0.34,1.35,2.04,1.43,0.12), blue);
    type(P,'3',1.36,2.06,122,C.path);
    type(P,'packets',1.36,1.09,38,ink);
    P.layer(g => g.fillRect(0.39,0.80,1.95,0.05), C.timber);
    type(P,'To publish gate',1.36,0.52,28,ink);
  }, ['left']);

  const tab = sheet(result, [[0,0],[0.67,0],[0.67,0.75],[0.53,0.89],[0,0.89]], 'Result tab', 9131, P => {
    P.fill(C.gold);
    P.layer(g => D.poly(g,[[0.19,0.43],[0.27,0.52],[0.36,0.42],[0.53,0.66],[0.60,0.56],[0.37,0.24]]), ink);
  }, []);
  tab.position.set(2.43,2.19,-0.062);

  const stand = sheet(book, [[0,0],[1.68,0.37],[1.62,0.57],[0.20,2.61],[0,2.61]], 'Fold-out bookrest', 9132, P => {
    P.fill(ink);
    P.layer(g => D.poly(g,[[0.19,0.25],[1.34,0.50],[0.19,2.13]]), blue);
    P.layer(g => g.fillRect(0.25,0.38,0.53,0.14), C.gold);
  }, ['left']);
  stand.position.set(1.14,0.021,-0.092);

  const cover = sheet(book, board, 'Field guide cover', 9133, P => {
    P.fill(blue);
    P.layer(g => g.fillRect(0,0,0.34,3.61), ink);
    P.layer(g => {
      for (const y of [0.38,1.74,3.11]) D.rect(g,0.06,y,0.22,0.12,0.04);
      D.ell(g,1.52,2.43,0.76,0.82);
    }, C.gold);
    P.layer(g => D.ell(g,1.52,2.43,0.65,0.71), ink);
    P.layer(g => bean(g,1.55,2.39,0.83), C.wall);
    P.layer(g => D.ell(g,1.47,2.43,0.079,0.17,-0.36), C.gold);
    type(P,'Tool playbook',1.53,1.28,33,C.path);
    P.layer(g => D.rect(g,0.78,0.35,1.49,0.58,0.07), ink);
    type(P,'Tap to open',1.52,0.65,24,C.path);
  }, ['left']);
  cover.position.z = 0.13;
  const sample = sheet(cover, [[-1.28,0],[1.28,0],[1.28,3.36],[-1.12,3.36],[-1.28,3.20]],
    'Three bean packets', 9134, P => {
      P.fill(C.wall);
      type(P,'Real input',0,2.99,39,ink);
      for (const [x,y] of [[-0.52,1.97],[0.52,1.97],[0,0.91]]) {
        P.layer(g => D.rect(g,x-0.40,y-0.48,0.80,1.00,0.07), C.timber);
        P.layer(g => D.rect(g,x-0.36,y-0.39,0.72,0.83,0.04), C.plaza);
        P.layer(g => g.fillRect(x-0.36,y+0.28,0.72,0.16), blue);
        P.layer(g => bean(g,x,y-0.04,0.42), guilds.grader.color);
      }
    }, []);
  sample.rotation.y = Math.PI;
  sample.position.set(1.37,0.12,-0.060);

  let target = 0, travel = 0;
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    const up = smooth(p,0.16,0.98);
    book.rotation.x = -0.22 * up;
    cover.rotation.y = -2.93 * up * smooth(travel,0,1);
    stand.rotation.y = 1.46 * up;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { travel = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target
        ? 'Three bean packets go through the stock tool. It returns three. Next, the Examiner proves a clean run and the Sheriff checks what can be shared.'
        : 'The field guide closes around its sample. Tap to try the stock count again.';
    },
    step(dt) {
      if (target === travel) return;
      travel += Math.sign(target - travel) * Math.min(Math.abs(target - travel), dt / 0.78);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
