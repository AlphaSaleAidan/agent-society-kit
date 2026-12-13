import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addLatchWorks(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.052, edgeWidth: 0.034, pxPerUnit: 80 };
  const navy = mix(blue, C.ink, 0.52);
  function label(P, words, x, y, size, color) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(words, 0, 0);
      g.restore();
    }, color);
  }
  function panel(P) {
    const w = P.box.w;
    P.fill(blue);
    P.layer(g => D.rect(g, 0.11, 0.18, w - 0.22, 2.85, 0.1), navy);
    P.layer(g => {
      g.fillRect(0, 0.12, w, 0.13);
      g.fillRect(0, 2.94, w, 0.13);
    }, C.gold);
    P.layer(g => {
      for (const x of [0.21, w - 0.21]) D.ell(g, x, 2.68, 0.095, 0.095);
    }, C.wall);
  }

  const shop = prismFold([[0,0],[3.4,0],[3.4,-1.8],[0,-1.8]], {
    ...stock, print: stock, h: 3.2, seed: 9910,
    holes: { 0: [[[0.51,0.50],[2.89,0.50],[2.89,2.69],[0.51,2.69]]] },
    paints: { wall: panel, roof(P) {
      P.fill(navy);
      P.layer(g => D.rect(g, -1.50, 0.17, 3, 1.47, 0.12), blue);
      P.layer(g => {
        for (const x of [-1.18, 0.95]) g.fillRect(x, 0.15, 0.23, 1.5);
      }, C.gold);
    } },
  });
  shop.position.x = 2.75;
  seat.group.rotation.y = 0;
  seat.pivot.add(shop);

  function cut(parent, name, outline, paint, position, seed, options = {}) {
    const card = makeCard(outline, { ...stock, seed, folds: [], paint, ...options });
    card.name = name;
    card.position.set(...position);
    parent.add(card);
    return card;
  }
  cut(shop, 'Latch Works nameboard',
    [[-1.78,0],[1.78,0],[1.78,0.72],[1.40,0.72],[1.18,1.04],[-1.18,1.04],[-1.40,0.72],[-1.78,0.72]],
    P => {
      P.fill(C.timber);
      P.layer(g => D.rect(g,-1.62,0.11,3.24,0.51,0.12), C.wall);
      P.layer(g => D.poly(g,[[-0.43,0.70],[0,0.94],[0.43,0.70]]), C.gold);
      label(P, 'Latch Works', 0, 0.36, 41, navy);
    }, [0,3.12,0.08], 9920, { folds: ['bottom'] });

  cut(shop, 'Finding slip', [[-1.23,0],[1.23,0],[1.23,2.22],[0.98,2.44],[-1.23,2.44]], P => {
    P.fill(C.wall);
    P.layer(g => D.rect(g,-0.95,0.35,1.90,1.72,0.12), navy);
    P.layer(g => {
      D.poly(g,[[-0.75,1.17],[-0.20,1.17],[-0.05,1.58],[-0.75,1.58]]);
      D.poly(g,[[0.03,1.14],[0.73,1.14],[0.73,1.49],[0.16,1.49]]);
    }, C.gold);
    label(P, 'LOOSE', 0, 0.78, 37, C.wall);
  }, [0,0.43,-0.16], 9925);

  const door = cut(shop, 'Trial door', [[0,0],[2.34,0],[2.34,2.14],[0,2.14]], P => {
    P.fill(C.timber);
    P.layer(g => D.rect(g,0.11,0.11,2.12,1.92,0.10), C.wall);
    P.layer(g => {
      D.rect(g,0.24,0.24,1.86,0.51,0.09);
      D.rect(g,0.24,0.85,1.86,1.02,0.09);
    }, blue);
    P.layer(g => {
      for (const y of [0.41,1.47]) D.poly(g,[[0,y],[0.49,y],[0.63,y+0.10],[0.49,y+0.19],[0,y+0.19]]);
    }, navy);
    label(P, 'PULL', 1.17, 0.51, 32, C.path);
  }, [-1.17,0.53,0.07], 9921, { folds: ['left'], back: 'mirror' });

  const ringOutline = (rx, ry) => Array.from({ length: 20 }, (_, i) => {
    const a = 2 * Math.PI * i / 20;
    return [Math.cos(a) * rx, Math.sin(a) * ry - 0.27];
  });
  const ring = cut(door, 'Pull ring', ringOutline(0.31,0.38), P => {
    P.fill(C.gold);
    P.layer(g => D.ell(g,0,0.025,0.13,0.07), C.wall);
  }, [1.17,1.52,0.14], 9922, { holes: [ringOutline(0.17,0.23)] });

  cut(shop, 'Latch keeper', [[-0.16,0],[0.16,0],[0.16,0.52],[0.07,0.62],[-0.12,0.62],[-0.16,0.53]], P => {
    P.fill(C.timber);
    P.layer(g => D.rect(g,-0.12,0.07,0.24,0.47,0.06), C.gold);
    P.layer(g => D.rect(g,-0.13,0.18,0.26,0.22,0.04), navy);
  }, [1.46,1.37,0.10], 9926);
  const latch = cut(door, 'Swing latch', [[-0.14,-0.13],[0.52,-0.13],[0.65,-0.06],[0.65,0.12],[-0.14,0.15],[-0.22,0.02]], P => {
    P.fill(C.gold);
    P.layer(g => g.fillRect(0.17,0.026,0.39,0.065), C.wall);
    P.layer(g => D.ell(g,0,0,0.09,0.09), navy);
  }, [2.04,1.13,0.12], 9923);

  // A pennant stored against the side wall unfolds past the right jamb after the retest.
  const sideCrease = new H.THREE.Group();
  sideCrease.position.x = 1.70;
  shop.add(sideCrease);
  const result = cut(sideCrease, 'Proof pennant', [[0,0],[1.45,0],[1.69,0.43],[1.45,0.86],[0,0.86]], P => {
    P.fill(C.wall);
    P.layer(g => D.poly(g,[[0.10,0.10],[1.37,0.10],[1.56,0.43],[1.37,0.76],[0.10,0.76]]), C.greenB);
    label(P, 'HELD', 0.80, 0.43, 34, C.path);
  }, [1.74,2.04,0.055], 9924, { folds: ['left'], back: 'kraft' });

  const doorFold = new FlapSpring(), catchFold = new FlapSpring(), ticketFold = new FlapSpring();
  let phase = 0;
  const messages = [
    'The loose latch is back on the trial door. Tug the ring to try it again.',
    'One tug opens the door. “The door opens on a pull” goes on the fix task. Tap to fit the latch.',
    'The latch is fitted. Give the ring the same tug to check the repair.',
    'Same tug. The latch holds. The original finding supplies the acceptance test. Tap to reset the trial.',
  ];
  function pose(p) {
    const up = H.THREE.MathUtils.smoothstep(p, 0.28, 0.92);
    shop.userData.follow(p);
    door.rotation.y = -1.70 * doorFold.p * up;
    latch.rotation.z = 1.50 * (1 - catchFold.p * (1 - Math.min(1, doorFold.p * 5)));
    const pull = Math.min(1, Math.max(0, doorFold.p + ticketFold.p));
    ring.rotation.x = -0.20 - 0.75 * Math.sin(Math.PI * pull) * up;
    sideCrease.rotation.y = Math.PI / 2 * H.THREE.MathUtils.smoothstep(p, 0.15, 0.75);
    result.rotation.y = -Math.PI + ticketFold.p * up * Math.PI / 2;
  }
  // The portal and its hardware ride the seat's existing fold and stay pickable as one piece.
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  function setPhase(next, instant) {
    phase = next;
    for (const [spring, target] of [[doorFold, phase === 1], [catchFold, phase >= 2], [ticketFold, phase === 3]]) {
      if (instant) spring.reset(Number(target));
      else spring.set(Number(target));
    }
    pose(seat.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    flip(reduced) {
      setPhase((phase + 1) % messages.length, reduced);
      return messages[phase];
    },
    reset() { setPhase(0, true); },
    step(dt) {
      if (doorFold.atRest && catchFold.atRest && ticketFold.atRest) return;
      doorFold.step(dt);
      catchFold.step(dt);
      ticketFold.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
