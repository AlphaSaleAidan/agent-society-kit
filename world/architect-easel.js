import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { crossCard, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function label(P, words, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

// The two sheets use the same survey scale. The second cart keeps its colour in both drawings.
function sketch(P, C, ops, bay, base = 0, facing = 1) {
  const lane = mix(C.stone, C.timber, 0.42);
  P.layer(g => D.rect(g, -1.46, base + 0.26, 2.92, 1.20, 0.06), C.wall);
  P.layer(g => {
    D.rect(g, -1.39, base + 0.55, 2.78, 0.53, 0.03);
    if (bay) D.poly(g, [[-0.86,base + 0.95],[-0.54,base + 1.42],[0.34,base + 1.42],[0.75,base + 0.95]]);
  }, lane);
  for (const [center, y, heading, color] of [[bay ? -0.10 : -0.54, base + (bay ? 1.22 : 0.82), 1, ops],
    [bay ? 0.42 : 0.54, base + 0.82, -1, C.timber]]) {
    const x = center * facing, direction = heading * facing;
    P.layer(g => {
      for (const side of [-1,1]) D.rect(g, x - 0.20, y + side * 0.18 - 0.06, 0.35, 0.12, 0.04);
      D.rect(g, x + (direction > 0 ? 0.21 : -0.43), y - 0.04, 0.22, 0.08, 0.02);
    }, C.ink);
    P.layer(g => D.rect(g, x - 0.28, y - 0.135, 0.56, 0.27, 0.04), color);
    P.layer(g => D.rect(g, x - direction * 0.19 - 0.022, y - 0.12, 0.044, 0.24), C.gold);
    P.layer(g => D.poly(g, [[x - direction * 0.07,y - 0.10],[x + direction * 0.13,y],
      [x - direction * 0.07,y + 0.10]]), C.plaza);
  }
}

export function addArchitectEasel(H, C, ops, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.03, pxPerUnit: 88 };
  const binding = mix(ops, C.ink, 0.55);
  const board = crossCard([[-1.78,0],[-1.36,0],[-1.18,0.43],[1.18,0.43],[1.36,0],[1.78,0],
    [1.65,0.57],[1.83,0.68],[1.83,3.38],[1.65,3.56],[0.70,3.56],[0.24,4.28],
    [0.14,4.46],[-0.14,4.46],[-0.24,4.28],[-0.70,3.56],[-1.65,3.56],[-1.83,3.38],
    [-1.83,0.68],[-1.65,0.57]], {
    ...stock, halves: 'back', seed: 10021, paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g, -1.70, 0.66, 3.40, 2.78, 0.10), ops);
      P.layer(g => D.poly(g, [[-0.60,3.54],[0,4.39],[0.60,3.54],[0.39,3.54],
        [0,4.02],[-0.39,3.54]]), C.gold);
      P.layer(g => D.ell(g, 0, 4.23, 0.12, 0.12), C.plaza);
      label(P, 'Architect', 3.09, 49, C.path);
      P.layer(g => D.rect(g, -1.55, 0.85, 3.10, 1.81, 0.07), C.plaza);
      sketch(P, C, ops, true, 0.82);
      label(P, 'Passing bay', 2.44, 32, binding);
    },
    second: { pts: [[-1.28,0],[0,0],[0,2.90],[-0.23,2.66]], paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g, [[-1.16,0.14],[-0.88,0.14],[-0.14,2.24]]), C.gold);
    } },
  });
  board.name = 'Architect’s survey easel';
  const leaf = makeCard([[-1.59,0],[1.59,0],[1.59,1.84],[1.43,2.00],[0.50,2.00],
    [0.34,2.13],[-0.34,2.13],[-0.50,2.00],[-1.59,2.00]], {
    ...stock, seed: 10024, paint(P) {
      P.fill(C.plaza);
      sketch(P, C, ops, false);
      label(P, 'Lane survey', 1.72, 35, binding);
      P.layer(g => D.rect(g, -0.28, 1.98, 0.56, 0.11, 0.04), C.gold);
    }, back(P) {
      P.fill(ops);
      sketch(P, C, ops, false, 0.24, -1);
      P.layer(g => {
        for (let i = 0; i <= 10; i++) g.fillRect(-1.29 + i * 0.25, 0.14, 0.06, i % 5 ? 0.18 : 0.31);
      }, C.plaza);
    },
  });
  leaf.name = 'Lane survey';
  leaf.position.set(0, 0.82, 0.075);
  board.add(leaf);
  const mount = seat.pivot.children[0];
  mount.add(board);
  const spring = new FlapSpring({ size: 0.35 });
  function pose(p) {
    board.userData.follow(p);
    leaf.rotation.x = spring.p * 1.31 * H.THREE.MathUtils.smoothstep(p, 0.32, 1);
  }
  mount.userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const open = 1 - spring.target;
      if (reduced) spring.reset(open);
      else spring.set(open);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'On this practice plan, one cart waits in a passing bay while the other goes by. The Architect sends the owner both drawings.'
        : 'On the practice survey, two carts meet on a lane just one cart wide. Tap to unfold the Architect’s proposal.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() { spring.reset(0); pose(seat.p); },
  };
}
