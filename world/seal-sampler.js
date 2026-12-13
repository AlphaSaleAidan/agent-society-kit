import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

const turn = Math.PI * 2 / 3;
const proofs = [
  ['Blank', 'HOLD', 'The Clerk signs the practice letter. The second seal is still blank.'],
  ['Clerk', 'HOLD', 'Two impressions, both from the Clerk. The practice letter stays on the desk.'],
  ['Herald', 'SEND', 'The Clerk and the Herald each sign. The practice letter passes the two-seat test.'],
];

function letters(g, words, x, y, size, width) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(words, 0, 0, width * 100);
  g.restore();
}

export function addSealSampler(H, C, guilds, seat, lectern) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.045, pxPerUnit: 92 };
  const blue = guilds.sheriff.color, ink = mix(blue, C.ink, 0.62);
  const mount = new H.THREE.Group();
  mount.name = 'Two-seat seal sampler';
  mount.position.set(lectern.position.x, 0.04, 2.52);
  seat.group.add(mount);

  const wheelOutline = Array.from({ length: 72 }, (_, i) => {
    const a = Math.PI * i / 36, r = i % 3 === 0 ? 1.24 : 1.30;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const wheel = makeCard(wheelOutline, { ...stock, seed: 23511, folds: [], paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g, 0, 0, 1.18, 1.18), C.wall);
    proofs.forEach(([witness, verdict], i) => {
      const atSector = (g, draw) => {
        g.save();
        g.rotate(i * turn);
        draw();
        g.restore();
      };
      P.layer(g => atSector(g, () => D.rect(g, -0.55, 0.27, 1.10, 0.36, 0.07)),
        i === 2 ? C.greenB : ink);
      P.layer(g => atSector(g, () => letters(g, verdict, 0, 0.45, 30, 0.94)), C.path);
      P.layer(g => atSector(g, () => letters(g, witness, 0, 0.84, 34, 1.03)), ink);
    });
  } });
  wheel.name = 'Seal wheel';
  wheel.position.set(0.89, 1.41, 0.04);
  mount.add(wheel);

  // The thumb notch exposes the toothed rim. Only the top sector shows through the cut window.
  const window = [[0.26, 1.62], [1.52, 1.62], [1.52, 2.34], [1.39, 2.47], [0.39, 2.47], [0.26, 2.34]];
  const face = makeCard([[-2.20, 0], [2.20, 0], [2.20, 0.83], [1.93, 1.04],
    [1.93, 1.78], [2.20, 2.00], [2.20, 2.68], [2.02, 2.85], [-2.02, 2.85], [-2.20, 2.68]], {
    ...stock, seed: 23512, holes: [window], paint(P) {
      P.fill(blue);
      P.layer(g => D.rect(g, -2.05, 0.18, 1.98, 2.48, 0.10), C.plaza);
      P.layer(g => D.poly(g, [[-2.02, 2.43], [-1.06, 1.66], [-0.10, 2.43], [-0.10, 2.56], [-2.02, 2.56]]), C.wall);
      P.layer(g => D.ell(g, -1.06, 1.64, 0.49, 0.49), guilds.grader.color);
      P.layer(g => D.poly(g, [[-1.28, 1.36], [-1.19, 1.71], [-0.94, 1.94],
        [-0.80, 1.95], [-0.84, 1.72], [-1.04, 1.49]]), C.path);
      P.layer(g => {
        letters(g, 'Clerk', -1.06, 0.92, 41, 1.50);
        letters(g, 'FIRST SEAL', -1.06, 0.46, 22, 1.64);
      }, ink);
      P.layer(g => D.rect(g, 0.09, 1.49, 1.61, 1.12, 0.14), C.gold);
      P.layer(g => D.ell(g, 0.89, 1.41, 0.17, 0.17), ink);
      P.layer(g => D.ell(g, 0.89, 1.41, 0.11, 0.11), C.gold);
      P.layer(g => D.rect(g, 0.08, 0.23, 1.70, 0.76, 0.11), ink);
      P.layer(g => {
        letters(g, 'TURN SEAL', 0.93, 0.61, 26, 1.48);
        D.poly(g, [[1.71, 1.18], [1.87, 1.41], [1.71, 1.64]]);
      }, C.path);
    },
  });
  face.position.z = 0.103;
  mount.add(face);

  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => {
    follow(p);
    mount.rotation.x = -Math.PI / 2 + 0.52 * H.THREE.MathUtils.smoothstep(p, 0.35, 1);
  };
  figure.userData.follow(seat.p);
  const spring = new FlapSpring({ size: 0.30 });
  let index = 0, from = 0, to = 0;
  function pose() {
    wheel.rotation.z = from + (to - from) * spring.p;
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    flip(reduced) {
      index = (index + 1) % proofs.length;
      from = wheel.rotation.z;
      to -= turn;
      spring.reset(reduced ? 1 : 0).set(1);
      pose();
      return proofs[index][2];
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      pose();
    },
    reset() { index = from = to = 0; spring.reset(); pose(); },
  };
}
