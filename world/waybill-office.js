import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(P, words, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, color);
}

export function addWaybillOffice(H, C, guilds, seat) {
  const brass = guilds.leader.color;
  const binding = mix(guilds.sheriff.color, C.ink, 0.27);
  const vermilion = guilds.grader.color;
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.045, edgeWidth: 0.028, pxPerUnit: 84 };
  const office = boxFold({ ...stock, print: stock, w: 3.96, d: 1.72, wallH: 2.18, roofH: 0.78,
    overhang: 0.10, seed: 9860, paints: {
      front(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -1.86, 0.25, 3.72, 1.73, 0.13), brass);
        P.layer(g => D.rect(g, -1.76, 0.34, 3.52, 1.55, 0.08), C.path);
        P.layer(g => {
          for (let i = 0; i < 5; i++) g.fillRect(-0.28, 0.40 + i * 0.31, 0.06, 0.18);
          D.rect(g, -1.55, 1.43, 0.99, 0.13, 0.05);
          D.rect(g, 0.08, 1.43, 1.40, 0.13, 0.05);
        }, vermilion);
        lettering(P, 'Leader', -1.03, 1.14, 34, C.ink);
        lettering(P, 'No. 17', -1.03, 0.67, 31, binding);
        lettering(P, 'Researcher', 0.76, 1.14, 31, C.ink);
        lettering(P, 'No. 17', 0.76, 0.67, 31, binding);
      },
      gable(P) {
        const x = P.box.x0 + P.box.w / 2;
        P.fill(brass);
        P.layer(g => D.rect(g, x - 0.61, 0.39, 1.22, 1.36, 0.13), binding);
        P.layer(g => D.poly(g, [[x-0.48,1.57],[x,1.13],[x+0.48,1.57]]), C.wall);
        P.layer(g => D.ell(g, x, 1.17, 0.15, 0.15), vermilion);
      },
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -1.86, 0.07, 3.72, 0.91, 0.16), brass);
        P.layer(g => D.rect(g, -1.76, 0.14, 3.52, 0.76, 0.11), C.plaza);
        lettering(P, 'Waybills', 0, 0.53, 57, C.ink);
      },
    },
  });
  office.name = 'Leader’s waybill office';
  office.position.set(2.85, 0, 0.20);
  seat.group.rotation.y = 0;
  seat.pivot.add(office);

  const quill = makeCard([[-1.37,0],[-0.98,0.66],[-0.94,1.08],[-0.56,1.62],
    [-0.56,1.38],[-0.24,1.90],[0.37,2.15],[1.08,2.18],[0.84,1.59],
    [0.49,1.40],[0.66,1.41],[0.31,1.01],[-0.34,0.78],[-0.19,0.76],
    [-0.67,0.55],[-0.85,0.54],[-1.22,0]], { ...stock, seed: 9871, folds: [], paint(P) {
    P.fill(vermilion);
    P.layer(g => D.poly(g, [[-0.83,0.72],[-0.28,1.70],[0.34,2.02],[0.88,2.07],[0.35,1.57]]), C.plaza);
    P.layer(g => D.poly(g, [[-1.32,0.02],[-0.89,0.74],[0.79,1.97],[-0.74,0.69],[-1.20,0.02]]), brass);
  } });
  quill.name = 'Waybill quill';
  office.userData.ridge.add(quill);

  const hatch = makeCard([[-0.99,0],[0.99,0],[0.99,1.34],[0.81,1.55],[-0.81,1.55],[-0.99,1.34]], {
    ...stock, seed: 9872, paint(P) {
      P.fill(binding);
      P.layer(g => D.poly(g, [[-0.89,1.40],[0.89,1.40],[0,0.78]]), C.wall);
      P.layer(g => D.ell(g, 0, 0.91, 0.24, 0.24), vermilion);
      P.layer(g => D.ell(g, -0.05, 0.96, 0.09, 0.09), brass);
      lettering(P, 'Tap to issue', 0, 0.37, 28, C.plaza);
    },
    back(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g, -0.82, 0.18, 1.64, 1.12, 0.12), brass);
      P.layer(g => D.poly(g, [[-0.15,0.30],[0.15,0.30],[0.15,0.77],[0.44,0.77],[0,1.19],[-0.44,0.77],[-0.15,0.77]]), binding);
    },
  });
  hatch.name = 'Issue hatch';
  hatch.position.set(0.76, 0.34, 0.085);
  office.add(hatch);
  const spring = new FlapSpring({ size: 0.32 });
  function pose(p) {
    hatch.rotation.x = spring.p * 1.43 * H.THREE.MathUtils.smoothstep(p, 0.42, 1);
  }
  seat.pivot.children[0].userData.follow = p => {
    office.userData.follow(p);
    pose(p);
  };
  seat.pivot.children[0].userData.follow(seat.p);
  return {
    flip(reduced) {
      const issue = 1 - spring.target;
      if (reduced) spring.reset(issue);
      else spring.set(issue);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return issue ? 'The Researcher gets practice brief No. 17. The matching stub stays with the Leader, who owns the order.'
        : 'The hatch closes. Tap to issue the practice brief again.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() { spring.reset(0); pose(seat.p); },
  };
}
