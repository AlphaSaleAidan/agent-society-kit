import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function letter(P, text, x, y, size, width, ink, font = 'Georgia, serif') {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px ' + font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0, width * 100);
    g.restore();
  }, ink);
}

function inkJar(g, x, y) {
  D.poly(g, [[x-0.14,y],[x+0.14,y],[x+0.18,y+0.05],[x+0.18,y+0.24],
    [x+0.10,y+0.31],[x+0.10,y+0.41],[x-0.10,y+0.41],[x-0.10,y+0.31],
    [x-0.18,y+0.24],[x-0.18,y+0.05]]);
}

export function addCommaBook(H, C, blue, seat, pocket) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.036, edgeWidth: 0.03,
    pxPerUnit: 128, folds: ['left'] };
  const binding = mix(blue, C.ink, 0.65);
  const leaf = [[0,0],[2.30,0],[2.50,0.20],[2.50,1.87],[2.32,2.05],[0,2.05]];
  const book = new H.THREE.Group();
  book.name = 'Tool Lab comma book';
  book.position.set(pocket.position.x, 0.045, 2.10);
  seat.group.add(book);

  const slip = makeCard(leaf, { ...stock, seed: 16330, paint(P) {
    P.fill(C.wall);
    P.layer(g => D.rect(g, 0.11, 0.12, 2.25, 1.79, 0.12), binding);
    letter(P, 'Export slip', 1.23, 1.59, 34, 1.91, C.path);
    P.layer(g => D.rect(g, 0.17, 0.67, 2.13, 0.62, 0.06), C.path);
    letter(P, '"Ochre, pale",3', 1.24, 0.98, 29, 2.03, C.ink, 'monospace');
    letter(P, 'One row · two fields', 1.23, 0.42, 23, 2.05, C.path);
  } });
  book.add(slip);

  const cover = makeCard(leaf, { ...stock, seed: 16332, paint(P) {
    P.fill(binding);
    P.layer(g => D.rect(g, 0.14, 0.12, 2.18, 1.80, 0.12), blue);
    P.layer(g => D.ell(g, 1.20, 1.41, 0.53, 0.39), C.gold);
    P.layer(g => inkJar(g, 1.20, 1.20), binding);
    letter(P, 'Comma book', 1.22, 0.80, 36, 2.04, C.path);
    P.layer(g => D.poly(g, [[0.56,0.24],[2.06,0.24],[2.23,0.44],[2.06,0.62],[0.56,0.62]]), C.gold);
    letter(P, 'Open sample', 1.34, 0.43, 23, 1.40, C.ink);
  } });
  cover.name = 'Ink merchant sample cover';
  cover.position.z = stock.thickness * 2 + 0.008;
  book.add(cover);

  const label = makeCard([[0,0.20],[0.13,0.12],[2.27,0.12],[2.27,1.93],[0.14,1.93],[0,1.79]], {
    ...stock, seed: 16334, folds: [], paint(P) {
    P.fill(C.path);
    P.layer(g => D.rect(g, 0.07, 1.37, 2.12, 0.47, 0.08), blue);
    letter(P, 'Ink merchant', 1.13, 1.61, 32, 2.01, C.path);
    P.layer(g => {
      for (const x of [0.56,1.13,1.70]) inkJar(g, x, 0.81);
    }, C.timber);
    P.layer(g => {
      for (const x of [0.56,1.13,1.70]) D.rect(g, x-0.13, 0.88, 0.26, 0.15, 0.035);
    }, C.gold);
    letter(P, 'Ochre, pale', 1.13, 0.59, 31, 2.04, C.ink);
    letter(P, '3 jars', 1.13, 0.30, 24, 1.38, binding);
  } });
  label.rotation.y = Math.PI;
  label.position.set(2.37, 0, -stock.thickness);
  cover.add(label);

  let turn = 0, target = 0;
  function pose() {
    const up = H.THREE.MathUtils.smoothstep(seat.p, 0.40, 0.95);
    book.rotation.x = -Math.PI / 2 + 0.23 * up;
    cover.rotation.y = -3.08 * up * H.THREE.MathUtils.smoothstep(turn, 0, 1);
  }
  const figure = seat.pivot.children[0], foldPocket = figure.userData.follow;
  figure.userData.follow = p => { foldPocket(p); pose(); };
  pose();
  return {
    book, pocket,
    flip(reduced) {
      target = 1 - target;
      if (reduced) { turn = target; pose(); H.renderer.shadowMap.needsUpdate = true; }
      return target
        ? 'The Tool Lab prints "Ochre, pale",3. The quotes keep the ink name together. The comma after the closing quote leads to the jar count.'
        : 'The Tool Lab folds the ink merchant’s sample back into its comma book.';
    },
    step(dt) {
      if (turn === target) return;
      turn += Math.sign(target - turn) * Math.min(Math.abs(target - turn), dt / 0.56);
      pose();
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() { turn = target = 0; pose(); },
  };
}
