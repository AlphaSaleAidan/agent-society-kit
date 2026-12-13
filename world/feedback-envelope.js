import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

function words(P, text, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, ink);
}

export function addFeedbackEnvelope(H, C, green, seat) {
  const binding = mix(green, C.ink, 0.6);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.038, pxPerUnit: 80 };
  const tickets = [
    { quote: 'Keep my cart.', task: 'Save items', check: 'Reload the cart' },
    { quote: 'Show shipping.', task: 'Print the fee', check: 'Check the total' },
  ];
  const press = boxFold({ ...stock, seed: 4810, w: 5.4, d: 2.3, wallH: 2.8, roofH: 0.85, paints: {
    front(P) {
      P.fill(binding);
      P.layer(g => g.fillRect(-2.7, 0.13, 5.4, 0.18), C.timber);
      P.layer(g => g.fillRect(-2.55, 0.38, 5.1, 2.18), green);
    },
    roof(P) {
      P.fill(green);
      P.layer(g => g.fillRect(-2.8, 0.13, 5.6, 1.05), binding);
      words(P, 'Feedback & Repairs', 0, 0.66, 49, C.path);
    },
    gable(P) {
      P.fill(green);
      const { x0, w } = P.box;
      P.layer(g => D.poly(g, [[x0,2.6],[x0+w/2,1.6],[x0+w,2.6],[x0+w,2.25],[x0+w/2,1.25],[x0,2.25]]), C.plaza);
      P.layer(g => D.ell(g, x0 + w / 2, 1.48, 0.22, 0.22), C.gold);
    },
  } });
  press.position.x = 3.3;
  press.name = 'Feedback envelope';
  seat.pivot.add(press);

  // Two clipped, comma-shaped sorts make a pair of opening quotes on the ridge.
  const comma = [[0,0.06],[-0.36,0.16],[-0.48,0.55],[-0.42,0.96],[-0.14,1.32],
    [0.30,1.53],[0.46,1.27],[0.14,1.02],[0.06,0.82],[0.36,0.75],[0.45,0.40],[0.30,0.12]];
  for (const x of [-0.55, 0.52]) {
    const mark = makeCard(comma, { ...stock, folds: [], seed: 4822, paint(P) {
      P.fill(C.gold);
      P.layer(g => D.ell(g, -0.02, 0.48, 0.28, 0.26), binding);
      P.layer(g => D.ell(g, -0.07, 0.54, 0.12, 0.11), C.plaza);
    } });
    mark.position.set(x, -0.10, 0);
    press.userData.ridge.add(mark);
  }
  tickets.forEach(({ quote, task, check }, i) => {
    const slip = makeCard([[-1.21,0.12],[-1.08,0],[1.08,0],[1.21,0.12],[1.21,2.14],[-1.21,2.14]], {
      ...stock, folds: [], seed: 4824 + i, paint(P) {
        P.fill(C.path);
        P.layer(g => g.fillRect(-1.21, 1.52, 2.42, 0.62), green);
        words(P, '“' + quote + '”', 0, 1.83, 30, C.path);
        words(P, task, 0, 1.14, 39, binding);
        P.layer(g => {
          for (let j = -3; j <= 3; j++) g.fillRect(j * 0.30 - 0.08, 0.75, 0.16, 0.045);
        }, C.timber);
        words(P, check, 0, 0.44, 29, binding);
      },
    });
    slip.position.set(i ? 1.29 : -1.29, 0.49, 0.08);
    press.add(slip);
  });

  const cover = makeCard([[-2.59,0],[2.59,0],[2.59,2.01],[2.40,2.24],[-2.40,2.24],[-2.59,2.01]], {
    ...stock, seed: 4826, folds: ['bottom'], paint(P) {
      P.fill(C.wall);
      P.layer(g => D.poly(g, [[-2.59,2.24],[2.59,2.24],[0,0.50]]), C.plaza);
      words(P, '“' + tickets.map(t => t.quote).join(' ') + '”', 0, 1.72, 35, binding);
      P.layer(g => D.ell(g, 0, 0.67, 0.77, 0.40), green);
      words(P, 'Open', 0, 0.67, 36, C.path);
    },
  });
  cover.position.set(0, 0.44, 0.18);
  press.add(cover);

  let turn = 0, goal = 0;
  function follow(p) {
    press.userData.follow(p);
    cover.rotation.x = 1.62 * turn * H.THREE.MathUtils.smoothstep(p, 0.45, 1);
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  return {
    flip(reduced) {
      goal = 1 - goal;
      if (reduced) { turn = goal; follow(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return goal ? '“Keep my cart.” → Save items. “Show shipping.” → Print the fee.' : 'One sample note. Open the envelope to read its two repair tickets.';
    },
    step(dt) {
      if (turn === goal) return;
      turn = H.THREE.MathUtils.damp(turn, goal, 12, dt);
      if (Math.abs(turn - goal) < 0.002) turn = goal;
      follow(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
