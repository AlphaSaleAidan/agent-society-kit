import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function letter(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addWeekFan(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 78, thickness: 0.036, edgeWidth: 0.024 };
  const binding = mix(red, C.ink, 0.54);
  const stand = platform({ ...stock, print: stock, seed: 9330, w: 5.1, d: 1.9, h: 0.88,
    facePts: [[-2.55,0],[-2.15,0],[-1.95,0.2],[1.95,0.2],[2.15,0],[2.55,0],[2.55,0.88],[-2.55,0.88]],
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => D.rect(g,-2.34,0.29,4.68,0.48,0.10), C.plaza);
        letter(P,'The seven-day fan',0,0.53,40,C.ink);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-2.38,0.1,4.76,1.66,0.12), red);
        letter(P,'Tap to turn the week',0,0.42,33,C.path);
      },
      support(P) {
        P.fill(binding);
        P.layer(g => g.fillRect(-2.1,-0.5,4.2,0.14), C.gold);
      },
    },
  });
  stand.position.x = 3.4;
  stand.name = 'Weekly RSI almanac';
  seat.pivot.add(stand);

  const note = makeCard([[-1.75,0],[1.75,0],[1.75,1.95],[1.47,2.19],[-1.5,2.19],[-1.75,1.95]], {
    ...stock, seed: 9340, paint(P) {
      P.fill(C.plaza);
      P.layer(g => D.rect(g,-1.57,0.16,3.14,1.86,0.10), C.path);
      P.layer(g => D.poly(g,[[-0.52,1.77],[0.43,1.47],[1.38,1.77],[1.38,1.91],[-0.52,1.91]]), red);
      P.layer(g => D.ell(g,0.43,1.63,0.17,0.17), C.gold);
      letter(P,'Wake the',0.46,1.20,35,C.ink);
      letter(P,'RSI Analyst',0.59,0.86,31,binding);
    },
  });
  note.position.set(0,0.04,-1.55);
  stand.userData.deck.add(note);

  const blade = [[-0.11,-0.12],[0.11,-0.12],[0.54,2.27],[0.44,2.56],[0,2.70],[-0.44,2.56],[-0.54,2.27]];
  const leaves = Array.from({ length: 7 }, (_, i) => {
    const leaf = makeCard(blade, { ...stock, seed: 9341 + i, folds: [], paint(P) {
      P.fill(i % 2 ? binding : red);
      P.layer(g => D.poly(g,[[-0.07,0.12],[0.07,0.12],[0.28,2.13],[0,2.37],[-0.28,2.13]]), C.gold);
      P.layer(g => D.poly(g,[[0,0.44],[0.12,1.61],[0,1.87],[-0.12,1.61]]), binding);
      P.layer(g => D.ell(g,0,2.18,0.30,0.31), C.path);
      letter(P,String(i + 1),0,2.18,45,C.ink);
    } });
    leaf.name = 'Day ' + (i + 1);
    leaf.position.set(0,0.25,0.06 + i * 0.043);
    note.add(leaf);
    return leaf;
  });
  const pin = makeCard([[-0.20,-0.11],[-0.11,-0.20],[0.11,-0.20],[0.20,-0.11],[0.20,0.11],[0.11,0.20],[-0.11,0.20],[-0.20,0.11]], {
    ...stock, seed: 9348, folds: [], paint(P) {
      P.fill(C.gold);
      P.layer(g => D.ell(g,0,0,0.12,0.12), binding);
    },
  });
  pin.position.set(0,0.25,0.37);
  note.add(pin);

  const fold = new FlapSpring({ size: 0.34 });
  function pose(p) {
    stand.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p,0.12,0.98);
    note.rotation.x = Math.PI / 2 - rise * (Math.PI / 2 + 0.26);
    leaves.forEach((leaf, i) => {
      leaf.rotation.z = (3 - i) * 0.345 + i * 0.345 * fold.p;
    });
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const next = 1 - fold.target;
      if (reduced) fold.reset(next);
      else fold.set(next);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return next ? 'A week passes. The weekly cycle wakes the RSI Analyst to examine the harness.' : 'A fresh week opens, one paper leaf for each day.';
    },
    step(dt) {
      if (fold.atRest) return;
      fold.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
