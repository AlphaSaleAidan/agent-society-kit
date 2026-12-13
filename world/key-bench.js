import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(P, words, x, y, size, ink) {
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

export function addKeyBench(H, C, red, seat) {
  const stock = { paper: H.paper, thickness: 0.052, edgeWidth: 0.028, pxPerUnit: 76 };
  const wine = mix(red, C.ink, 0.64);
  const bench = platform({ ...stock, print: stock, seed: 7820, w: 5.2, h: 1.15, d: 2.65,
    facePts: [[-2.6,0],[-2.05,0],[-1.85,0.25],[1.85,0.25],[2.05,0],[2.6,0],[2.6,1.15],[-2.6,1.15]],
    paints: {
      face(P) {
        P.fill(wine);
        P.layer(g => D.rect(g, -2.29, 0.34, 4.58, 0.64, 0.14), C.wall);
        lettering(P, 'Harness key cutter', 0, 0.67, 43, wine);
        P.layer(g => { for (const x of [-2.43, 2.43]) D.ell(g, x, 0.69, 0.09, 0.09); }, C.gold);
      },
      deck(P) {
        P.fill(red);
        for (const [x, name] of [[-1.24, 'Current'], [1.24, 'Branch']]) {
          P.layer(g => D.rect(g, x-1.13, 0.14, 2.26, 2.36, 0.14), wine);
          P.layer(g => D.rect(g, x-1.01, 0.22, 2.02, 0.76, 0.09), C.path);
          lettering(P, name, x, 0.61, 46, wine);
          P.layer(g => g.fillRect(x-0.76, 1.93, 1.52, 0.18), C.gold);
        }
      },
      support(P) {
        P.fill(wine);
        P.layer(g => g.fillRect(-2.34, -0.85, 4.68, 0.38), red);
        P.layer(g => g.fillRect(-2.34, -0.56, 4.68, 0.10), C.gold);
      },
    },
  });
  bench.name = 'Harness key cutter';
  bench.position.x = 3.25;
  seat.pivot.add(bench);

  const keyOutline = [[-0.88,2.77],[-0.56,2.43],[-0.33,2.43],[-0.33,0],[0.34,0],[0.34,0.22],
    [0.95,0.22],[0.95,0.66],[0.34,0.66],[0.34,1.50],[0.83,1.50],[0.83,1.92],
    [0.34,1.92],[0.34,2.43],[0.56,2.43],[0.88,2.77],[0.88,3.37],[0.53,3.75],[-0.53,3.75],[-0.88,3.37]];
  const eye = [[-0.41,2.96],[-0.27,2.83],[0.27,2.83],[0.41,2.96],[0.41,3.24],
    [0.27,3.38],[-0.27,3.38],[-0.41,3.24]];
  const keys = ['Current', 'Branch'].map((name, i) => {
    const key = makeCard(keyOutline, { ...stock, seed: 7830+i, holes: [eye], back: 'mirror', paint(P) {
      P.fill(i ? red : C.gold);
      P.layer(g => D.poly(g, [[-0.79,3.34],[-0.49,3.65],[0.49,3.65],[0.79,3.34],
        [0.62,3.26],[0.40,3.49],[-0.40,3.49],[-0.62,3.26]]), C.wall);
      P.layer(g => g.fillRect(-0.29, 0.1, 0.16, 2.38), wine);
      P.layer(g => D.rect(g, -0.44, 2.27, 0.89, 0.24, 0.04), wine);
      P.layer(g => {
        g.fillRect(0.35, 0.48, 0.58, 0.12);
        g.fillRect(0.35, 1.74, 0.46, 0.12);
      }, C.plaza);
    } });
    key.name = name + ' harness key';
    key.position.set(i ? 1.24 : -1.24, 0.055, -1.97);
    bench.userData.deck.add(key);
    return key;
  });
  const tooth = makeCard([[0,0],[0.45,0],[0.62,0.13],[0.62,0.49],[0,0.49]], {
    ...stock, seed: 7832, folds: ['left'], back: 'mirror', paint(P) {
      P.fill(C.gold);
      P.layer(g => D.poly(g, [[0.07,0.15],[0.31,0.15],[0.48,0.32],[0.24,0.32]]), wine);
    },
  });
  tooth.name = 'Branch routing tooth';
  tooth.position.set(0.33, 0.83, -stock.thickness);
  keys[1].add(tooth);

  function unfold(p) {
    bench.userData.follow(p);
    keys.forEach((key, i) => {
      key.rotation.x = -Math.PI / 2 * (1 - H.THREE.MathUtils.smoothstep(p, 0.15+i*0.08, 0.88+i*0.08));
    });
  }
  seat.pivot.children[0].userData.follow = unfold;
  unfold(seat.p);

  const crease = new FlapSpring({ size: 0.18 });
  function setTooth() {
    tooth.rotation.y = Math.PI * (1 - crease.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  setTooth();
  return {
    flip(reduced) {
      const next = 1 - crease.target;
      if (reduced) crease.reset(next);
      else crease.set(next);
      setTooth();
      return next ? 'The trial key gains a routing tooth. The Examiner can now test this branch.'
        : 'The two keys match again. Tap to change the branch.';
    },
    step(dt) {
      if (crease.atRest) return;
      crease.step(dt);
      setTooth();
    },
  };
}
