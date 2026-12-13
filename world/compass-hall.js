import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function compassHall(H, C, guilds, x, z, seed) {
  const gold = guilds.leader.color, enamel = mix(guilds.sheriff.color, C.ink, 0.25);
  const red = guilds.grader.color, print = H.cardOpts(x, z);
  const stock = { ...print, paper: H.paper, pxPerUnit: 48, thickness: 0.08 };
  const plan = [[0, 0], [5, 0], [6.8, -1.65], [6.8, -4.35],
    [5, -6], [0, -6], [-1.8, -4.35], [-1.8, -1.65]];

  function caseWall(P) {
    const w = P.box.w;
    P.fill(gold);
    P.layer(g => {
      g.fillRect(0, 0.22, w, 0.32);
      g.fillRect(0, 2.88, w, 0.31);
    }, C.timber);
    P.layer(g => g.fillRect(0, 2.61, w, 0.22), C.wall);
    const n = w > 4 ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * w / n;
      P.layer(g => D.rect(g, u - 0.58, 0.92, 1.16, 1.24, 0.28), enamel);
      P.layer(g => D.rect(g, u - 0.38, 1.12, 0.76, 0.83, 0.17), C.window);
    }
  }

  const brass = mix(gold, C.wall, 0.56);
  const node = prismFold(plan, {
    ...stock, h: 3.25, seed, print: stock,
    holes: { 0: [[[0.98, 1.15], [4.02, 1.15], [4.02, 2.21], [3.72, 2.48], [1.28, 2.48], [0.98, 2.21]]] },
    paints: {
      wall: plan.map((_, i) => i ? caseWall : P => {
        P.fill(gold);
        P.layer(g => D.rect(g, 0.69, 0.89, 3.62, 1.84, 0.30), enamel);
        P.layer(g => g.fillRect(0.56, 0.86, 3.88, 0.25), brass);
        P.layer(g => {
          for (const u of [0.34, 4.66]) D.ell(g, u, 1.89, 0.17, 0.17);
          g.fillRect(0, 0.23, 5, 0.32);
        }, C.timber);
      }),
      roof(P) {
        P.fill(gold);
        P.layer(g => D.ell(g, 0, 3, 3.86, 2.85), C.timber);
        P.layer(g => D.ell(g, 0, 3, 3.57, 2.62), C.wall);
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4, r = i % 2 ? 1.47 : 2.03;
          const point = (u, v) => [1.28 * (u * Math.cos(a) - v * Math.sin(a)), 3 + u * Math.sin(a) + v * Math.cos(a)];
          P.layer(g => D.poly(g, [point(0, 0), point(0.52, 0.26), point(r, 0)]), gold);
          P.layer(g => D.poly(g, [point(0, 0), point(r, 0), point(0.52, -0.26)]), enamel);
          P.layer(g => D.poly(g, [point(2.15, 0), point(2.34, 0.105), point(2.5, 0), point(2.34, -0.105)]), C.timber);
        }
      },
    },
  });

  // The thumb ring and cover are cut from one sheet, with the straight back edge as its crease.
  const outline = [[-2.5, 0], [2.5, 0], [4.30, 1.65], [4.30, 4.35], [2.5, 6],
    [0.74, 6], [0.94, 6.39], [0.82, 6.94], [0.43, 7.26], [-0.43, 7.26], [-0.82, 6.94],
    [-0.94, 6.39], [-0.74, 6], [-2.5, 6], [-4.30, 4.35], [-4.30, 1.65]];
  const mapFrame = [[-3.74, 1.93], [-2.25, 0.55], [2.25, 0.55], [3.74, 1.93],
    [3.74, 4.07], [2.25, 5.45], [-2.25, 5.45], [-3.74, 4.07]];
  const stops = [
    ['studio', -2.93, 4.00], ['tools', -1.48, 4.18], ['social', 0, 4.82],
    ['crafts', 1.64, 4.18], ['ops', 2.94, 2.72], ['sheriff', 1.42, 1.57],
    ['grader', -1.20, 1.57], ['website', -2.94, 2.72],
  ];
  const cover = makeCard(outline, {
    ...stock, seed: seed + 112, back: 'kraft', folds: ['bottom'],
    holes: [[[-0.40, 6.35], [0.40, 6.35], [0.51, 6.62], [0.29, 6.87], [-0.29, 6.87], [-0.51, 6.62]]],
    paint(P) {
      P.fill(gold);
      P.layer(g => D.poly(g, mapFrame), enamel);
      P.layer(g => D.poly(g, mapFrame.map(([u, v]) => [u * 0.93, 3 + (v - 3) * 0.91])), C.wall);
      for (const [guild, u, v] of stops) {
        const length = Math.hypot(u, v - 3);
        const dx = (3 - v) * 0.07 / length, dy = u * 0.07 / length;
        P.layer(g => D.poly(g, [[dx, 3 + dy], [u + dx, v + dy], [u - dx, v - dy], [-dx, 3 - dy]]), C.stone);
        P.layer(g => D.poly(g, [[u - 0.30, v - 0.23], [u + 0.30, v - 0.23], [u + 0.30, v + 0.09],
          [u, v + 0.38], [u - 0.30, v + 0.09]]), guilds[guild].color);
      }
      P.layer(g => D.ell(g, 0, 3, 0.59, 0.59), enamel);
      P.layer(g => D.ell(g, 0, 3, 0.39, 0.39), gold);
    },
  });
  cover.position.set(0, 0.22, -3);
  node.userData.top.add(cover);
  const hingeStrap = makeCard([[-0.52, 0], [0.52, 0], [0.52, 0.30], [0.35, 0.44], [-0.35, 0.44], [-0.52, 0.30]], {
    ...stock, seed: seed + 114, paint(P) {
      P.fill(C.timber);
      P.layer(g => g.fillRect(-0.52, 0.16, 1.04, 0.12), brass);
    },
  });
  for (const u of [-1.72, 1.72]) {
    const strap = hingeStrap.clone();
    strap.position.set(u, 0, -2.94);
    node.userData.top.add(strap);
  }

  const needle = makeCard([[-2.91, 0], [0, -0.44], [2.91, 0], [0, 0.44]], {
    ...stock, seed: seed + 113, folds: [], paint(P) {
      P.fill(enamel);
      P.layer(g => D.poly(g, [[0, -0.44], [0, 0.44], [-2.91, 0]]), red);
      P.layer(g => D.poly(g, [[-2.91, 0], [0, 0.44], [0, 0]]), mix(red, C.wall, 0.44));
      P.layer(g => D.ell(g, 0, 0, 0.32, 0.32), gold);
      P.layer(g => D.ell(g, 0, 0, 0.15, 0.15), C.timber);
    },
  });
  needle.position.y = 0.10;
  needle.rotation.order = 'YXZ';
  needle.rotation.x = -Math.PI / 2;
  node.userData.top.add(needle);
  const foldCase = node.userData.follow;
  node.userData.follow = p => {
    foldCase(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.52, 1);
    cover.rotation.x = Math.PI / 2 - open * 1.80;
    needle.rotation.y = -0.42 * open;
  };
  node.userData.follow(1);
  return { node, height: 10.6 };
}
