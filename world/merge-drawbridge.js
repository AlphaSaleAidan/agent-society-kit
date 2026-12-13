import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

function inscription(P, text, x, y, size, ink) {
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

export function addMergeDrawbridge(H, C, guild, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.05, edgeWidth: 0.035, pxPerUnit: 80 };
  const binding = mix(guild, C.ink, 0.78);
  const water = mix(C.cloudB, C.stone, 0.38);
  const bench = platform({ ...stock, print: stock, seed: 8750, w: 4.5, d: 4.4, h: 0.96,
    facePts: [[-2.25,0],[-1.68,0],[-1.43,0.24],[1.43,0.24],[1.68,0],[2.25,0],[2.25,0.96],[-2.25,0.96]],
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => D.rect(g,-1.82,0.31,3.64,0.55,0.18), C.wall);
        inscription(P, 'Safe-PR merge', 0, 0.59, 39, binding);
        P.layer(g => { for (const x of [-2.03,2.03]) D.ell(g,x,0.58,0.10,0.10); }, C.gold);
      },
      deck(P) {
        P.fill(C.stone);
        P.layer(g => g.fillRect(-2.25,0.79,4.5,2.63), binding);
        P.layer(g => g.fillRect(-2.25,0.91,4.5,2.39), water);
        P.layer(g => {
          for (const [x,y] of [[-2,1.62],[-0.88,2.57],[0.30,1.85],[1.23,2.66]])
            D.poly(g,[[x,y],[x+0.34,y+0.13],[x+0.83,y+0.05],[x+0.33,y-0.05]]);
        }, C.cloud);
        P.layer(g => {
          for (const y of [0.06,3.43]) D.rect(g,-1.42,y,2.84,0.68,0.06);
        }, C.plaza);
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-1.89,-0.74,3.78,0.18), C.stone);
      },
    },
  });
  bench.name = 'Safe-PR drawbridge';
  bench.position.x = 3.05;
  seat.pivot.add(bench);
  const deck = bench.userData.deck;

  const gate = makeCard([[-2.04,0],[-1.38,0],[-1.38,1.18],[-0.93,1.62],[0.93,1.62],[1.38,1.18],[1.38,0],
    [2.04,0],[2.04,2.42],[1.77,2.42],[1.77,2.17],[1.45,2.17],[1.45,2.42],
    [1.18,2.42],[1.18,2.19],[0.36,2.19],[0,2.65],[-0.36,2.19],[-1.18,2.19],
    [-1.18,2.42],[-1.45,2.42],[-1.45,2.17],[-1.77,2.17],[-1.77,2.42],[-2.04,2.42]], {
    ...stock, seed: 8758, paint(P) {
      P.fill(binding);
      P.layer(g => {
        for (const x of [-1.98,1.48]) {
          D.rect(g,x,0.04,0.50,1.85,0.06);
        }
      }, guild);
      P.layer(g => {
        for (const x of [-1.73,1.73]) {
          D.poly(g,[[x-0.12,1.29],[x-0.12,1.59],[x,1.74],[x+0.12,1.59],[x+0.12,1.29]]);
          g.fillRect(x-0.20,0.29,0.40,0.11);
        }
        D.rect(g,-1.48,1.67,2.96,0.46,0.09);
      }, C.path);
      inscription(P, 'Release Keeper', 0, 1.91, 31, binding);
      P.layer(g => D.poly(g,[[-0.17,2.21],[0,2.43],[0.17,2.21]]), C.gold);
    },
  });
  gate.name = 'Release Keeper landing';
  deck.add(gate);
  gate.position.set(0,0.06,-4.15);

  const slip = makeCard([[-1.26,0],[1.26,0],[1.26,2.39],[0.89,2.78],[-1.26,2.78]], {
    ...stock, seed: 8759, paint(P) {
      P.fill(C.wall);
      P.layer(g => g.fillRect(-1.26,0.07,2.52,0.55), binding);
      inscription(P, 'Tap to fold', 0, 0.35, 32, C.path);
      P.layer(g => D.poly(g,[[0.86,2.78],[0.86,2.36],[1.26,2.36]]), C.gold);
      P.layer(g => {
        for (const x of [-0.25,0.08]) D.poly(g,[[x,1.86],[x+0.21,1.86],[x+0.30,1.30],[x+0.16,1.38],[x+0.04,1.25]]);
      }, guild);
      P.layer(g => D.ell(g,0,1.99,0.50,0.50), binding);
      P.layer(g => D.poly(g,[[-0.32,1.99],[-0.20,2.10],[-0.06,1.95],[0.22,2.22],[0.34,2.10],[-0.06,1.71]]), C.gold);
      inscription(P, 'Verified', 0, 0.97, 48, binding);
    },
  });
  slip.name = 'Verified pull request';
  slip.position.set(0,0.08,-0.74);
  deck.add(slip);

  let lowered = false, travel = 0;
  function pose(p) {
    bench.userData.follow(p);
    const up = H.THREE.MathUtils.smoothstep(p, 0.08, 1);
    const eased = travel * travel * (3 - 2 * travel);
    slip.rotation.x = -Math.PI / 2 + up * (1 - eased) * 1.41;
    gate.rotation.x = -(1 - up) * Math.PI / 2;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      lowered = !lowered;
      if (reduced) { travel = Number(lowered); pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return lowered ? 'The verified slip spans the gap. The Release Keeper tries the merged change on a canary.'
        : 'The span lifts. The next pull request needs its own proof.';
    },
    step(dt) {
      const target = Number(lowered);
      if (travel === target) return;
      travel += Math.sign(target - travel) * Math.min(Math.abs(target - travel), dt / 0.54);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
