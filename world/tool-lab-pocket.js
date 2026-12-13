import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addToolLabPocket(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.05, edgeWidth: 0.035, pxPerUnit: 72 };
  const ink = mix(blue, C.ink, 0.65);
  const pocket = new H.THREE.Group();
  pocket.name = 'Tool Lab bellows pocket';
  pocket.position.x = 3.55;
  seat.pivot.add(pocket);
  seat.group.rotation.y = -0.18;

  function sheet(parent, outline, seed, paint, folds = ['bottom']) {
    const mesh = makeCard(outline, { ...stock, seed, paint, folds, back: 'mirror' });
    parent.add(mesh);
    return mesh;
  }
  function lettering(P, words, x, y, size, color) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(words, 0, 0);
      g.restore();
    }, color);
  }

  const half = 2.56, shoulder = 2.72, pleat = 0.73;
  const rear = sheet(pocket, [[-half,0],[half,0],[half,3.32],[2.30,3.58],
    [1.98,3.58],[1.70,3.87],[0.42,3.87],[0.16,3.58],[-2.33,3.58],[-half,3.35]], 4101, P => {
    P.fill(ink);
    P.layer(g => D.rect(g, -2.38, 0.18, 4.76, 3.22, 0.12), blue);
    P.layer(g => g.fillRect(0.54, 3.60, 1.00, 0.12), C.gold);
  });

  const insert = sheet(pocket, [[-1.76,0],[1.76,0],[1.76,4.04],[1.22,4.58],
    [-1.59,4.58],[-1.76,4.41]], 4102, P => {
    P.fill(C.path);
    P.layer(g => D.poly(g, [[1.20,4.55],[1.20,4.02],[1.72,4.02]]), C.gold);
    P.layer(g => D.rect(g, -1.49, 3.27, 0.96, 0.94, 0.08), blue);
    P.layer(g => {
      for (const x of [-1.37, -0.99])
        for (const y of [3.43, 3.77]) g.fillRect(x, y, 0.27, 0.22);
    }, C.path);
    lettering(P, 'CSV', 0.44, 3.52, 68, ink);
    lettering(P, 'export', 0.40, 2.95, 43, C.timber);
    P.layer(g => {
      g.fillRect(-1.44, 2.55, 2.88, 0.10);
      g.fillRect(-1.44, 2.18, 1.82, 0.12);
    }, blue);
  });

  const creases = [];
  for (const side of [-1, 1]) {
    const tips = [];
    for (let i = 0; i < 4; i++) {
      const inward = i % 2 === 0;
      const leaf = sheet(pocket, [[0,0],[pleat,0],[pleat,shoulder],[0,shoulder]], 4103 + i, P => {
        P.fill(inward ? blue : mix(blue, C.ink, 0.30));
        P.layer(g => g.fillRect(0, 0.15, pleat, 0.25), ink);
        P.layer(g => g.fillRect(0, shoulder - 0.28, pleat, 0.14), C.gold);
      }, ['left','right','bottom']);
      tips.push(leaf);
    }
    creases.push({ side, tips });
  }

  sheet(pocket, [[-half,0],[half,0],[half,shoulder],[2.20,shoulder],
    [1.60,2.09],[1.33,1.98],[-1.33,1.98],[-1.60,2.09],[-2.20,shoulder],[-half,shoulder]], 4110, P => {
    P.fill(blue);
    P.layer(g => D.poly(g, [[-half,0],[-half,2.54],[-0.30,0.42],[0.30,0.42],
      [half,2.54],[half,0]]), ink);
    P.layer(g => D.rect(g, -1.85, 0.44, 3.70, 1.04, 0.12), C.gold);
    P.layer(g => D.rect(g, -1.55, 0.55, 3.10, 0.82, 0.07), C.wall);
    lettering(P, 'Tool Lab', 0, 0.74, 57, ink);
    P.layer(g => {
      for (const x of [-1.69, 1.69]) D.ell(g, x, 0.96, 0.085, 0.085);
    }, ink);
  });

  // Four equal leaves share the depth. Opposing creases cancel their sideways travel.
  function fold(p) {
    const open = H.THREE.MathUtils.smoothstep(p, 0.17, 0.89);
    const angle = 0.10 + 1.04 * open;
    const depth = pleat * Math.sin(angle);
    for (const { side, tips } of creases) {
      tips.forEach((leaf, i) => {
        const direction = i % 2 === 0 ? -side : side;
        leaf.position.set(side * (half - (i % 2) * pleat * Math.cos(angle)), 0, -i * depth);
        leaf.rotation.y = direction > 0 ? angle : Math.PI - angle;
      });
    }
    rear.position.z = -4 * depth;
    insert.position.z = -2 * depth;
  }
  seat.pivot.children[0].userData.follow = fold;
  fold(seat.p);
}
