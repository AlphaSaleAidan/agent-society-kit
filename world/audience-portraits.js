import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

// Three hat patterns, traced from the left temple to the right.
const hats = [
  [[-0.43,1.60],[-0.47,1.76],[-0.32,1.92],[0.06,2.02],[0.33,1.94],[0.39,1.83],[0.47,1.76],[0.43,1.68]],
  [[-0.43,1.64],[-0.46,1.78],[-0.32,1.84],[-0.27,2.06],[0.19,2.03],[0.30,1.82],[0.47,1.77],[0.44,1.68]],
  [[-0.40,1.63],[-0.40,1.76],[-0.48,1.83],[-0.46,1.99],[-0.30,2.09],[-0.15,2.06],[-0.02,2.17],
    [0.15,2.16],[0.27,2.07],[0.39,2.08],[0.49,1.95],[0.47,1.84],[0.36,1.76],[0.36,1.63]],
];

function portrait(stock, C, index, coat, skin, name) {
  const binding = mix(coat, C.ink, 0.66), crown = hats[index];
  const shoulder = [[0.10,1.03],[0.37,0.96],[0.48,0.76],[0.45,0.02],[0.32,-0.09],
    [-0.33,-0.09],[-0.45,0.03],[-0.47,0.75],[-0.36,0.95],[-0.13,1.04]];
  const figure = makeCard([...shoulder,[-0.30,1.18],[-0.35,1.39],...crown,[0.34,1.43],[0.30,1.21]], {
    ...stock, seed: 19860 + index, folds: [], paint(P) {
      P.fill(binding);
      P.layer(g => D.poly(g, shoulder), coat);
      P.layer(g => D.poly(g, [[-0.34,0.93],[-0.14,1.03],[0,0.91],[0.15,1.02],[0.34,0.92],
        [0.18,0.76],[-0.04,0.84],[-0.22,0.66],[-0.30,0.73],[-0.16,0.86]]), C.path);
      P.layer(g => D.poly(g, [[-0.32,1.62],[-0.18,1.77],[0.29,1.70],[0.34,1.43],
        [0.26,1.20],[0.09,1.07],[-0.10,1.08],[-0.26,1.20],[-0.34,1.42]]), skin);
      P.layer(g => D.poly(g, crown), [coat,binding,C.wall][index]);
      P.layer(g => D.poly(g, [[-0.39,1.67],[-0.11,1.74],[0.38,1.72],[0.35,1.63],
        [0.02,1.66],[-0.37,1.57]]), index === 2 ? C.stone : C.gold);
      P.layer(g => {
        D.ell(g,-0.13,1.47,0.044,0.058);
        D.ell(g,0.15,1.48,0.044,0.058);
        D.poly(g,[[-0.09,1.25],[0.02,1.23],[0.14,1.28],[0.08,1.19],[-0.02,1.18]]);
      }, C.ink);
      P.layer(g => D.rect(g,-0.31,0.09,0.62,0.53,0.09), binding);
      P.layer(g => {
        if (index === 0) D.ell(g,0,0.36,0.19,0.19);
        else if (index === 1) D.poly(g,[[0,0.57],[0.21,0.36],[0,0.15],[-0.21,0.36]]);
        else D.poly(g,[[0,0.57],[0.22,0.17],[-0.22,0.17]]);
      }, C.path);
    },
  });
  figure.name = name;
  figure.position.set(0, 0.28, -0.055);
  figure.rotation.y = Math.PI;
  return figure;
}

export function addAudiencePortraits(H, C, guilds, seat, audience) {
  const booth = seat.pivot.getObjectByName('Social Outcomes ticket booth');
  const feet = booth.userData.top.children[0].children;
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.043, edgeWidth: 0.025, pxPerUnit: 86 };
  const readers = [
    [guilds.social.color, C.skin, 'Bookbinder in a beret'],
    [guilds.tools.color, mix(C.skin, C.timber, 0.54), 'Courier in a brimmed hat'],
    [C.gold, mix(C.skin, C.timber, 0.25), 'Baker in a flour cap'],
  ];
  const ticket = feet[0].children[0], spread = ticket.rotation.z;
  feet.forEach((foot, i) => foot.add(portrait(stock, C, i, ...readers[i])));
  // The outer ticket drives the pin. Gather the fan before turning its portrait to the lane.
  let lastFold, lastAngle;
  function turn(p) {
    if (p === lastFold && ticket.rotation.z === lastAngle) return;
    lastFold = p;
    lastAngle = ticket.rotation.z;
    const gathered = 1 - ticket.rotation.z / spread;
    const up = H.THREE.MathUtils.smoothstep(p, 0.55, 1);
    feet.forEach((foot, i) => {
      foot.rotation.y = Math.PI * up * H.THREE.MathUtils.smoothstep(gathered, 0.34 + i * 0.06, 0.97);
    });
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); turn(p); };
  return {
    flip(reduced) {
      const reading = audience.flip(reduced);
      turn(seat.p);
      return reading + ' The bookbinder visits three times, the courier twice and the baker once.';
    },
    step(dt) { audience.step(dt); turn(seat.p); },
  };
}
