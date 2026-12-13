import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function roostAtBell(H, C, slate, seat, bell) {
  const frame = seat.pivot.getObjectByName('Live proof belfry');
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 100, thickness: .032,
    edgeWidth: .022, back: 'mirror', contact: null };
  const mantle = mix(slate, C.ink, .42);
  const lining = mix(slate, C.cloudB, .45);
  const beam = makeCard([[0,0],[.33,0],[1.03,.67],[1.94,.67],[2.06,.81],
    [2.06,.94],[1.95,1.02],[0,1.02]], {
    ...stock, seed: 18100, paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g, [[0,.86],[1.98,.86],[1.93,.96],[0,.96]]), C.gold);
      P.layer(g => D.poly(g, [[.12,.12],[.27,.12],[.91,.7],[.74,.7]]), C.stone);
      P.layer(g => { for (const y of [.30,.79]) D.ell(g,.18,y,.075,.075); }, C.ink);
    },
  });
  beam.position.set(2.27, 3.62, .09);
  frame.add(beam);

  const body = makeCard([[-.23,.05],[-.07,.05],[-.09,-.23],[0,-.30],[.09,-.23],
    [.07,.05],[.23,.05],[.23,-.25],[.37,-.54],[.45,-.89],[.36,-1.19],
    [.44,-1.43],[.40,-1.77],[.14,-1.53],[0,-1.60],[-.14,-1.53],[-.40,-1.77],
    [-.44,-1.43],[-.36,-1.19],[-.45,-.89],[-.37,-.54],[-.23,-.25]], {
    ...stock, seed: 18101, folds: [], paint(P) {
      P.fill(mantle);
      P.layer(g => D.poly(g, [[-.26,-.54],[0,-.33],[.26,-.54],[.31,-.85],
        [.18,-1.08],[0,-1.17],[-.18,-1.08],[-.31,-.85]]), lining);
      P.layer(g => {
        for (const side of [-1,1]) {
          g.fillRect(side*.15-.046,-.18,.092,.22);
          D.poly(g, [[side*.40,-1.42],[side*.38,-1.66],[side*.23,-1.49]]);
          D.ell(g,side*.18,-1.34,.071,.060);
        }
      }, C.gold);
      P.layer(g => D.poly(g, [[-.14,-1.21],[0,-1.14],[.14,-1.21],[0,-1.32]]), C.wall);
    },
  });
  body.name = 'Roosting belfry bat';
  body.position.set(1.64,.70,.052);
  beam.add(body);

  const wings = [-1,1].map((side, i) => {
    const die = points => points.map(([x,y]) => [x*side,y]);
    const fold = side > 0 ? 'left' : 'right';
    const inner = makeCard(die([[0,0],[.25,-.06],[.50,-.20],[.76,-.17],
      [.76,.64],[.54,.48],[.28,.40],[0,.39]]), {
      ...stock, seed: 18102+i, folds: [fold, side > 0 ? 'right' : 'left'], paint(P) {
        P.fill(slate);
        P.layer(g => D.poly(g,die([[0,.05],[.34,.03],[.70,-.12],[.67,.03],[.30,.19],[0,.26]])), lining);
        P.layer(g => D.poly(g,die([[0,.35],[.23,.23],[.74,-.13],[.58,.15],[.32,.36]])), mantle);
      },
    });
    const tip = makeCard(die([[0,-.17],[.31,-.12],[.59,-.28],[.99,-.64],
      [.86,-.29],[.73,-.13],[.62,-.07],[.54,-.06],[.59,.18],[.46,.17],
      [.34,.21],[.25,.28],[.28,.45],[.16,.44],[.07,.50],[0,.64]]), {
      ...stock, seed: 18104+i, folds: [fold], paint(P) {
        P.fill(mantle);
        P.layer(g => D.poly(g,die([[0,.54],[.21,.46],[.49,.25],[.74,-.10],
          [.59,.01],[.34,.16],[.14,.24]])), lining);
        P.layer(g => D.poly(g,die([[0,.16],[.19,.12],[.52,-.07],[.89,-.49],
          [.62,-.27],[.32,-.06],[0,-.08]])), slate);
      },
    });
    inner.position.set(side*.26,-1.04,.04);
    tip.position.set(side*.76,0,.018);
    body.add(inner);
    inner.add(tip);
    return { inner, tip, side };
  });

  let opening = 0, lastRise;
  function spread(open, rise = seat.p) {
    opening = open;
    lastRise = rise;
    const raised = H.THREE.MathUtils.smoothstep(rise, .5, 1);
    for (const { inner, tip, side } of wings) {
      inner.rotation.y = -side * (1.37 - 1.14 * open) * raised;
      tip.rotation.y = side * (2.83 - 2.43 * open) * raised;
    }
    H.renderer.shadowMap.needsUpdate = true;
  }

  // Both pulls enter through the bell. A second tug while it swings leaves the bat mid-gesture.
  const duration = 1.5;
  const smooth = H.THREE.MathUtils.smoothstep;
  let age = duration, still = false;
  const figure = seat.pivot.children[0];
  const foldBelfry = figure.userData.follow;
  figure.userData.follow = p => {
    foldBelfry(p);
    if (p !== lastRise) spread(opening, p);
  };
  spread(0);
  return {
    ring(reduced) {
      if (age < duration) return;
      bell.ring(reduced);
      age = 0;
      still = reduced;
      if (still) spread(1);
    },
    step(dt) {
      bell.step(dt);
      if (age >= duration) return;
      age = Math.min(duration, age + dt);
      if (!still) spread(smooth(age,.06,.30) * (1 - smooth(age,.78,duration)));
      else if (age === duration) spread(0);
    },
    reset() { bell.step(duration); age = duration; spread(0); },
  };
}
