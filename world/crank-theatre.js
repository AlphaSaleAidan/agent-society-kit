import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, text, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, ink);
}

export function addCrankTheatre(H, C, teal, seat) {
  const ink = mix(teal, C.ink, 0.72), sky = mix(teal, C.wall, 0.62);
  const stock = { paper: H.paper, thickness: 0.045, edgeWidth: 0.032, pxPerUnit: 72 };
  function caseWall(P) {
    P.fill(teal);
    P.layer(g => D.rect(g, 0.10, 0.10, P.box.w - 0.20, 0.94, 0.08), ink);
    P.layer(g => {
      for (const x of [0.28, P.box.w - 0.28]) D.ell(g, x, 0.58, 0.095, 0.095);
    }, C.gold);
  }
  const booth = prismFold([[0,0],[4.85,0],[4.85,-2.1],[0,-2.1]], {
    ...stock, print: stock, h: 1.16, seed: 7142, paints: {
      wall: [P => {
        caseWall(P);
        lettering(P, 'Motion proof', 2.425, 0.58, 51, C.path);
      }, caseWall, caseWall, caseWall],
      roof(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -2.26, 0.12, 4.52, 1.85, 0.12), teal);
        P.layer(g => D.rect(g, -1.29, 0.12, 2.58, 0.47, 0.11), C.path);
        lettering(P, 'Turn the crank', 0, 0.36, 29, ink);
      },
    },
  });
  booth.name = 'Studio crank theatre';
  booth.position.x = 3.35;
  seat.pivot.add(booth);

  const stage = makeCard([[-2.27,0],[2.27,0],[2.27,2.66],[2.04,2.88],[1.21,2.88],
    [0.84,3.14],[-0.84,3.14],[-1.21,2.88],[-2.04,2.88],[-2.27,2.66]], {
    ...stock, seed: 7151, folds: ['bottom'], paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g, -2.07, 0.23, 4.14, 2.43, 0.18), C.gold);
      P.layer(g => D.rect(g, -1.94, 0.36, 3.88, 2.17, 0.10), sky);
      P.layer(g => D.ell(g, 1.40, 2.04, 0.27, 0.27), C.path);
      P.layer(g => D.poly(g, [[-1.92,0.38],[-1.92,0.68],[-0.85,0.90],[0.12,0.65],
        [0.89,0.96],[1.92,0.72],[1.92,0.38]]), teal);
      P.layer(g => D.rect(g, -1.81, 0.36, 0.91, 1.08, 0.04), C.wall);
      P.layer(g => {
        D.poly(g, [[-1.93,1.36],[-1.40,1.85],[-0.77,1.36]]);
        D.ell(g, -1.31, 1.12, 0.20, 0.22);
        D.rect(g, -1.40, 0.85, 0.69, 0.12, 0.03);
      }, ink);
      lettering(P, 'DOVE STUDY', 0, 2.87, 29, C.path);
    },
  });
  booth.userData.top.add(stage);
  stage.position.z = -0.35;

  // Both ends of the brass lever share one pin. The dove stays level on its own rivet.
  const lever = makeCard([[-1.22,0.43],[-1.10,0.68],[0.08,0.10],[0.69,-0.22],
    [0.76,-0.39],[0.60,-0.52],[-0.04,-0.13]], {
    ...stock, seed: 7152, paint(P) {
      P.fill(C.gold);
      P.layer(g => D.ell(g, 0, 0, 0.13, 0.13), ink);
      P.layer(g => D.ell(g, 0.62, -0.35, 0.12, 0.10), C.timber);
    },
  });
  lever.name = 'Flight crank';
  stage.add(lever);
  lever.position.set(0.06, 0.57, 0.075);

  const dove = makeCard([[-0.65,0.20],[-0.20,0.09],[0.01,0.21],[0.11,0.38],
    [0.32,0.40],[0.44,0.24],[0.60,0.18],[0.42,0.12],[0.24,-0.04],
    [-0.04,-0.15],[-0.30,-0.10]], {
    ...stock, seed: 7153, paint(P) {
      P.fill(C.path);
      P.layer(g => D.poly(g, [[0.38,0.25],[0.61,0.18],[0.39,0.12]]), C.gold);
      P.layer(g => D.ell(g, 0.29, 0.28, 0.045, 0.045), ink);
    },
  });
  dove.position.set(-1.08, 0.57, 0.065);
  lever.add(dove);
  const wing = makeCard([[-0.11,-0.07],[0.11,0.03],[-0.01,0.30],[-0.26,0.59],
    [-0.51,0.69],[-0.42,0.40],[-0.48,0.42],[-0.34,0.17]], {
    ...stock, seed: 7154, paint(P) {
      P.fill(C.gold);
      P.layer(g => D.poly(g, [[-0.45,0.61],[-0.14,0.36],[0.03,0.08],[-0.15,0.16]]), C.wall);
      P.layer(g => D.ell(g, -0.04, 0.02, 0.055, 0.055), ink);
    },
  });
  dove.add(wing);
  wing.position.set(-0.05, 0.02, 0.056);

  let target = 0, progress = 0;
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    booth.userData.follow(p);
    const rise = smooth(p, 0.52, 0.98);
    stage.rotation.x = -Math.PI / 2 - booth.userData.top.parent.rotation.x - 0.16 * rise;
    const flight = smooth(progress, 0, 1);
    lever.rotation.z = -1.86 * flight;
    dove.rotation.z = -lever.rotation.z;
    wing.rotation.z = 0.95 * (1 - flight) + 0.35 * Math.sin(4 * Math.PI * flight);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { progress = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'The approved still becomes a motion proof. The dove clears the sill.'
        : 'Back to the approved still. The dove rests on the sill.';
    },
    step(dt) {
      if (progress === target) return;
      progress += Math.sign(target - progress) * Math.min(dt / 0.82, Math.abs(target - progress));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
