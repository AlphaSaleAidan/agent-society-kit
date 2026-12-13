import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function caption(P, word, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(word, 0, 0, 176);
    g.restore();
  }, ink);
}

function bell(P, x, y, ink, trim) {
  P.layer(g => D.ell(g, x, y - 0.36, 0.14, 0.16), ink);
  P.layer(g => {
    g.save();
    g.translate(x, y);
    D.poly(g, [[-0.56,-0.30],[0.56,-0.30],[0.56,-0.19],[0.41,-0.06],
      [0.33,0.35],[0.18,0.47],[-0.18,0.47],[-0.33,0.35],[-0.41,-0.06],[-0.56,-0.19]]);
    g.restore();
  }, trim);
  P.layer(g => D.rect(g, x - 0.43, y - 0.19, 0.86, 0.09, 0.03), ink);
}

export function addBellFoldout(H, C, blue, seat) {
  const cloth = mix(blue, C.ink, 0.48);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.03, pxPerUnit: 100 };
  const mount = new H.THREE.Group();
  mount.name = 'Writer’s bellmaker foldout';
  mount.position.set(-2.76, 0.05, 2.44);
  seat.group.add(mount);

  const board = makeCard([[0,0],[2.30,0],[2.30,2.72],[2.10,2.92],[0,2.92]], {
    ...stock, seed: 11240, folds: ['bottom','top'], paint(P) {
      P.fill(cloth);
      P.layer(g => D.rect(g,0.09,0.09,2.08,2.67,0.08), C.path);
      caption(P,'Fit the pull',1.10,2.28,40,cloth);
      P.layer(g => D.rect(g,1.03,1.13,0.15,0.79,0.06), C.timber);
      P.layer(g => D.ell(g,1.10,1.08,0.41,0.42), C.gold);
      P.layer(g => D.ell(g,1.10,1.10,0.23,0.22), cloth);
      P.layer(g => D.rect(g,0.86,1.39,0.48,0.17,0.06), C.timber);
    },
  });
  mount.add(board);
  const brace = makeCard([[0.25,0],[1.97,0],[1.84,-2.92],[1.50,-2.92],
    [1.39,-2.58],[0.78,-2.58],[0.67,-2.92],[0.38,-2.92]], {
    ...stock, seed: 11242, folds: ['top'], paint(P) {
      P.fill(cloth);
      P.layer(g => D.rect(g,0.46,-2.35,1.30,1.92,0.06), blue);
      P.layer(g => D.rect(g,0.69,-0.85,0.82,0.20,0.04), C.gold);
    },
  });
  brace.position.set(0,2.92,-stock.thickness);
  board.add(brace);

  const leaf = makeCard([[0,0],[2.02,0],[2.16,0.15],[2.16,0.84],[2.36,0.99],
    [2.36,1.45],[2.16,1.61],[2.16,2.56],[1.95,2.77],[0,2.77]], {
    ...stock, seed: 11244, folds: ['left'], backRes: 1, paint(P) {
      P.fill(blue);
      P.layer(g => D.rect(g,0.13,0.13,1.93,2.49,0.08), C.path);
      P.layer(g => D.ell(g,1.09,1.80,0.68,0.68), cloth);
      bell(P,1.09,1.79,C.path,C.gold);
      caption(P,'One pull',1.08,0.85,45,cloth);
      caption(P,'One ring',1.08,0.42,41,cloth);
      P.layer(g => D.ell(g,2.22,1.21,0.09,0.09), C.gold);
    }, back(P) {
      P.fill(C.path);
      caption(P,'Hang the bell',-1.09,2.25,39,cloth);
      P.layer(g => D.rect(g,-1.83,1.88,1.48,0.15,0.04), C.timber);
      P.layer(g => D.rect(g,-1.17,1.55,0.16,0.40,0.04), cloth);
      bell(P,-1.09,1.19,cloth,C.gold);
    },
  });
  leaf.name = 'One pull, one ring';
  leaf.position.set(0,0.07,0.065);
  board.add(leaf);

  const spring = new FlapSpring({ size: 0.32 });
  let lastRise;
  function pose() {
    lastRise = seat.p;
    const rise = H.THREE.MathUtils.smoothstep(seat.p, 0, 1);
    const angle = 1.17 * rise;
    board.rotation.x = angle - Math.PI / 2;
    // The equal-length brace keeps both feet on the page through the rise.
    brace.rotation.x = Math.PI - 2 * angle;
    leaf.rotation.y = -2.76 * Math.max(0, spring.p) * rise;
  }
  pose();
  return {
    mount,
    flip(reduced) {
      const open = 1 - spring.target;
      if (reduced) spring.reset(open); else spring.set(open);
      pose();
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'Practice plan · Hang the bell. Fit the pull. Both tasks answer to the test on the cover.'
        : 'Bell test · Pull the cord once and listen for exactly one ring. Open the cover for the two tasks.';
    },
    step(dt) {
      const moving = !spring.atRest;
      if (moving) spring.step(dt);
      if (moving || lastRise !== seat.p) pose();
      if (moving) H.renderer.shadowMap.needsUpdate = true;
    },
    reset() { spring.reset(); pose(); H.renderer.shadowMap.needsUpdate = true; },
  };
}
