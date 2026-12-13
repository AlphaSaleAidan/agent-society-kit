import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(P, words, x, y, size, width, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0, width * 100);
    g.restore();
  }, ink);
}

export function addTownBirds(H, C, clay, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.042, edgeWidth: 0.028, pxPerUnit: 92 };
  const ink = mix(clay, C.ink, 0.77);
  const cloth = mix(C.greenB, C.ink, 0.40);
  const feet = [[-2.65,0],[-2.10,0],[-1.95,0.34],[1.95,0.34],[2.10,0],[2.65,0],[2.65,1.42],[-2.65,1.42]];
  const stand = platform({ ...stock, print: stock, seed: 15800, w: 5.3, d: 3.16, h: 1.42, facePts: feet,
    paints: {
      face(P) {
        P.fill(clay);
        P.layer(g => D.rect(g, -2.30, 0.45, 4.60, 0.82, 0.14), ink);
        type(P, 'Reading table', 0, 0.86, 52, 3.55, C.path);
        P.layer(g => { for (const x of [-2.05, 2.05]) D.ell(g, x, 0.87, 0.10, 0.10); }, C.gold);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -2.54, 0.08, 5.08, 2.99, 0.14), cloth);
        P.layer(g => D.rect(g, -2.38, 0.20, 4.76, 2.76, 0.12), C.stone);
        P.layer(g => D.rect(g, -2.29, 0.29, 4.58, 2.58, 0.09), cloth);
        type(P, 'Open the book', -1.19, 1.55, 32, 1.93, C.path);
      },
      support(P) {
        P.fill(ink);
        P.layer(g => g.fillRect(-2.37, -0.71, 4.74, 0.23), clay);
      },
    },
  });
  stand.name = 'Town Birds reading table';
  stand.position.set(-3.9, 0, 0);
  seat.pivot.add(stand);

  const leaf = [[0,0],[2.21,0],[2.42,0.21],[2.42,2.63],[2.21,2.84],[0,2.84]];
  const page = makeCard(leaf, { ...stock, seed: 15810, folds: ['left'], paint(P) {
    P.fill(C.wall);
    P.layer(g => D.rect(g, 0.16, 0.13, 2.08, 2.54, 0.11), C.stone);
    P.layer(g => D.ell(g, 1.20, 1.68, 0.89, 0.89), cloth);
    P.layer(g => D.poly(g, [[0.22,0.55],[0.49,0.83],[0.71,0.67],[1.08,1.06],[1.59,0.66],[1.89,0.99],[2.21,0.60],[2.21,0.43],[0.22,0.43]]), clay);
    P.layer(g => g.fillRect(0.23, 0.31, 1.97, 0.12), ink);
  } });
  page.position.set(0, stock.thickness, -0.15);
  page.rotation.x = -Math.PI / 2;
  stand.userData.deck.add(page);

  const cover = makeCard(leaf, { ...stock, folds: ['left'], seed: 15812, paint(P) {
    P.fill(clay);
    P.layer(g => g.fillRect(0, 0, 0.22, 2.84), ink);
    P.layer(g => D.rect(g, 0.34, 0.17, 1.89, 2.49, 0.12), C.gold);
    P.layer(g => D.rect(g, 0.42, 0.26, 1.73, 2.31, 0.08), ink);
    P.layer(g => D.poly(g, [[0.69,1.52],[0.77,1.89],[1.12,2.24],[1.82,2.38],[1.62,1.94],[1.33,1.85],[1.46,1.83],[1.17,1.58],[0.88,1.58],[0.68,1.35],[0.60,1.40]]), C.gold);
    type(P, 'Town', 1.29, 1.13, 48, 1.48, C.wall);
    type(P, 'Birds', 1.29, 0.66, 50, 1.48, C.wall);
  } });
  cover.name = 'Town Birds cover';
  cover.position.z = 0.21;
  page.add(cover);

  const plate = makeCard([[0.16,0],[2.16,0],[2.16,2.58],[0.16,2.58],[0,2.42],[0,0.16]], {
    ...stock, seed: 15813, folds: [], paint(P) {
      P.fill(C.path);
      P.layer(g => g.fillRect(0.06, 2.36, 2.03, 0.13), clay);
      type(P, 'Plaza dove', 1.07, 1.85, 43, 2.03, ink);
      P.layer(g => {
        for (const a of [-0.64, 0, 0.64]) {
          g.save(); g.translate(1.06, 0.80); g.rotate(a);
          D.poly(g, [[0,0],[-0.14,0.39],[-0.10,0.68],[0.10,0.68],[0.14,0.39]]);
          g.restore();
        }
      }, cloth);
      type(P, 'Fan tail', 1.07, 0.40, 32, 1.87, ink);
    },
  });
  plate.rotation.y = Math.PI;
  plate.position.set(2.29, 0.13, -stock.thickness);
  cover.add(plate);

  const bird = makeCard([[-0.27,0],[0.32,0],[0.31,0.23],[0.63,0.44],[0.78,0.71],[0.76,0.90],
    [1.04,1.01],[0.78,1.10],[0.68,1.30],[0.46,1.37],[0.28,1.30],[0.17,1.07],[-0.11,0.87],
    [-0.74,1.26],[-0.94,1.20],[-0.83,0.96],[-1.03,0.99],[-1.05,0.80],[-0.85,0.65],
    [-1.02,0.66],[-0.96,0.47],[-0.73,0.40],[-0.42,0.43],[-0.26,0.26]], {
    ...stock, seed: 15814, back: 'mirror', paint(P) {
      P.fill(C.cloud);
      P.layer(g => D.poly(g, [[-0.89,1.12],[-0.74,1.14],[-0.26,0.75],[-0.71,0.91]]), C.stone);
      P.layer(g => D.poly(g, [[-0.94,0.85],[-0.75,0.84],[-0.26,0.65],[-0.71,0.70]]), C.stone);
      P.layer(g => D.poly(g, [[0.23,0.98],[0.47,0.86],[0.74,0.94],[0.72,0.83],[0.46,0.73],[0.16,0.86]]), cloth);
      P.layer(g => D.poly(g, [[0.76,0.91],[1.04,1.01],[0.76,1.10]]), C.gold);
      P.layer(g => D.ell(g, 0.60, 1.14, 0.073, 0.073), ink);
      P.layer(g => g.fillRect(-0.28, 0, 0.62, 0.19), clay);
    },
  });
  bird.name = 'Plaza dove';
  bird.position.set(1.23, 0.75, 0.054);
  page.add(bird);

  const wing = makeCard([[-0.46,0], [0.34,0], [0.41,0.21], [0.27,0.51], [0.03,0.69],
    [-0.18,0.95],[-0.35,0.91],[-0.32,0.69],[-0.52,0.80],[-0.59,0.68],[-0.48,0.48],[-0.67,0.53],[-0.69,0.39]], {
    ...stock, seed: 15816, back: 'mirror', paint(P) {
      P.fill(C.wall);
      P.layer(g => D.poly(g, [[-0.55,0.44],[-0.25,0.51],[-0.27,0.64],[0.20,0.30],[0.27,0.14],[-0.05,0.18]]), C.stone);
      P.layer(g => D.ell(g, 0.10, 0.17, 0.17, 0.10), C.cloud);
    },
  });
  wing.position.set(0, 0.50, 0.05);
  bird.add(wing);

  const spring = new FlapSpring({ size: 0.32 });
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose() {
    const turn = Math.max(0, Math.min(1.015, spring.p)) * smooth(seat.p, 0.60, 0.98);
    cover.rotation.y = -3.07 * turn;
    // The cover clears the gutter before the dove lifts; the wing packs first on closing.
    bird.rotation.x = 1.39 * smooth(turn, 0.35, 0.92);
    wing.rotation.x = 0.36 * smooth(turn, 0.65, 1);
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); stand.userData.follow(p); pose(); };
  figure.userData.follow(seat.p);
  return {
    stand,
    flip(reduced) {
      const open = !spring.target;
      if (reduced) spring.reset(Number(open)); else spring.set(Number(open));
      pose();
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'Town Birds opens to the plaza dove. Count the three feathers in its fan tail.'
        : 'The dove folds between the covers of Town Birds.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      pose();
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() { spring.reset(0); pose(); H.renderer.shadowMap.needsUpdate = true; },
  };
}
