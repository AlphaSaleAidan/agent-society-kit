import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

export function addDepthTheatre(H, C, teal, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.055, pxPerUnit: 62 };
  const deep = mix(teal, C.ink, 0.52);
  const sky = mix(teal, C.wall, 0.52);
  const width = 6.7, depth = 2.15, height = 1.25;
  const centers = [-1.6, 1.6];
  const stage = platform({
    ...stock, w: width, d: depth, h: height, print: stock, seed: 2570,
    facePts: [[-3.35, 0], [-2.8, 0], [-2.65, 0.28], [2.65, 0.28], [2.8, 0],
      [3.35, 0], [3.35, height], [-3.35, height]],
    paints: {
      face(P) {
        P.fill(deep);
        P.layer(g => g.fillRect(-3.35, 1.08, width, 0.13), C.gold);
        centers.forEach((cx, i) => {
          P.layer(g => D.rect(g, cx - 1.21, 0.40, 2.42, 0.62, 0.09), C.wall);
          P.layer(g => {
            g.save();
            g.translate(cx, 0.54);
            g.scale(0.01, -0.01);
            g.textAlign = 'center';
            g.font = 'bold 46px Georgia, serif';
            g.fillText(i ? 'DEPTH' : 'PLATE', 0, 0);
            g.restore();
          }, deep);
        });
      },
      deck(P) {
        P.fill(C.timber);
        for (const y of [0.37, 1.06, 1.81]) {
          P.layer(g => g.fillRect(-3.20, y - 0.08, 6.40, 0.16), deep);
          P.layer(g => g.fillRect(-3.20, y + 0.08, 6.40, 0.06), C.gold);
        }
      },
      support(P) {
        P.fill(teal);
        P.layer(g => g.fillRect(-2.9, -0.35, 5.8, 0.18), deep);
      },
    },
  });
  stage.name = 'Plate and depth theatre';
  stage.position.x = 4.1;
  seat.group.rotation.y = 0;
  seat.pivot.add(stage);

  // Both exposures use the same dies and registration slots.
  const backdrop = [[-1.52, 0], [1.52, 0], [1.52, 2.56], [1.20, 2.88],
    [-1.20, 2.88], [-1.52, 2.56]];
  const tower = [[-1.5, 0], [1.5, 0], [1.5, 0.57], [0.32, 0.57], [0.32, 1.55],
    [0.49, 1.55], [-0.19, 2.28], [-0.87, 1.55], [-0.7, 1.55], [-0.7, 0.77], [-1.5, 0.77]];
  const bridge = [[-1.5, 0], [-0.68, 0], [-0.68, 0.34], [-0.49, 0.60], [-0.22, 0.73],
    [0.22, 0.73], [0.49, 0.60], [0.68, 0.34], [0.68, 0], [1.5, 0], [1.5, 1.04],
    [1.25, 1.04], [1.25, 0.94], [-1.25, 0.94], [-1.25, 1.04], [-1.5, 1.04]];
  const layers = [];
  centers.forEach((x, i) => {
    const depthPass = i === 1;
    function slot(name, outline, z, level, paint) {
      const card = makeCard(outline, { ...stock, seed: 2580 + level + i * 3, paint });
      card.name = (depthPass ? 'Depth ' : 'Plate ') + name;
      card.position.set(x, 0.05, -z);
      stage.userData.deck.add(card);
      layers.push({ card, level });
    }
    slot('sky', backdrop, 1.81, 0, P => {
      P.fill(depthPass ? C.wall : sky);
      if (depthPass) return;
      P.layer(g => D.ell(g, 0.78, 1.95, 0.41, 0.41), C.gold);
      P.layer(g => D.poly(g, [[-1.5, 1.27], [-0.92, 1.53], [-0.61, 1.47],
        [0.14, 1.14], [0.79, 1.43], [1.52, 1.21], [1.52, 0], [-1.5, 0]]), teal);
    });
    slot('clock tower', tower, 1.06, 1, P => {
      P.fill(depthPass ? C.stone : C.wall);
      if (depthPass) return;
      P.layer(g => g.fillRect(-0.91, 1.55, 1.44, 0.78), teal);
      P.layer(g => D.ell(g, -0.19, 1.18, 0.29, 0.29), deep);
      P.layer(g => D.poly(g, [[-0.24, 1.39], [-0.14, 1.39], [-0.14, 1.20],
        [0.01, 1.14], [-0.03, 1.05], [-0.24, 1.14]]), C.wall);
    });
    slot('bridge', bridge, 0.37, 2, P => {
      P.fill(depthPass ? C.ink : C.timber);
      if (depthPass) return;
      P.layer(g => g.fillRect(-1.5, 0.79, 3, 0.13), C.gold);
      P.layer(g => {
        for (const pier of [-1.1, 1.1]) D.rect(g, pier - 0.16, 0.26, 0.32, 0.31, 0.04);
      }, C.stone);
    });
  });
  const follow = p => {
    stage.userData.follow(p);
    for (const { card, level } of layers) {
      // The bridge lies on top of the flat stack, so it clears the tower first.
      const start = 0.18 + (2 - level) * 0.12;
      const raised = H.THREE.MathUtils.smoothstep(p, start, start + 0.54);
      card.rotation.x = -(1 - raised) * Math.PI / 2;
      card.position.y = 0.05 + level * stock.thickness * (1 - raised);
    }
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
