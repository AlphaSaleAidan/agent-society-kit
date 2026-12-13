import { draw2 as D, mix, shade } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function proofBook(H, C, red, x, z, seed) {
  const width = 6.8, depth = 4.3, height = 3.55;
  const oxblood = shade(red, -0.39), leaf = mix(C.wall, C.cloud, 0.38);
  const print = { ...H.cardOpts(x, z), pxPerUnit: 40 };

  function binding(P) {
    const w = P.box.w;
    P.fill(red);
    P.layer(g => {
      g.fillRect(0, 0, w, 0.32);
      g.fillRect(0, height - 0.38, w, 0.38);
    }, oxblood);
    P.layer(g => {
      for (const u of [0.26, w - 0.62]) g.fillRect(u, 0.32, 0.36, height - 0.7);
    }, C.timber);
    P.layer(g => {
      for (const u of [0.44, w - 0.44]) {
        for (const v of [0.62, 1.75, 2.9]) D.ell(g, u, v, 0.14, 0.14);
      }
    }, C.gold);
  }

  const counter = [[1.05, 1.02], [5.75, 1.02], [5.75, 2.22],
    [5.43, 2.54], [1.37, 2.54], [1.05, 2.22]];
  function front(P) {
    binding(P);
    P.layer(g => D.rect(g, 0.87, 0.82, 5.06, 1.9, 0.22), C.wall);
    P.layer(g => D.rect(g, 0.78, 0.8, 5.24, 0.25, 0.06), C.timber);
  }
  const node = prismFold([[0, 0], [width, 0], [width, -depth], [0, -depth]], {
    h: height, paper: H.paper, seed, print, holes: { 0: [counter] },
    paints: { wall: [front, binding, binding, binding], roof(P) {
      P.fill(oxblood);
      P.layer(g => g.fillRect(-0.45, 0, 0.9, depth), C.timber);
    } },
  });

  function proof(P, slipped) {
    const u = slipped ? 1.96 : -1.96;
    P.fill(red);
    P.layer(g => D.rect(g, u - 1.87, -2.42, 3.74, 4.84, 0.12), C.stone);
    P.layer(g => D.rect(g, u - 1.79, -2.3, 3.58, 4.67, 0.13), leaf);
    P.layer(g => D.rect(g, u - 1.48, -1.12, 2.96, 2.82, 0.08), C.stone);
    P.layer(g => {
      g.fillRect(u - 1.32, -1, 2.64, 0.36);
      g.beginPath();
      g.moveTo(u - 1.32, -0.77);
      g.lineTo(u - 1.32, 0.98);
      g.lineTo(u + 1.32, 0.98);
      g.lineTo(u + 1.32, -0.77);
      g.lineTo(u + 0.78, -0.77);
      g.arc(u, -0.43, 0.78, 0, Math.PI);
      g.closePath();
      g.fill();
    }, C.timber);
    P.layer(g => g.fillRect(u - 1.41, 0.97, 2.82, 0.24), red);
    const offset = slipped ? -0.46 : 0;
    P.layer(g => D.poly(g, [[u - 0.32, 1.22 + offset], [u + 0.32, 1.22 + offset],
      [u + 0.17, 0.53 + offset], [u - 0.17, 0.53 + offset]]), C.gold);
    P.layer(g => {
      g.fillRect(u - 1.37, -1.61, 2.33, 0.16);
      g.fillRect(u - 1.37, -1.94, 1.53, 0.14);
    }, C.timber);
  }

  const covers = [-1, 1].map((side, i) => {
    const pivot = new H.THREE.Group();
    pivot.position.set(side * 0.06, 0.13, 0);
    node.userData.top.add(pivot);
    const outline = [[0, -2.55], [3.87, -2.55], [4.01, -2.41],
      [4.01, 2.41], [3.87, 2.55], [0, 2.55]].map(([u, v]) => [side * u, v]);
    const page = makeCard(outline, { ...print, paper: H.paper, thickness: 0.08,
      seed: seed + 110 + i, folds: [], paint: P => proof(P, side > 0) });
    page.rotation.x = -Math.PI / 2;
    pivot.add(page);
    return pivot;
  });
  const ribbon = makeCard([[-0.23, 0], [0.23, 0], [0.23, -0.95], [0, -0.72], [-0.23, -0.95]], {
    ...print, paper: H.paper, thickness: 0.045, seed: seed + 112, folds: ['top'],
    paint(P) {
      P.fill(C.gold);
      P.layer(g => g.fillRect(-0.08, -0.66, 0.16, 0.7), oxblood);
    },
  });
  ribbon.position.set(0, 0.12, 2.55);
  node.userData.top.add(ribbon);

  const foldBinding = node.userData.follow;
  node.userData.follow = p => {
    foldBinding(p);
    const lift = H.THREE.MathUtils.smoothstep(p, 0.55, 1);
    covers[0].rotation.z = -0.34 * lift;
    covers[1].rotation.z = 0.34 * lift;
    ribbon.rotation.x = (1 - lift) * -Math.PI / 2;
  };
  return { node, height: height + 1.55 };
}
