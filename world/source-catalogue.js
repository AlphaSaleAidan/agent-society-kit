import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function label(P, word, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = `bold ${size}px Georgia, serif`;
    g.textAlign = 'center';
    g.fillText(word, 0, 0);
    g.restore();
  }, ink);
}

export function addSourceCatalogue(H, C, brass, seat) {
  const w = 4.5, d = 2.9, h = 1.55;
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.055, pxPerUnit: 56 };
  const cloth = mix(C.greenB, C.ink, 0.30);
  const dividers = [
    { word: 'ASK', tab: -1.30, z: 0.91, height: 1.64, stock: C.wall, ink: cloth },
    { word: 'SOURCE', tab: 0, z: 0.03, height: 1.92, stock: C.plaza, ink: C.timber },
    { word: 'ANSWER', tab: 1.30, z: -0.85, height: 2.18, stock: C.stone, ink: C.ink },
  ];
  function binding(P) {
    P.fill(cloth);
    P.layer(g => {
      for (const x of [0, P.box.w - 0.22]) g.fillRect(x, 0, 0.22, h);
    }, C.timber);
    P.layer(g => g.fillRect(0, 0.12, P.box.w, 0.13), brass);
  }
  const cabinet = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    ...stock, h, seed: 2041, print: stock,
    paints: {
      wall: [P => {
        binding(P);
        for (const x of [0.28, 2.32]) {
          P.layer(g => D.rect(g, x, 0.27, 1.9, 1.12, 0.08), C.timber);
          P.layer(g => D.rect(g, x + 0.25, 0.80, 1.4, 0.41, 0.07), brass);
          P.layer(g => g.fillRect(x + 0.38, 0.88, 1.14, 0.24), C.wall);
          P.layer(g => D.ell(g, x + 0.95, 0.53, 0.25, 0.12), brass);
        }
        label(P, 'A–M', 1.23, 0.89, 29, C.ink);
        label(P, 'N–Z', 3.27, 0.89, 29, C.ink);
      }, binding, binding, binding],
      roof(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -2.10, 0.14, 4.20, 2.62, 0.10), cloth);
        P.layer(g => {
          for (const row of dividers) g.fillRect(-1.99, d / 2 - row.z - 0.07, 3.98, 0.14);
        }, C.ink);
      },
    },
  });
  cabinet.name = 'Researcher’s card catalogue';
  cabinet.position.x = 3.05;
  seat.group.rotation.y = 0;
  seat.pivot.add(cabinet);

  const cards = dividers.map((row, i) => {
    const { height: y, tab: x } = row;
    const foot = 0.035 + i * stock.thickness;
    const outline = [[-1.94, -foot], [1.94, -foot], [1.94, y], [x + 0.60, y],
      [x + 0.52, y + 0.45], [x - 0.52, y + 0.45], [x - 0.60, y], [-1.94, y]];
    const card = makeCard(outline, { ...stock, seed: 2060 + i, folds: ['bottom'],
      paint(P) {
        P.fill(row.stock);
        P.layer(g => g.fillRect(-1.94, y - 0.13, 3.88, 0.61), row.ink);
        label(P, row.word, x, y + 0.08, 22, C.cloud);
        P.layer(g => g.fillRect(-1.67, 0.22, 0.95, 1.03), row.ink);
        label(P, ['?', '“', '='][i], -1.20, 0.36, 88, C.wall);
        P.layer(g => {
          for (const [v, length] of [[0.95, 1.91], [0.55, 1.28]]) g.fillRect(-0.43, v, length, 0.14);
        }, C.timber);
      },
    });
    card.name = row.word;
    card.position.set(0, foot, row.z);
    cabinet.userData.top.add(card);
    return card;
  });
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    cabinet.userData.follow(p);
    // Stow the dividers against the lid. Lift the back card first so the leaves open in order.
    cards.forEach((card, i) => {
      const spread = H.THREE.MathUtils.smoothstep(p, 0.72 - i * 0.06, 1 - i * 0.04);
      card.rotation.x = -Math.PI / 2 + (1.44 - i * 0.14) * spread;
    });
  };
  figure.userData.follow(seat.p);
}
