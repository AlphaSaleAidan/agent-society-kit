import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const forewing = [[0,-.14],[.12,-.36],[.34,-.53],[.53,-.52],[.60,-.38],
  [.54,-.20],[.74,-.13],[.91,.34],[.90,.55],[.78,.57],[.35,.40],[0,.15]];
const bodyDie = [[0,-.46],[.08,-.30],[.11,.11],[.09,.23],[.20,.38],[.20,.49],
  [.13,.43],[.04,.28],[-.04,.28],[-.13,.43],[-.20,.49],[-.20,.38],[-.09,.23],[-.11,.11],[-.08,-.30]];

function wingPrint(P, side, colors, name) {
  const { stock, dark, light, accent } = colors;
  function layer(ink, draw) {
    P.layer(g => {
      g.save();
      g.scale(side, 1);
      draw(g);
      g.restore();
    }, ink);
  }
  P.fill(dark);
  layer(stock, g => D.poly(g, [[.04,.10],[.37,.34],[.84,.51],[.82,.31],[.68,-.08],[.38,-.22],[.12,-.13]]));
  layer(accent, g => D.poly(g, [[.09,-.16],[.43,-.24],[.52,-.38],[.46,-.46],[.31,-.44],[.19,-.33]]));
  if (name === 'Eyespot') {
    layer(light, g => D.ell(g,.59,.19,.18,.16));
    layer(dark, g => D.ell(g,.60,.20,.095,.085));
  } else if (name === 'Bar') {
    layer(light, g => {
      D.poly(g, [[.24,.26],[.32,.30],[.46,-.16],[.37,-.17]]);
      D.poly(g, [[.48,.37],[.59,.41],[.68,-.04],[.57,-.10]]);
    });
  } else {
    layer(light, g => D.poly(g, [[.69,.36],[.59,.31],[.55,.20],[.58,.09],[.70,.04],
      [.62,-.01],[.48,.03],[.41,.14],[.42,.27],[.51,.36],[.61,.39]]));
  }
}

export function addMatchMoths(H, C, plum, seat, profile) {
  const works = seat.group.getObjectByName('Rust profiling works');
  const slip = works.getObjectByName('Sample timing slip');
  const paper = { ...H.cardOpts(seat.x, seat.z), thickness: .025, edgeWidth: .023,
    pxPerUnit: 116, back: 'mirror' };
  const dark = mix(plum, C.ink, .72);
  const moths = [
    { name: 'Eyespot', stock: plum, accent: C.gold, light: C.path },
    { name: 'Bar', stock: C.gold, accent: C.wall, light: dark },
    { name: 'Moon', stock: C.greenB, accent: C.gold, light: C.path },
  ].map((moth, i) => {
    const body = makeCard(bodyDie, { ...paper, seed: 19300 + i, folds: [], paint(P) {
      P.fill(dark);
      P.layer(g => D.ell(g,0,.13,.083,.12), C.gold);
      P.layer(g => D.poly(g, [[-.054,0],[.054,0],[.031,-.26],[0,-.36]]), C.wall);
    } });
    body.name = moth.name + ' sample moth';
    body.position.set((i - 1) * 1.96, .77, .055);
    works.userData.parts.roofFront.add(body);
    return [-1, 1].map(side => {
      const wing = makeCard(forewing.map(([x,y]) => [side*x,y]), {
        ...paper, seed: 19310 + i, folds: [side < 0 ? 'right' : 'left'],
        paint: P => wingPrint(P, side, { ...moth, dark }, moth.name),
      });
      wing.position.set(side * .074, 0, .018);
      body.add(wing);
      return wing;
    });
  });

  let turned = false, lastSlip, lastRise;
  function pose() {
    if (slip.rotation.x === lastSlip && seat.p === lastRise) return;
    lastSlip = slip.rotation.x;
    lastRise = seat.p;
    const rise = H.THREE.MathUtils.smoothstep(seat.p, .45, .95);
    moths.forEach(([left, right], i) => {
      const spread = H.THREE.MathUtils.smoothstep(slip.rotation.x, i * .16, 1.32 + i * .16);
      left.rotation.y = (.94 - .84 * spread) * rise;
      right.rotation.y = -left.rotation.y;
    });
    H.renderer.shadowMap.needsUpdate = true;
  }
  pose();
  return {
    flip(reduced) {
      const reading = profile.flip(reduced);
      turned = !turned;
      pose();
      return reading + ' Look for the same eyespots, bars and moons on the roof.';
    },
    step(dt) { profile.step(dt); pose(); },
    reset() {
      if (turned) profile.flip(true);
      else profile.step(1);
      turned = false;
      pose();
    },
  };
}
