import { draw2 as D, mix, shape } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addSpliceBooth(H, C, teal, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.065, edgeWidth: 0.055 };
  const dark = mix(teal, C.ink, 0.68), mint = mix(teal, C.wall, 0.64);
  const w = 5.8, d = 3.2, h = 2.15;
  function caseWall(P) {
    P.fill(teal);
    P.layer(g => g.fillRect(0, 0, P.box.w, 0.23), dark);
    P.layer(g => g.fillRect(0, h - 0.16, P.box.w, 0.16), mint);
  }
  const phrases = [
    { x: 0.32, width: 1.36, word: 'One', bars: [0.22, 0.59, 0.40, 0.19] },
    { x: 1.83, width: 1.50, word: 'more', bars: [0.23, 0.46, 0.64, 0.32, 0.18] },
    { x: 3.48, width: 1.98, word: 'fold.', bars: [0.20, 0.38, 0.66, 0.58, 0.33, 0.14] },
  ];
  function cueSheet(P) {
    caseWall(P);
    P.layer(g => D.rect(g, 0.16, 0.32, w - 0.32, 1.56, 0.12), dark);
    for (const { x, width, word, bars } of phrases) {
      P.layer(g => bars.forEach((bar, i) => {
        const step = width / bars.length;
        g.fillRect(x + i * step, 1.42 - bar / 2, step * 0.68, bar);
      }), mint);
      P.layer(g => D.rect(g, x, 0.45, width, 0.57, 0.08), C.wall);
      P.layer(g => {
        g.save();
        g.translate(x + width / 2, 0.58);
        g.scale(0.01, -0.01);
        g.font = 'bold 43px Georgia, serif';
        g.textAlign = 'center';
        g.fillText(word, 0, 0);
        g.restore();
      }, dark);
    }
  }
  const booth = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    ...stock, h, seed: 2180, print: stock, paints: {
      wall: [cueSheet, caseWall, caseWall, caseWall],
      roof(P) {
        P.fill(dark);
        P.layer(g => D.rect(g, -2.62, 0.18, 5.24, 0.93, 0.14), mint);
        P.layer(g => {
          for (const x of [-2.14, -1.60, -1.06]) g.fillRect(x, 0.32, 0.12, 0.63);
        }, dark);
        P.layer(g => [-2.26, -1.72, -1.18].forEach((x, i) => g.fillRect(x, 0.38 + i * 0.16, 0.36, 0.18)), C.wall);
        P.layer(g => D.poly(g, [[1.34, 0.31], [1.34, 0.97], [2.04, 0.64]]), teal);
      },
    },
  });
  booth.name = 'Studio splice booth';
  booth.position.x = 3.9;
  seat.group.rotation.y = 0;
  seat.pivot.add(booth);

  const yoke = makeCard([[-2.38, 0], [2.38, 0], [2.08, 1.75], [1.32, 1.75],
    [0.92, 0.76], [-0.92, 0.76], [-1.32, 1.75], [-2.08, 1.75]], {
    ...stock, seed: 2190, folds: ['bottom'], paint(P) {
      P.fill(teal);
      P.layer(g => D.poly(g, [[-2.17, 1.19], [-1.02, 0.53], [1.02, 0.53],
        [2.17, 1.19], [2.13, 0.95], [1.08, 0.32], [-1.08, 0.32], [-2.13, 0.95]]), C.wall);
      P.layer(g => D.poly(g, [[-0.20, 0.22], [0.05, 0.22], [0.29, 0.63], [0.04, 0.63]]), C.gold);
    },
  });
  yoke.position.set(0, stock.thickness, -0.37);
  booth.userData.top.add(yoke);
  const reel = makeCard(shape.ngon(36, 1.23), {
    ...stock, seed: 2191, back: 'mirror',
    holes: Array.from({ length: 3 }, (_, i) => {
      const a = Math.PI / 2 + i * Math.PI * 2 / 3;
      return shape.ngon(16, 0.32).map(([x, y]) => [x + 0.69 * Math.cos(a), y + 0.69 * Math.sin(a)]);
    }),
    paint(P) {
      P.fill(C.wall);
      P.layer(g => D.ell(g, 0, 0, 1.07, 1.07), mint);
      P.layer(g => D.ell(g, 0, 0, 0.33, 0.33), dark);
      P.layer(g => D.ell(g, 0, 0, 0.18, 0.18), C.gold);
    },
  });
  const takeup = reel.clone();
  reel.position.set(-1.67, 1.50, 0.11);
  takeup.position.set(1.67, 1.50, 0.11);
  takeup.rotation.z = Math.PI / 3;
  yoke.add(reel, takeup);
  const follow = p => {
    booth.userData.follow(p);
    yoke.rotation.x = -Math.PI / 2 + 1.43 * H.THREE.MathUtils.smoothstep(p, 0.55, 0.98);
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
