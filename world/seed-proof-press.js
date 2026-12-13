import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function words(P, text, x, y, size, ink, mirror = false) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(mirror ? -0.01 : 0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, ink);
}

// One cut for the inked form and its impression. Their common edge is the press hinge.
function invitation(P, center, mirror, ink, leaf, seed) {
  const hand = mirror ? -1 : 1;
  P.layer(g => {
    g.save();
    g.translate(center, 1.60);
    g.scale(hand, 1);
    D.poly(g, [[-0.10,-0.34],[0.04,-0.34],[0.13,0.04],[0.56,0.19],[0.68,0.56],
      [0.31,0.51],[0.05,0.22],[-0.22,0.39],[-0.56,0.37],[-0.42,0.08],[-0.03,-0.06]]);
    g.restore();
  }, leaf);
  P.layer(g => D.ell(g, center - hand * 0.12, 1.24, 0.22, 0.13, -hand * 0.36), seed);
  words(P, 'Seed swap', center, 0.77, 44, ink, mirror);
  words(P, 'Bring a seed', center, 0.34, 27, ink, mirror);
}

export function addSeedProofPress(H, C, rose, seat) {
  const ink = mix(rose, C.ink, 0.73);
  const stock = { paper: H.paper, thickness: 0.05, edgeWidth: 0.035, pxPerUnit: 72 };
  function drawers(P) {
    P.fill(rose);
    P.layer(g => D.rect(g, 0.09, 0.16, P.box.w - 0.18, 1.05, 0.08), ink);
    P.layer(g => D.rect(g, P.box.w * 0.25, 0.58, P.box.w * 0.5, 0.16, 0.06), C.gold);
  }
  const press = prismFold([[0,0],[4.2,0],[4.2,-2.1],[0,-2.1]], {
    ...stock, print: stock, seed: 6930, h: 1.38, paints: {
      wall: [P => {
        drawers(P);
        P.layer(g => D.rect(g, 0.30, 0.30, 3.6, 0.76, 0.09), C.path);
        words(P, 'Proof press', 2.10, 0.69, 52, ink);
      }, drawers, drawers, drawers],
      roof(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -1.96, 0.13, 3.92, 1.84, 0.1), rose);
        words(P, 'Draft for Posts', 0, 0.34, 37, C.path);
      },
    },
  });
  press.name = 'Seed swap proof press';
  press.position.x = 3.10;
  seat.pivot.add(press);

  const bed = makeCard([[-1.47,0],[1.47,0],[1.47,2.50],[1.18,2.50],[0.85,2.89],
    [-0.85,2.89],[-1.18,2.50],[-1.47,2.50]], {
    ...stock, seed: 6968, paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g, -1.34, 0.10, 2.68, 2.28, 0.05), C.path);
      invitation(P, 0, false, ink, C.greenB, C.gold);
      words(P, 'PROOF', 0, 2.63, 32, C.path);
    },
  });
  bed.name = 'Invitation proof';
  press.userData.top.add(bed);
  const width = 2.76;
  const platen = new H.THREE.Group();
  platen.name = 'Type plate';
  platen.position.set(width/2, 0, 0.115);
  bed.add(platen);

  const half = width/2;
  const lid = makeCard([[-half,0],[half,0],[half,2.40],[-half,2.40],[-half,1.54],
    [-half-0.36,1.44],[-half-0.36,0.96],[-half,0.86]], {
    ...stock, seed: 6970, folds: ['right'], paint(P) {
      P.fill(rose);
      P.layer(g => {
        for (const x of [-half+0.15, half-0.38]) D.rect(g, x, 0.07, 0.23, 2.26, 0.05);
      }, ink);
      P.layer(g => D.rect(g, -0.89, 0.49, 1.78, 1.42, 0.23), C.gold);
      P.layer(g => D.ell(g, 0, 1.47, 0.18, 0.18), ink);
      words(P, 'LIFT', 0, 0.94, 43, ink);
    },
  });
  lid.position.x = half;
  lid.rotation.y = Math.PI;
  platen.add(lid);
  const form = makeCard([[-1.30,0],[1.30,0],[1.30,2.27],[-1.30,2.27]], {
    ...stock, seed: 6972, paint(P) {
      P.fill(ink);
      invitation(P, 0, true, C.wall, C.wall, C.wall);
    },
  });
  form.position.set(half, 0, stock.thickness);
  platen.add(form);

  let progress = 0, target = 0;
  function pose(p) {
    press.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p, 0.55, 1);
    bed.rotation.x = -Math.PI/2 - press.userData.top.parent.rotation.x - 0.14*rise;
    platen.rotation.y = -Math.PI + 2.68*rise*H.THREE.MathUtils.smoothstep(progress, 0, 1);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { progress = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? '“Bring a seed.” The proof goes to Posts as a draft.' : 'The type meets the paper. Lift the handle for a proof.';
    },
    step(dt) {
      if (target === progress) return;
      progress += Math.sign(target-progress) * Math.min(Math.abs(target-progress), dt/0.56);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
