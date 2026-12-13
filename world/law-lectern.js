import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addLawLectern(H, C, guilds, seat) {
  const blue = guilds.sheriff.color, red = guilds.grader.color;
  const binding = mix(blue, C.ink, 0.42);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.045, pxPerUnit: 68 };
  const width = 4.7, depth = 2.1, height = 1.45;

  function type(g, word, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(word, 0, 0);
    g.restore();
  }

  const desk = prismFold([[0, 0], [width, 0], [width, -depth], [0, -depth]], {
    ...stock, print: stock, h: height, seed: 2341, paints: {
      wall(P) {
        const w = P.box.w;
        P.fill(blue);
        P.layer(g => g.fillRect(0, 0.13, w, 0.24), binding);
        P.layer(g => {
          for (const x of [0.19, w - 0.40]) g.fillRect(x, 0.37, 0.21, height - 0.37);
        }, C.timber);
        P.layer(g => g.fillRect(0, height - 0.17, w, 0.17), C.gold);
        if (w > 3) P.layer(g => type(g, 'LAW BOOK', w / 2, 0.58, 49), C.wall);
      },
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -2.18, 0.14, 4.36, 1.82, 0.12), C.timber);
        P.layer(g => g.fillRect(-2.06, 0.18, 4.12, 0.19), C.gold);
      },
    },
  });
  desk.name = 'Law Book lectern';
  desk.position.x = 3.03;
  seat.group.rotation.y = 0;
  seat.pivot.add(desk);

  const spine = new H.THREE.Group();
  spine.position.set(0, 0.10, 0.82);
  desk.userData.top.add(spine);
  const leaves = [-1, 1].map((side, i) => {
    const leafWidth = 2.20;
    function fromSpine(points) {
      return side > 0 ? points : points.map(([x, y]) => [leafWidth - x, y]).reverse();
    }
    const outline = fromSpine([[0, 0.08], [0.36, 0.16], [1.82, 0.15], [leafWidth, 0],
      [leafWidth, 2.21], [1.89, 2.39], [0.38, 2.42], [0, 2.30]]);
    const leaf = makeCard(outline, {
      ...stock, seed: 2360 + i, folds: [side < 0 ? 'right' : 'left'],
      paint(P) {
        const x = leafWidth / 2;
        P.fill(blue);
        P.layer(g => D.poly(g, fromSpine([[0, 0.19], [0.37, 0.29], [1.81, 0.27], [2.10, 0.16],
          [2.10, 2.15], [1.84, 2.31], [0.39, 2.32], [0, 2.22]])), C.wall);
        P.layer(g => {
          type(g, i ? 'TEST' : 'LAW', x, 1.78, 51);
          g.fillRect(x - 0.70, 1.59, 1.40, 0.075);
          type(g, i ? 'One seat?' : 'Two seats', x, 0.77, 31);
          type(g, i ? 'Hold.' : 'to send.', x, 0.42, 31);
        }, binding);
        const seals = i ? [x] : [x - 0.32, x + 0.32];
        P.layer(g => seals.forEach(u => D.ell(g, u, 1.26, 0.235, 0.235)), i ? red : C.gold);
        P.layer(g => {
          if (i) g.fillRect(x - 0.13, 1.21, 0.26, 0.10);
          else for (const u of seals) D.poly(g, [[u, 1.41], [u + 0.11, 1.26], [u, 1.11], [u - 0.11, 1.26]]);
        }, i ? C.wall : binding);
      },
    });
    const crease = new H.THREE.Group();
    if (side < 0) leaf.position.x = -leafWidth;
    crease.add(leaf);
    spine.add(crease);
    return crease;
  });
  // The leaves share a sewn crease. The lectern lid carries their lower edge as it closes.
  function follow(p) {
    desk.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.55, 1);
    spine.rotation.x = -Math.PI / 2 - desk.userData.top.parent.rotation.x - 0.71 * open;
    leaves[0].rotation.y = 0.18 * open;
    leaves[1].rotation.y = -0.18 * open;
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
