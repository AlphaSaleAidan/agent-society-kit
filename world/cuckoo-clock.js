import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addCuckooClock(H, C, green, seat) {
  const stock = { paper: H.paper, pxPerUnit: 76, thickness: 0.055, edgeWidth: 0.03 };
  const dark = mix(green, C.ink, 0.7);
  const slope = Math.atan2(0.85, 1.0);
  const house = boxFold({
    ...stock, print: stock, seed: 7740, w: 3.6, d: 2, wallH: 3.9, roofH: 0.85, overhang: 0.14,
    paints: {
      front(P) {
        P.fill(green);
        P.layer(g => {
          for (const x of [-1.7, 1.51]) g.fillRect(x, 0, 0.19, 3.9);
          D.ell(g, 0, 2.37, 1.38, 1.38);
        }, dark);
        P.layer(g => D.ell(g, 0, 2.37, 1.28, 1.28), C.gold);
        P.layer(g => D.ell(g, 0, 2.37, 1.16, 1.16), C.path);
        P.layer(g => {
          g.beginPath();
          g.moveTo(0, 2.37);
          g.arc(0, 2.37, 1.15, Math.PI / 3, Math.PI / 2);
          g.closePath();
          g.fill();
        }, C.window);
        P.layer(g => {
          for (let i = 0; i < 12; i++) {
            g.save();
            g.translate(0, 2.37);
            g.rotate(i * Math.PI / 6);
            g.fillRect(-0.05, i % 3 ? 0.94 : 0.83, 0.10, i % 3 ? 0.15 : 0.26);
            g.restore();
          }
        }, dark);
        P.layer(g => D.rect(g, -1.57, 0.16, 3.14, 0.68, 0.13), C.plaza);
        P.layer(g => {
          g.save();
          g.translate(0, 0.5);
          g.scale(0.01, -0.01);
          g.font = 'bold 35px Georgia, serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('Wake the Monitor', 0, 0, 286);
          g.restore();
        }, dark);
      },
      gable(P) {
        const x = (P.box.x0 + P.box.x1) / 2;
        P.fill(dark);
        P.layer(g => D.rect(g, x-0.75, 0.53, 1.5, 2.92, 0.69), green);
        P.layer(g => {
          for (const y of [1.1, 1.74, 2.38]) D.poly(g, [[x-0.48,y+0.2],[x,y],[x+0.48,y+0.2],
            [x+0.48,y+0.39],[x,y+0.2],[x-0.48,y+0.39]]);
        }, C.plaza);
      },
      roof(P) {
        P.fill(dark);
        for (const y of [0.88, 0.35]) {
          P.layer(g => {
            for (let i = -2; i <= 2; i++) {
              const x = i * 0.8;
              D.poly(g, [[x-0.38,y+0.46],[x+0.38,y+0.46],[x+0.38,y],[x,y-0.18],[x-0.38,y]]);
            }
          }, y > 0.5 ? green : mix(green, C.wall, 0.25));
        }
        P.layer(g => g.fillRect(-2, -0.12, 4, 0.14), C.gold);
      },
    },
  });
  house.name = 'Five-minute cuckoo clock';
  house.position.x = 3.05;
  seat.pivot.add(house);

  const hands = [[0.61, 0.13, C.timber], [0.98, 0.08, dark]].map(([length, width, ink], i) => {
    const hand = makeCard([[-width,-0.18],[width,-0.18],[width,length-0.14],[0,length],[-width,length-0.14]], {
      ...stock, seed: 7751+i, folds: [], paint(P) {
        P.fill(ink);
        P.layer(g => D.ell(g, 0, 0, width*0.82, width*0.82), C.gold);
      },
    });
    hand.position.set(0, 2.37, 0.08 + i*0.07);
    house.add(hand);
    return hand;
  });

  const bird = makeCard([[-0.56,0],[0.40,0],[0.40,0.14],[0.22,0.19],[0.20,0.33],
    [0.53,0.54],[0.67,0.85],[0.69,1.13],[1.13,1.25],[0.70,1.39],[0.58,1.60],
    [0.32,1.70],[0.06,1.64],[-0.10,1.39],[-0.24,1.05],[-0.60,0.84],[-1.23,1.13],
    [-1.04,0.58],[-0.57,0.38],[-0.18,0.30],[-0.16,0.18],[-0.55,0.16]], {
    ...stock, seed: 7753, back: 'mirror', paint(P) {
      P.fill(C.wall);
      P.layer(g => D.poly(g, [[-1.15,1.04],[-0.62,0.79],[0.12,1.11],[0.24,0.92],
        [-0.09,0.56],[-0.56,0.46],[-0.94,0.60]]), green);
      P.layer(g => {
        D.poly(g, [[-0.60,0.62],[-0.26,0.87],[0.04,0.94],[-0.20,0.70]]);
        D.ell(g, 0.43, 1.42, 0.095, 0.095);
        g.fillRect(-0.6, 0, 1.2, 0.17);
      }, dark);
      P.layer(g => D.poly(g, [[0.67,1.16],[1.13,1.25],[0.67,1.39]]), C.gold);
    },
  });
  bird.name = 'Monitor cuckoo';
  house.userData.ridge.add(bird);

  let progress = 0, target = 0;
  function pose(p) {
    house.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.45, 0.95);
    const tick = H.THREE.MathUtils.smoothstep(progress, 0, 0.58);
    hands[0].rotation.z = -Math.PI / 72 * tick;
    hands[1].rotation.z = -Math.PI / 6 * tick;
    const call = H.THREE.MathUtils.smoothstep(progress, 0.51, 1);
    bird.rotation.x = -Math.PI * (1 - open) - (Math.PI / 2 + slope) * open * (1 - call);
    // Keep the resting bird one card thickness above the rear shingles.
    bird.position.y = 0.10 * open;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  function update(value) {
    progress = value;
    pose(seat.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) update(target);
      return target ? 'Five past noon. The cuckoo wakes the Monitor for its next check.'
        : 'Back to noon. Tap the clock to play the five-minute watch again.';
    },
    step(dt) {
      if (progress !== target) update(progress + Math.sign(target-progress) * Math.min(Math.abs(target-progress), dt / 0.72));
    },
  };
}
