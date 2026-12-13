import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function label(P, word, x, y, size, colour, turn = 0) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(word, 0, 0);
    g.restore();
  }, colour);
}

function windowCut(x, y) {
  return [[-1.23,-0.24],[-1.14,-0.33],[1.14,-0.33],[1.23,-0.24],
    [1.23,0.24],[1.14,0.33],[-1.14,0.33],[-1.23,0.24]].map(([dx, dy]) => [x + dx, y + dy]);
}

export function addRankSight(H, C, plum, seat, file) {
  const earlier = file.getObjectByName('2 DEC'), later = file.getObjectByName('5 DEC');
  const dark = mix(plum, C.ink, 0.62);
  const sight = makeCard([[-2.66,0],[2.66,0],[2.66,0.14],[2.82,0.28],[2.82,2.18],
    [2.64,2.38],[0.46,2.38],[0.29,2.50],[-0.29,2.50],[-0.46,2.38],[-2.64,2.38],
    [-2.82,2.18],[-2.82,0.28],[-2.66,0.14]], {
    ...H.cardOpts(seat.x, seat.z), thickness: 0.035, edgeWidth: 0.025, pxPerUnit: 90,
    backRes: 1, seed: 14932, holes: [windowCut(earlier.position.x, 0.54), windowCut(later.position.x, 1.98)],
    paint(P) {
      P.fill(plum);
      P.layer(g => {
        D.rect(g, -2.77, 0.10, 2.68, 0.88, 0.13);
        D.rect(g, 0.09, 1.54, 2.68, 0.84, 0.13);
        D.poly(g, [[-0.55,0.67],[-0.32,0.63],[0.51,1.77],[0.30,1.93]]);
      }, C.gold);
      P.layer(g => D.rect(g, -2.59, 1.14, 2.15, 1.02, 0.10), dark);
      label(P, 'BINDERY', -1.52, 1.82, 37, C.path);
      label(P, '+2 places', -1.52, 1.39, 38, C.gold);
      P.layer(g => D.rect(g, 0.67, 0.31, 1.97, 0.59, 0.22), C.path);
      label(P, 'See all', 1.65, 0.61, 37, dark);
      P.layer(g => D.ell(g, 0, 2.34, 0.09, 0.09), C.gold);
    },
    back(P) {
      P.fill(C.wall);
      P.layer(g => {
        D.rect(g, 0.09, 0.10, 2.68, 0.88, 0.13);
        D.rect(g, -2.77, 1.54, 2.68, 0.84, 0.13);
      }, C.gold);
      P.layer(g => D.rect(g, 0.27, 1.21, 2.36, 0.85, 0.14), dark);
      label(P, 'Compare', 1.45, 1.64, 44, C.path, Math.PI);
      P.layer(g => {
        for (const x of [-2.44, -2.18, -1.92]) D.rect(g, x, 0.32, 0.13, 0.64, 0.05);
      }, plum);
    },
  });
  sight.name = 'Bindery rank comparison sight';
  sight.position.set(-earlier.position.x, 0, 0.075);
  earlier.add(sight);

  const spring = new FlapSpring({ size: 0.34 });
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  function pose(p) {
    // Stay against the slips while the file folds. The free edge lowers onto the front apron.
    sight.rotation.x = (1.48 - earlier.rotation.x) * H.THREE.MathUtils.clamp(spring.p, 0, 1)
      * H.THREE.MathUtils.smoothstep(p, 0.65, 1);
  }
  figure.userData.follow = p => { follow(p); pose(p); };
  function refresh() { pose(seat.p); H.renderer.shadowMap.needsUpdate = true; }
  return {
    flip(reduced) {
      const lower = 1 - spring.target;
      if (reduced) spring.reset(lower);
      else spring.set(lower);
      refresh();
      return lower ? 'Sample search for “book repair”. Both lists are open. Tap the file to compare Bindery.'
        : 'Bindery moves up two places for “book repair”, from third on 2 Dec to first on 5 Dec.';
    },
    step(dt) { if (!spring.atRest) { spring.step(dt); refresh(); } },
    reset() { spring.reset(0); refresh(); },
  };
}
