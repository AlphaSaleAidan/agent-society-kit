import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { platform, prismFold } from 'papercraft/lib/paperkit-3d.js';

const frames = [
  { name: 'Lift', wing: [[1.04,1.07],[0.60,1.94],[1.22,1.76],[1.67,1.13]] },
  { name: 'Glide', wing: [[1.04,1.07],[0.37,1.33],[1.14,1.44],[1.67,1.13]] },
  { name: 'Dip', wing: [[1.04,1.07],[0.64,0.40],[1.29,0.62],[1.67,1.13]] },
];

function lettering(P, text, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, color);
}

export function addWingbeatDrum(H, C, plum, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.05, edgeWidth: 0.035, pxPerUnit: 68 };
  const ink = mix(plum, C.ink, 0.67);
  const stand = platform({
    ...stock, print: stock, w: 4.75, d: 4.55, h: 1.26, seed: 6010,
    facePts: [[-2.375,0],[-1.87,0],[-1.68,0.30],[1.68,0.30],[1.87,0],[2.375,0],[2.375,1.26],[-2.375,1.26]],
    paints: {
      face(P) {
        P.fill(plum);
        P.layer(g => D.rect(g, -1.99, 0.44, 3.98, 0.65, 0.11), C.wall);
        lettering(P, 'Turn one frame', 0, 0.76, 44, ink);
      },
      deck(P) {
        P.fill(ink);
        P.layer(g => D.ell(g, 0, 2.30, 2.16, 2.16), plum);
        P.layer(g => D.ell(g, 0, 2.30, 1.99, 1.99), C.timber);
        P.layer(g => D.poly(g, [[-0.21,0.12],[0.21,0.12],[0,0.45]]), C.gold);
      },
      support(P) {
        P.fill(plum);
        P.layer(g => g.fillRect(-2.14, -0.30, 4.28, 0.15), ink);
      },
    },
  });
  stand.name = 'Video Guild wingbeat stand';
  stand.position.x = 3.35;
  seat.group.rotation.y = 0;
  seat.pivot.add(stand);

  const side = 3.54;
  const depth = side * Math.sqrt(3) / 2;
  const drum = prismFold([[0,0],[side,0],[side / 2,-depth]], {
    ...stock, print: stock, center: true, h: 2.40, seed: 6020,
    paints: {
      wall: frames.map(({ name, wing }) => P => {
        P.fill(ink);
        P.layer(g => D.rect(g, 0.16, 0.19, 3.22, 2.01, 0.11), plum);
        P.layer(g => D.poly(g, [[0.36,1.02],[0.48,1.33],[0.91,1.16],[1.38,1.18],
          [1.58,1.42],[1.80,1.46],[1.94,1.33],[1.88,1.13],[1.48,0.93],[1.02,0.93]]), C.wall);
        P.layer(g => D.poly(g, wing), C.plaza);
        P.layer(g => D.poly(g, [[1.91,1.32],[2.11,1.26],[1.90,1.21]]), C.gold);
        P.layer(g => D.ell(g, 1.78, 1.34, 0.046, 0.046), ink);
        P.layer(g => D.rect(g, 2.15, 0.85, 1.10, 0.66, 0.09), C.path);
        lettering(P, name, 2.70, 1.18, 35, ink);
        P.layer(g => {
          for (const y of [0.06,2.25]) {
            for (let x = 0.22; x < side - 0.19; x += 0.46) g.fillRect(x, y, 0.20, 0.09);
          }
        }, C.stone);
      }),
      roof(P) {
        P.fill(plum);
        P.layer(g => D.poly(g, [[-1.49,0.16],[1.49,0.16],[0,depth - 0.31]]), ink);
        P.layer(g => D.ell(g, 0, depth / 3, 0.59, 0.59), C.gold);
        P.layer(g => D.ell(g, 0, depth / 3, 0.34, 0.34), C.wall);
        P.layer(g => D.poly(g, [[-0.21,0.22],[0.21,0.22],[0,0.56]]), C.gold);
      },
    },
  });
  drum.name = 'Dove picture drum';
  drum.position.set(0, 0.06, -2.30);
  stand.userData.deck.add(drum);

  let angle = 0;
  const pose = p => {
    const raised = H.THREE.MathUtils.smoothstep(p, 0.15, 0.86);
    stand.userData.follow(p);
    drum.userData.follow(p);
    drum.rotation.x = -Math.PI / 2 * (1 - raised);
    drum.rotation.y = angle - (1 - raised) * Math.atan2(Math.sin(angle), Math.cos(angle));
    // The front crease of the flattened prism sits one inradius ahead of its axle.
    drum.position.y = 0.06 - (1 - raised) * depth / 3;
  };
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);

  let turns = 0;
  const third = 2 * Math.PI / 3;
  return {
    flip(reduced) {
      turns++;
      if (reduced) { angle = -turns * third; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      const i = turns % frames.length;
      return 'Wingbeat ' + (i + 1) + ' of 3 · ' + frames[i].name;
    },
    step(dt) {
      const target = -turns * third;
      if (angle === target) return;
      angle = H.THREE.MathUtils.damp(angle, target, 12, dt);
      if (Math.abs(angle - target) < 0.002) angle = target;
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
