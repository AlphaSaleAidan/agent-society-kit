import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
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

export function addChargeFile(H, C, guilds, seat) {
  const blue = guilds.sheriff.color;
  const ink = mix(blue, C.ink, 0.45);
  const red = guilds.grader.color;
  const stock = { paper: H.paper, thickness: 0.045, edgeWidth: 0.03, pxPerUnit: 105 };
  const desk = boxFold({ ...stock, print: stock, w: 3.9, d: 1.6, wallH: 1.45, roofH: 0.34,
    overhang: 0.06, seed: 10160, paints: {
      front(P) {
        P.fill(blue);
        P.layer(g => D.rect(g, -1.78, 0.20, 3.56, 1.04, 0.14), ink);
        P.layer(g => D.rect(g, -1.53, 0.42, 3.06, 0.62, 0.09), C.gold);
        P.layer(g => D.rect(g, -1.36, 0.49, 2.72, 0.48, 0.03), C.plaza);
        type(P, 'Charge files', 0, 0.73, 38, ink);
      },
      gable(P) {
        const x = P.box.x0 + P.box.w / 2;
        P.fill(blue);
        P.layer(g => D.poly(g, [[x-0.56,1.31],[x+0.56,1.31],[x+0.46,0.67],[x,0.33],[x-0.46,0.67]]), C.gold);
        P.layer(g => D.poly(g, [[x-0.36,1.18],[x+0.36,1.18],[x+0.29,0.75],[x,0.53],[x-0.29,0.75]]), ink);
      },
      roof(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -1.78, 0.09, 3.56, 0.64, 0.10), blue);
        P.layer(g => { for (const x of [-1.48, 1.48]) D.ell(g, x, 0.42, 0.11, 0.11); }, C.gold);
        type(P, 'Sheriff', 0, 0.42, 40, C.plaza);
      },
    } });
  desk.name = 'Sheriff’s charge-file desk';
  desk.position.set(2.95, 0, 0.85);
  seat.group.rotation.y = 0;
  seat.pivot.add(desk);

  const sheet = makeCard([[0,0],[1.93,0],[1.93,2.48],[1.80,2.61],[1.62,2.61],
    [1.54,2.90],[0.77,2.90],[0.67,2.61],[0,2.61]], { ...stock, seed: 10174, paint(P) {
    P.fill(C.gold);
    P.layer(g => D.rect(g, 0.08, 0.09, 1.76, 2.43, 0.08), C.path);
    type(P, 'Exhibit A', 1.14, 2.74, 17, ink);
    type(P, 'Finding', 0.96, 2.10, 39, ink);
    P.layer(g => g.fillRect(0.26, 1.80, 1.4, 0.07), red);
    type(P, 'Test marked', 0.96, 1.48, 26, ink);
    type(P, 'as passed.', 0.96, 1.16, 26, ink);
    type(P, 'Never run.', 0.96, 0.62, 30, red);
  } });
  sheet.position.x = -0.13;
  desk.userData.ridge.add(sheet);

  const cover = makeCard([[0,0],[1.96,0],[1.96,2.38],[1.77,2.57],[0,2.57]], {
    ...stock, folds: ['left'], seed: 10176, paint(P) {
      P.fill(red);
      P.layer(g => g.fillRect(0.10, 0, 0.13, 2.57), ink);
      P.layer(g => D.poly(g, [[0.42,2.13],[1.69,2.13],[1.57,1.38],[1.06,1.04],[0.54,1.38]]), C.gold);
      P.layer(g => D.poly(g, [[0.54,2.01],[1.55,2.01],[1.45,1.46],[1.06,1.20],[0.65,1.46]]), ink);
      type(P, 'STOP', 1.06, 1.70, 30, C.path);
      type(P, 'Open file', 1.06, 0.53, 31, C.path);
    },
  });
  const slip = makeCard([[-0.8,0],[0.8,0],[0.8,1.98],[0.56,2.18],[-0.8,2.18]], {
    ...stock, thickness: 0.025, folds: [], seed: 10179, paint(P) {
      P.fill(C.plaza);
      P.layer(g => D.rect(g, -0.67, 1.01, 1.34, 0.95, 0.08), blue);
      type(P, 'Practice', 0, 1.68, 27, C.plaza);
      type(P, 'case', 0, 1.32, 28, C.plaza);
      type(P, 'Work', 0, 0.76, 30, red);
      type(P, 'paused', 0, 0.40, 30, red);
    },
  });
  slip.rotation.y = Math.PI;
  slip.position.set(1.02, 0.20, -0.035);
  cover.add(slip);
  cover.name = 'Charge-file cover';
  cover.position.set(sheet.position.x, 0, 0.10);
  desk.userData.ridge.add(cover);

  const spring = new FlapSpring({ size: 0.34 });
  function pose(p) {
    cover.rotation.y = -2.63 * spring.p * H.THREE.MathUtils.smoothstep(p, 0.48, 0.99);
  }
  const follow = p => { desk.userData.follow(p); pose(p); };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  return {
    flip(reduced) {
      const open = 1 - spring.target;
      if (reduced) spring.reset(open);
      else spring.set(open);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'Practice case. A test was marked as passed without a run. The Sheriff stops the work and files the charge.'
        : 'Practice file closed. Tap to read the charge.';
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
