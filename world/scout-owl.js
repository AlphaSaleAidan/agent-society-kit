import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addScoutOwl(H, C, blue, seat, tower) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.027, pxPerUnit: 104 };
  const midnight = mix(blue, C.ink, 0.68);
  const head = makeCard([[-1.12,0.26],[-1.17,1.14],[-0.62,0.90],[-0.34,0.99],
    [0.34,0.99],[0.62,0.90],[1.17,1.14],[1.12,0.26],[0.69,0.04],[0.23,0.04],
    [0,-0.16],[-0.23,0.04],[-0.69,0.04]], {
    ...stock, seed: 16300, folds: [], back: 'mirror', paint(P) {
      P.fill(midnight);
      P.layer(g => {
        for (const side of [-1, 1]) D.ell(g, side * 0.50, 0.48, 0.48, 0.38, side * 0.16);
      }, C.wall);
      P.layer(g => {
        for (const side of [-1, 1]) D.ell(g, side * 0.48, 0.47, 0.23, 0.24);
      }, C.gold);
      P.layer(g => {
        for (const side of [-1, 1]) D.ell(g, side * 0.47, 0.47, 0.105, 0.15);
      }, midnight);
      P.layer(g => D.poly(g, [[-0.18,0.33],[0,0.42],[0.18,0.33],[0,-0.08]]), C.gold);
    },
  });
  head.name = 'Tool Scout owl';
  head.position.set(0, 2.13, 0.085);
  tower.add(head);

  // Each wing is scored at the outside jamb. Both free tips swing out into the street.
  const wings = [-1, 1].map((side, i) => {
    const inward = -side;
    const points = [[0,0.32],[0.18,0.14],[0.54,0.17],[0.80,0.02],[0.97,0.12],
      [1.25,0],[1.48,0.22],[1.48,1.73],[0.90,1.85],[0.38,1.78],[0,1.53]];
    const wing = makeCard(points.map(([x,y]) => [inward * x,y]), {
      ...stock, seed: 16302 + 2 * i, folds: [i ? 'right' : 'left'], backRes: 1,
      paint(P) {
        P.fill(midnight);
        P.layer(g => D.poly(g, [[0,1.52],[0.40,1.74],[1.42,1.68],[1.37,1.22],
          [1.03,0.93],[0.58,0.95],[0.23,1.12]].map(([x,y]) => [inward*x,y])), blue);
        P.layer(g => {
          for (let n = 0; n < 3; n++) {
            const x = 0.14 + n * 0.42, y = 0.38 - n * 0.055;
            D.poly(g, [[x,y+0.58],[x+0.18,y+0.70],[x+0.33,y+0.57],
              [x+0.29,y+0.22],[x+0.15,y]].map(([u,v]) => [inward*u,v]));
          }
        }, C.stone);
        P.layer(g => D.ell(g, inward*0.26, 1.42, 0.11, 0.11), C.gold);
      },
      back(P) {
        P.fill(blue);
        P.layer(g => D.poly(g, [[0.09,1.48],[0.43,1.66],[1.35,1.59],[1.34,0.38],
          [0.91,0.49],[0.39,0.94]].map(([x,y]) => [side*x,y])), midnight);
        P.layer(g => {
          for (let n = 0; n < 3; n++) {
            const x = 0.22 + 0.39 * n, y = 1.33 - 0.13 * n;
            D.poly(g, [[x,y],[x+0.22,y+0.12],[x+0.36,y-0.37],[x+0.21,y-0.27]]
              .map(([u,v]) => [side*u,v]));
          }
        }, C.gold);
      },
    });
    wing.name = i ? 'East owl shutter' : 'West owl shutter';
    wing.position.set(side * 1.50, 0.44, 0.16);
    tower.add(wing);
    return wing;
  });

  let previous;
  function sync(dial) {
    const raised = H.THREE.MathUtils.smoothstep(seat.p, 0.55, 1);
    const day = dial ? H.THREE.MathUtils.clamp(-dial.rotation.z / Math.PI, 0, 1) : 1;
    const angle = raised * day * 2.50;
    if (angle === previous) return;
    previous = angle;
    wings[0].rotation.y = -angle;
    wings[1].rotation.y = angle;
    H.renderer.shadowMap.needsUpdate = true;
  }
  return { tower, sync };
}
