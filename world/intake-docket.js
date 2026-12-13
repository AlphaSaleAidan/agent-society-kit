import { draw2 as D } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function type(P, text, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, ink);
}

export function addIntakeDocket(H, C, guilds, seat) {
  const counter = seat.group.getObjectByName('Intake stamp counter');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.048, edgeWidth: 0.037, pxPerUnit: 80 };
  const paperTime = (P, time, verdict, color) => {
    P.layer(g => D.rect(g, -1.04, 0.17, 2.08, 1.39, 0.09), C.path);
    P.layer(g => g.fillRect(-1.04, 0.17, 2.08, 0.50), color);
    type(P, time, 1.10, 58, C.ink);
    type(P, verdict, 0.42, 35, C.path);
  };
  const docket = makeCard([[-1.23, 0], [1.23, 0], [1.23, 2.57], [0.96, 2.84],
    [-0.96, 2.84], [-1.23, 2.57]], {
    ...stock, seed: 5020, paint(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g, -1.13, 1.82, 2.26, 0.94, 0.12), C.gold);
      type(P, 'SOURCE READ', 2.55, 27, C.ink);
      type(P, '09:00', 2.15, 50, C.ink);
      paperTime(P, '10:00', 'RE-READ', guilds.grader.color);
    },
  });
  docket.name = 'Intake source docket';
  docket.position.set(-0.98, 0.11, -0.96);
  counter.userData.top.add(docket);

  const leaf = makeCard([[-1.12, 0], [1.12, 0], [1.12, 1.67], [0.77, 1.67],
    [0.64, 1.79], [0.21, 1.79], [0.08, 1.67], [-1.12, 1.67]], {
    ...stock, seed: 5021, paint(P) {
      P.fill(C.stone);
      paperTime(P, '09:59', 'FRESH', C.greenB);
    },
    back(P) {
      P.fill(C.wall);
      P.layer(g => {
        for (const y of [0.33, 0.76, 1.19]) g.fillRect(-0.86, y, 1.72, 0.09);
      }, C.stone);
    },
  });
  leaf.name = 'One-minute leaf';
  leaf.position.set(0, 0.035, 0.065);
  docket.add(leaf);

  let open = 0, goal = 0;
  function pose(p) {
    const rise = H.THREE.MathUtils.smoothstep(p, 0.63, 1);
    docket.rotation.x = Math.PI / 2 - rise * 1.89;
    leaf.rotation.x = open * rise * 1.85;
  }
  const figure = seat.pivot.children[0], followCounter = figure.userData.follow;
  figure.userData.follow = p => { followCounter(p); pose(p); };
  pose(seat.p);
  return {
    flip(reduced) {
      goal = 1 - goal;
      if (reduced) { open = goal; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return goal ? 'Read at 09:00. At 10:00 the source is an hour old. Read it again before asking.'
        : 'Read at 09:00. At 09:59 the source is still fresh. Check whether the work is already done before asking.';
    },
    step(dt) {
      if (open === goal) return;
      open = H.THREE.MathUtils.damp(open, goal, 11, dt);
      if (Math.abs(open - goal) < 0.001) open = goal;
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
