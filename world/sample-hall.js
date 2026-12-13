import { draw2 as D, shade } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

// Each mark sits on the pale label at the tip of a sample leaf.
const tradeMarks = [
  ['SEO', g => {
    g.beginPath();
    g.arc(-0.09, 0.08, 0.32, 0, Math.PI * 2);
    g.moveTo(0.09, 0.08);
    g.arc(-0.09, 0.08, 0.18, 0, Math.PI * 2, true);
    g.fill('evenodd');
    D.poly(g, [[0.06, -0.08], [0.19, 0.02], [0.43, -0.28], [0.29, -0.37]]);
  }],
  ['Design', g => {
    D.rect(g, -0.40, -0.29, 0.28, 0.60);
    D.rect(g, -0.02, 0.08, 0.42, 0.23);
    D.rect(g, -0.02, -0.29, 0.42, 0.24);
  }],
  ['Video', g => D.poly(g, [[-0.26, -0.36], [0.36, 0], [-0.26, 0.36]])],
  ['Phone', g => [0.21, 0.48, 0.75, 0.40, 0.18].forEach((h, i) =>
    D.rect(g, -0.44 + i * 0.19, -h / 2, 0.13, h, 0.05))],
  ['Data', g => [0.30, 0.49, 0.71].forEach((h, i) =>
    D.rect(g, -0.40 + i * 0.29, -0.32, 0.21, h))],
  ['Rust', g => {
    D.poly(g, [[-0.42, 0], [-0.13, 0.34], [-0.01, 0.21], [-0.19, 0],
      [-0.01, -0.21], [-0.13, -0.34]]);
    D.poly(g, [[0.42, 0], [0.13, -0.34], [0.01, -0.21], [0.19, 0],
      [0.01, 0.21], [0.13, 0.34]]);
  }],
];

export function sampleHall(H, C, plum, x, z, seed) {
  const w = 7.3, d = 4.65, h = 2.75, binding = shade(plum, -0.48);
  const print = { ...H.cardOpts(x, z), pxPerUnit: 48 };
  function cabinet(P) {
    const span = P.box.w;
    P.fill(plum);
    P.layer(g => {
      g.fillRect(0, 0, span, 0.21);
      g.fillRect(0, h - 0.28, span, 0.28);
    }, binding);
    P.layer(g => g.fillRect(0, h - 0.16, span, 0.12), C.wall);
  }
  const door = [[2.91, 0.10], [4.39, 0.10], [4.39, 1.82], [4.10, 2.16],
    [3.20, 2.16], [2.91, 1.82]];
  const node = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    h, paper: H.paper, seed, print, holes: { 0: [door] },
    paints: {
      wall: [P => {
        cabinet(P);
        P.layer(g => D.rect(g, 2.70, 0, 1.90, 2.32, 0.30), C.wall);
        for (const y of [0.37, 1.40]) {
          P.layer(g => {
            for (const u of [0.28, 4.90]) D.rect(g, u, y, 2.12, 0.80, 0.11);
          }, C.timber);
          P.layer(g => {
            for (const u of [0.88, 5.50]) D.rect(g, u, y + 0.30, 0.92, 0.23, 0.08);
          }, C.gold);
        }
      }, cabinet, cabinet, cabinet],
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -3.43, 0.19, 6.86, d - 0.38, 0.14), plum);
        P.layer(g => {
          g.fillRect(-3.30, 0.32, 6.60, 0.12);
          for (let i = 0; i <= 16; i++) g.fillRect(-3.27 + i * 0.40, 0.43, 0.09, i % 4 ? 0.20 : 0.43);
        }, C.plaza);
      },
    },
  });

  const stock = { ...print, paper: H.paper, thickness: 0.065, folds: [], contact: null };
  const mount = new H.THREE.Group();
  node.userData.top.add(mount);
  mount.position.set(0, 0.05, 1.67);
  const foot = makeCard([[-0.84, 0], [0.84, 0], [0.65, 0.64], [0, 0.95], [-0.65, 0.64]], {
    ...stock, seed: seed + 110, folds: ['bottom'], paint(P) {
      P.fill(binding);
      P.layer(g => g.fillRect(-0.85, 0.06, 1.7, 0.18), C.gold);
    },
  });
  mount.add(foot);
  const inks = [C.greenB, plum, C.timber, C.gold, C.green, binding];
  const leafOutline = [[-0.33, -0.37], [0.33, -0.37], [0.56, 0.08], [0.76, 3.74],
    [0.56, 4.08], [-0.53, 4.08], [-0.76, 3.86], [-0.56, 0.08]];
  const leaves = tradeMarks.map(([name, mark], i) => {
    const leaf = makeCard(leafOutline, { ...stock, seed: seed + 120 + i, back: 'mirror', paint(P) {
      P.fill(C.wall);
      P.layer(g => D.rect(g, -0.70, 0.83, 1.40, 2.94, 0.14), inks[i]);
      P.layer(g => D.rect(g, -0.58, 2.84, 1.16, 0.90, 0.11), C.path);
      P.layer(g => {
        g.save();
        g.translate(0, 3.29);
        mark(g);
        g.restore();
      }, binding);
      P.layer(g => D.ell(g, 0, 0, 0.22, 0.22), C.gold);
      P.layer(g => D.ell(g, 0, 0, 0.09, 0.09), binding);
    } });
    leaf.name = name + ' sample';
    leaf.position.set(0, 0.57, 0.08 + i * 0.085);
    mount.add(leaf);
    return leaf;
  });
  const foldCabinet = node.userData.follow;
  node.userData.follow = p => {
    foldCabinet(p);
    mount.rotation.x = -Math.PI / 2 + 1.24 * H.THREE.MathUtils.smoothstep(p, 0.60, 0.95);
    const spread = H.THREE.MathUtils.smoothstep(p, 0.72, 1);
    leaves.forEach((leaf, i) => { leaf.rotation.z = (2.5 - i) * 0.42 * spread; });
  };
  node.userData.follow(1);
  return { node, height: h + 4.65 };
}
