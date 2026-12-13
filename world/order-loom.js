import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

function label(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addOrderLoom(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 72 };
  const ink = mix(blue, C.ink, 0.64);
  const bench = platform({ ...stock, print: stock, w: 4.8, d: 2.8, h: 1.12, seed: 7440,
    facePts: [[-2.4,0],[-1.95,0],[-1.76,0.28],[1.76,0.28],[1.95,0],[2.4,0],[2.4,1.12],[-2.4,1.12]],
    paints: {
      face(P) {
        P.fill(ink);
        P.layer(g => D.poly(g, [[-2.2,0.69],[-1.82,0.35],[1.82,0.35],[2.2,0.69],[1.82,1.02],[-1.82,1.02]]), C.gold);
        label(P, 'Seed order loom', 0, 0.69, 41, C.ink);
      },
      deck(P) {
        P.fill(blue);
        P.layer(g => {
          for (let i = -3; i <= 3; i++) g.fillRect(i * 0.54 - 0.08, 0, 0.16, 2.8);
        }, C.plaza);
        P.layer(g => g.fillRect(-2.4, 0.13, 4.8, 0.16), ink);
      },
      support(P) {
        P.fill(blue);
        P.layer(g => g.fillRect(-2.16, -0.91, 4.32, 0.20), ink);
      },
    },
  });
  bench.name = 'Automation Guild order loom';
  bench.position.x = 3.25;
  seat.pivot.add(bench);

  const slots = Array.from({ length: 7 }, (_, i) => {
    const x = -1.63 + i * 0.50;
    return [[x,2.05],[x,2.91],[x + 0.26,2.91],[x + 0.26,2.05]];
  });
  const heddle = makeCard([[-2.22,0],[2.22,0],[2.22,3.35],[2.04,3.61],[1.86,3.35],
    [-1.86,3.35],[-2.04,3.61],[-2.22,3.35]], {
    ...stock, seed: 7450, holes: slots, paint(P) {
      P.fill(ink);
      P.layer(g => {
        for (const x of [-2.14,1.93]) g.fillRect(x, 0, 0.21, 3.33);
        g.fillRect(-1.91, 2.97, 3.82, 0.26);
      }, C.gold);
      P.layer(g => D.rect(g, -1.87, 0.08, 3.74, 1.86, 0.09), C.path);
      label(P, 'Packing slip', 0, 1.60, 42, ink);
      for (const [i, name] of ['Bean', 'Bean', 'Pea'].entries()) {
        const x = (i - 1) * 1.14;
        P.layer(g => D.poly(g, [[x-0.48,0.22],[x+0.48,0.22],[x+0.48,1.23],[x-0.48,1.23]]), i === 2 ? C.greenB : blue);
        P.layer(g => D.poly(g, [[x-0.47,1.22],[x+0.47,1.22],[x,0.95]]), C.plaza);
        label(P, name, x, 0.57, 30, C.path);
      }
    },
  });
  heddle.name = 'Slotted heddle and packing slip';
  heddle.position.set(0, 0.04, -2.44);
  bench.userData.deck.add(heddle);

  const order = makeCard([[-1.94,0],[1.94,0],[1.94,1.76],[1.68,2.00],[-1.94,2.00]], {
    ...stock, seed: 7451, holes: [-1.52,-1.18,1.18].map(x =>
      [[x,1.62],[x,1.81],[x+0.19,1.81],[x+0.19,1.62]]),
    paint(P) {
      P.fill(C.wall);
      P.layer(g => g.fillRect(-1.94, 1.47, 3.88, 0.53), blue);
      label(P, 'Order', 0, 1.73, 34, C.path);
      label(P, '2 bean · 1 pea', 0, 1.00, 48, ink);
      label(P, 'Tap to weave', 0, 0.40, 29, C.timber);
    },
    back(P) {
      P.fill(blue);
      P.layer(g => {
        for (let x = -1.75; x < 1.8; x += 0.50) g.fillRect(x, 0, 0.23, 2.0);
      }, C.path);
      P.layer(g => {
        for (let row = 0; row < 4; row++)
          for (let col = row % 2; col < 8; col += 2)
            g.fillRect(-1.92 + col * 0.50, 0.13 + row * 0.44, 0.47, 0.20);
      }, C.gold);
    },
  });
  order.name = 'Hinged seed order punch card';
  order.position.set(0, 0.08, 0.09);
  heddle.add(order);

  let progress = 0, packed = false;
  function pose(p) {
    bench.userData.follow(p);
    const raised = H.THREE.MathUtils.smoothstep(p, 0.10, 0.93);
    heddle.rotation.x = (1 - raised) * Math.PI / 2;
    order.rotation.x = raised * (progress * progress * (3 - 2 * progress)) * Math.PI / 2;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      packed = !packed;
      if (reduced) { progress = Number(packed); pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return packed ? 'The sample order makes a packing slip for two bean packets and one pea packet.'
        : 'The order card is back on the loom. Tap to run the same order again.';
    },
    step(dt) {
      const target = Number(packed);
      if (progress === target) return;
      progress += Math.sign(target - progress) * Math.min(Math.abs(target - progress), dt / 0.50);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
