import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(P, words, x, y, size, ink) {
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

export function addHarnessRegister(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.046, edgeWidth: 0.025, pxPerUnit: 88 };
  const oxblood = mix(red, C.ink, 0.51);
  const foot = [[-2.9,0],[-2.32,0],[-2.12,0.29],[2.12,0.29],[2.32,0],[2.9,0],[2.9,1.12],[-2.9,1.12]];
  const desk = platform({ ...stock, print: stock, seed: 9430, w: 5.8, d: 2.65, h: 1.12,
    facePts: foot, supportPts: foot.map(([x,y]) => [x,y-1.12]), paints: {
      face(P) {
        P.fill(oxblood);
        P.layer(g => D.rect(g,-2.58,0.39,5.16,0.58,0.08), C.plaza);
        type(P,'Harness register',0,0.68,49,C.ink);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-2.7,0.13,5.4,2.4,0.12), red);
        P.layer(g => D.rect(g,-2.5,0.22,5,0.48,0.09), oxblood);
        type(P,'Turn the cover',0,0.47,33,C.path);
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-2.9,-0.45,5.8,0.21), oxblood);
      },
    },
  });
  desk.name = 'Harness register';
  desk.position.x = 3.65;
  seat.pivot.add(desk);

  const spine = new H.THREE.Group();
  spine.position.set(0,0.09,-0.85);
  desk.userData.deck.add(spine);
  const board = [[0,0],[2.45,0],[2.64,0.21],[2.64,3.27],[2.42,3.48],[0,3.48]];
  function entry(P, x, heading, lines, footer) {
    P.fill(C.plaza);
    P.layer(g => D.rect(g,x-1.15,0.18,2.3,3.12,0.08), C.path);
    P.layer(g => D.rect(g,x-1.04,2.52,2.08,0.54,0.05), oxblood);
    type(P,heading,x,2.79,30,C.path);
    lines.forEach((line,i) => type(P,line,x,2.03-i*0.49,32,C.ink));
    P.layer(g => D.rect(g,x-0.86,0.54,1.72,0.09,0.03), C.gold);
    type(P,footer,x,0.90,28,oxblood);
  }
  const page = makeCard(board, { ...stock, seed: 9440, folds: ['left'], paint(P) {
    entry(P,1.32,'Why',['Trace one job','across retries.'],'The Scribe');
  } });
  spine.add(page);
  const cover = makeCard(board, { ...stock, seed: 9442, folds: ['left'],
    paint(P) {
      P.fill(oxblood);
      P.layer(g => D.rect(g,0.18,0.14,2.27,3.18,0.12), red);
      P.layer(g => {
        for (const y of [0.32,2.99]) g.fillRect(0.1,y,0.51,0.14);
        D.ell(g,1.37,2.08,0.8,0.82);
      }, C.gold);
      P.layer(g => D.ell(g,1.37,2.08,0.66,0.68), oxblood);
      P.layer(g => D.poly(g,[[0.89,1.55],[1.17,2.18],[1.4,2.45],[1.88,2.59],
        [1.79,2.25],[1.58,2.09],[1.67,2.1],[1.47,1.89],[1.16,1.8]]), C.path);
      type(P,'Scribe’s',1.36,1.13,45,C.path);
      type(P,'copy',1.36,0.71,43,C.path);
    },
  });
  cover.name = 'Clothbound cover';
  cover.position.z = 0.128;
  spine.add(cover);
  const lining = makeCard([[-1.23,0.10],[1.23,0.10],[1.23,3.38],[-1.08,3.38],[-1.23,3.22]], {
    ...stock, seed: 9444, thickness: 0.028, folds: [], paint(P) {
      entry(P,0,'What changed',['Job ID added','to each retry.'],'Sample entry');
    },
  });
  lining.position.set(1.32,0,-0.039);
  lining.rotation.y = Math.PI;
  cover.add(lining);

  const turn = new FlapSpring({ size: 0.45 });
  function pose(p) {
    desk.userData.follow(p);
    const up = H.THREE.MathUtils.smoothstep(p,0.15,1);
    spine.rotation.x = -Math.PI / 2 + 1.03 * up;
    cover.rotation.y = -2.78 * Math.min(1.075,Math.max(0,turn.p)) * up;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const open = 1 - turn.target;
      if (reduced) turn.reset(open);
      else turn.set(open);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'The council uses the upgraded harness. The Scribe records the change and its reason. Sample entry: add the job ID to each retry so one job can be traced across attempts.'
        : 'The Scribe closes the register.';
    },
    step(dt) {
      if (turn.atRest) return;
      turn.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
