import { draw2 as D, mix, shade } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

// The Ops tickler file. Its counter faces the plaza path, on the old hall's front crease.
export function ticklerHall(H, C, green, x, z, seed) {
  const width = 7.4, depth = 4.8, counterHeight = 3.2;
  const binding = shade(green, -0.32), print = { ...H.cardOpts(x, z), pxPerUnit: 36 };
  const counter = P => {
    P.fill(green);
    P.layer(g => g.fillRect(0, 0, width, 0.28), C.timber);
    P.layer(g => D.rect(g, 0.65, 0.88, 6.1, 1.91, 0.15), binding);
    const panes = g => {
      for (const xx of [0.95, 4.95]) g.fillRect(xx, 1.15, 1.5, 1.37);
    };
    P.layer(panes, C.window);
    P.glow(panes);
    // Two slips stand inside the dark pickup window, their corners folded over.
    P.layer(g => {
      D.poly(g, [[2.78, 1.05], [2.67, 1.97], [3.56, 2.10], [3.80, 1.86], [3.87, 1.05]]);
      D.poly(g, [[3.72, 1.05], [3.85, 1.85], [4.52, 1.73], [4.63, 1.49], [4.55, 1.05]]);
    }, C.wall);
    P.layer(g => D.poly(g, [[3.56, 2.10], [3.80, 1.86], [3.53, 1.83]]), C.gold);
    P.layer(g => {
      g.fillRect(2.88, 1.64, 0.62, 0.10);
      g.fillRect(2.88, 1.41, 0.43, 0.10);
      g.fillRect(3.95, 1.39, 0.45, 0.10);
    }, C.timber);
    P.layer(g => D.rect(g, 0.44, 0.85, 6.52, 0.28, 0.08), C.path);
  };
  const gusset = P => {
    const { w } = P.box;
    P.fill(mix(green, C.wall, 0.2));
    P.layer(g => {
      for (const k of [0.25, 0.5, 0.75]) D.poly(g, [[k * w - 0.44, 2.95], [k * w, 0.35], [k * w + 0.16, 2.95]]);
    }, binding);
    P.layer(g => g.fillRect(0, 2.85, w, 0.35), C.wall);
    P.layer(g => g.fillRect(0, 0, w, 0.32), C.timber);
  };
  const roof = P => {
    P.fill(binding);
    P.layer(g => {
      for (const y of [0.85, 2.28, 3.71]) g.fillRect(-3.4, y, 6.8, 0.32);
    }, C.timber);
  };
  const node = prismFold([[0, 0], [width, 0], [width, -depth], [0, -depth]], {
    h: counterHeight, paper: H.paper, seed, print, paints: { wall: [counter, gusset, gusset, gusset], roof },
  });

  const stock = { ...print, paper: H.paper, thickness: 0.075, seed: seed + 130 };
  const leaves = [];
  for (let i = 0; i < 3; i++) {
    const shoulder = 1.48 + 0.34 * i, tab = [-2.1, 0, 2.1][i];
    const outline = [[-3.34, 0], [3.34, 0], [3.34, shoulder], [tab + 1.02, shoulder],
      [tab + 0.8, shoulder + 0.74], [tab - 0.8, shoulder + 0.74], [tab - 1.02, shoulder], [-3.34, shoulder]];
    const card = makeCard(outline, { ...stock, seed: stock.seed + i, paint(P) {
      P.fill([C.wall, mix(green, C.wall, 0.53), green][i]);
      P.layer(g => {
        g.fillRect(-3.15, 0.24, 6.3, 0.15);
        g.fillRect(-3.15, shoulder - 0.25, 6.3, 0.13);
      }, i === 0 ? C.stone : binding);
      P.layer(g => D.rect(g, tab - 0.71, shoulder + 0.14, 1.42, 0.39, 0.08), C.path);
      P.layer(g => {
        for (let j = 0; j <= i; j++) D.ell(g, tab + (j - i / 2) * 0.35, shoulder + 0.335, 0.10, 0.10);
      }, C.ink);
      if (i === 0) {
        P.layer(g => D.ell(g, 0, 0.76, 0.68, 0.68), C.gold);
        P.layer(g => D.ell(g, 0, 0.76, 0.54, 0.54), C.path);
        P.layer(g => D.poly(g, [[-0.09, 1.29], [0.09, 1.29], [0.09, 0.84],
          [0.37, 0.69], [0.28, 0.53], [-0.09, 0.76]]), C.ink);
      }
    } });
    card.position.set(0, 0, 1.4 - i * 1.43);
    node.userData.top.add(card);
    leaves.push(card);
  }
  const foldCase = node.userData.follow;
  node.userData.follow = p => {
    foldCase(p);
    leaves.forEach((card, i) => {
      const opened = H.THREE.MathUtils.smoothstep(p, 0.58 + (2 - i) * 0.075, 0.97);
      card.position.y = (2 - i) * stock.thickness * (1 - opened);
      card.rotation.x = -Math.PI / 2 + opened * (Math.PI / 2 - 0.13 - i * 0.06);
    });
  };
  return { node, height: counterHeight + 3.2 };
}
