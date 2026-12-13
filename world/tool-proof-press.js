import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addToolProofPress(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.04, pxPerUnit: 64 };
  const navy = mix(blue, C.ink, 0.58);
  const inputMarks = [-0.52, 0, 0.52];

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
  function binding(P) {
    P.fill(blue);
    P.layer(g => g.fillRect(0, 0.08, P.box.w, 0.22), navy);
    P.layer(g => g.fillRect(0, 1.28, P.box.w, 0.12), C.gold);
  }
  const bench = prismFold([[0, 0], [5.8, 0], [5.8, -2.5], [0, -2.5]], {
    ...stock, h: 1.44, print: stock, seed: 3240, paints: {
      wall: [P => {
        binding(P);
        P.layer(g => D.rect(g, 0.43, 0.34, 4.94, 0.84, 0.12), C.wall);
        label(P, 'Tool smoke test', 2.9, 0.55, 51, navy);
      }, binding, binding, binding],
      roof(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -2.72, 0.25, 5.44, 1.9, 0.12), C.stone);
        P.layer(g => {
          for (const x of [-1.83, 1.83]) D.rect(g, x - 0.89, 0.36, 1.78, 0.36, 0.08);
        }, navy);
      },
    },
  });
  bench.position.x = 3.7;
  bench.name = 'Tool proof press';
  seat.group.rotation.y = -0.09;
  seat.pivot.add(bench);

  const top = bench.userData.top;
  const upright = makeCard([[-0.99, 0], [1.03, 0], [1.03, 0.37], [0.03, 0.37],
    [-0.32, 0.69], [-0.32, 1.68], [0.01, 1.98], [0.94, 1.98], [1.08, 2.23],
    [0.94, 2.64], [-0.37, 2.64], [-0.95, 2.16]], { ...stock, seed: 3271, paint(P) {
      P.fill(blue);
      P.layer(g => D.poly(g, [[-0.84, 0.36], [-0.55, 0.55], [-0.55, 1.91],
        [-0.25, 2.23], [-0.39, 2.42], [-0.84, 2.04]]), navy);
      P.layer(g => D.rect(g, 0.16, 2.14, 0.69, 0.29, 0.10), C.gold);
    } });
  top.add(upright);
  upright.position.z = -0.34;

  const lever = makeCard([[-0.23, -0.16], [0.17, -0.22], [1.11, 0.76], [1.36, 0.80],
    [1.51, 1.04], [1.40, 1.30], [1.12, 1.38], [0.88, 1.22], [0.86, 1.01],
    [-0.17, 0.24]], { ...stock, seed: 3272, folds: [], paint(P) {
      P.fill(C.timber);
      P.layer(g => D.ell(g, 1.20, 1.08, 0.30, 0.29), C.gold);
      P.layer(g => D.ell(g, 0, 0, 0.16, 0.16), C.stone);
    } });
  upright.add(lever);
  lever.position.set(0.49, 2.29, 0.13);

  const platen = makeCard([[-0.25, 0], [0.25, 0], [0.25, -0.71], [0.69, -0.80],
    [0.69, -1.14], [-0.69, -1.14], [-0.69, -0.80], [-0.25, -0.71]], {
    ...stock, seed: 3273, folds: ['top'], paint(P) {
      P.fill(C.stone);
      P.layer(g => g.fillRect(-0.20, -0.68, 0.40, 0.18), C.gold);
      P.layer(g => g.fillRect(-0.69, -1.14, 1.38, 0.21), navy);
    },
  });
  upright.add(platen);
  platen.position.set(0.51, 2.06, 0.066);

  const slips = ['Input', 'Output'].map((word, i) => {
    const ink = i ? blue : C.timber;
    const slip = makeCard([[-0.86, 0], [0.86, 0], [0.86, 1.51], [0.57, 1.80],
      [-0.86, 1.80]], { ...stock, seed: 3274 + i, paint(P) {
        P.fill(C.wall);
        P.layer(g => D.poly(g, [[0.57, 1.80], [0.57, 1.51], [0.86, 1.51]]), C.stone);
        P.layer(g => D.rect(g, -0.78, 1.01, 1.56, 0.47, 0.07), ink);
        label(P, word, 0, 1.12, 34, C.path);
        if (i) label(P, String(inputMarks.length), 0, 0.15, 90, navy);
        else P.layer(g => inputMarks.forEach(x => D.ell(g, x, 0.56, 0.19, 0.19)), navy);
      } });
    slip.position.set(i ? 1.83 : -1.83, 0.05, 0.71);
    top.add(slip);
    return slip;
  });
  function follow(p) {
    bench.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.45, 0.98);
    upright.rotation.x = (1 - open) * Math.PI / 2;
    lever.rotation.z = -0.65 * (1 - open);
    for (const slip of slips) slip.rotation.x = -Math.PI / 2 + open * 1.24;
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
