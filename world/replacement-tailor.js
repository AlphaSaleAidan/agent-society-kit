import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addReplacementTailor(H, C, guilds, seat) {
  const blue = guilds.sheriff.color, red = guilds.grader.color;
  const binding = mix(blue, C.ink, 0.5);
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 80 };
  function type(P, words, x, y, size, ink) {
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

  const bench = prismFold([[0, 0], [4.6, 0], [4.6, -1.8], [0, -1.8]], {
    ...stock, print: stock, seed: 9720, h: 1.45,
    paints: {
      wall(P) {
        const w = P.box.w;
        P.fill(blue);
        P.layer(g => D.rect(g, 0.12, 0.15, w - 0.24, 1.08, 0.12), binding);
        P.layer(g => g.fillRect(0, 1.24, w, 0.21), C.timber);
        if (w > 3) type(P, 'Pattern room', w / 2 + 0.82, 0.69, 31, C.plaza);
        else P.layer(g => D.ell(g, w / 2, 0.72, 0.20, 0.11), C.gold);
      },
      roof(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -2.20, 0.43, 4.40, 1.24, 0.16), binding);
        P.layer(g => g.fillRect(-2.26, 0.08, 4.52, 0.23), C.plaza);
        P.layer(g => {
          for (let i = 0; i < 17; i++) g.fillRect(-2.11 + i * 0.26, 0.08, 0.05, i % 4 ? 0.09 : 0.18);
        }, C.ink);
      },
    },
  });
  bench.name = 'Replacement tailor';
  bench.position.x = 3.16;
  seat.group.rotation.y = 0;
  seat.pivot.add(bench);

  const arm = makeCard([[-1.86,0], [1.87,0], [1.79,0.24], [1.39,0.37], [1.39,1.74],
    [1.18,1.97], [0.84,2.03], [0.84,2.26], [0.54,2.26], [0.54,2.03], [-1.33,1.88],
    [-1.59,1.69], [-1.59,1.18], [-1.43,1.08], [-1.43,0.46], [-1.62,0.46],
    [-1.62,0.33], [-1.21,0.33], [-1.21,1.12], [-1.03,1.23], [-0.96,1.45],
    [-0.13,1.46], [0.16,1.23], [0.28,0.56], [0.09,0.31], [-1.66,0.24]], {
    ...stock, seed: 9729, paint(P) {
      P.fill(blue);
      P.layer(g => D.poly(g,[[-1.5,1.60],[-1.29,1.78],[0.72,1.93],[0.56,1.72],[-1.17,1.57]]), C.gold);
      P.layer(g => D.rect(g, -1.45, 0.07, 2.90, 0.10, 0.04), C.wall);
      P.layer(g => g.fillRect(-1.41, 0.49, 0.12, 0.60), C.stone);
      P.layer(g => {
        for (const x of [-0.87,-0.53,-0.19]) D.ell(g,x,1.66 + x * 0.08,0.08,0.07);
      }, C.plaza);
    },
  });
  arm.position.z = -0.12;
  bench.userData.top.add(arm);

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const holes = Array.from({ length: 5 }, (_, i) => {
    const a = i * 2 * Math.PI / 5;
    return circle(0.39 * Math.cos(a), 0.39 * Math.sin(a), 0.17, 12);
  });
  const wheel = makeCard(circle(0, 0, 0.69, 40), { ...stock, holes, folds: [], seed: 9730, paint(P) {
    P.fill(binding);
    P.layer(g => D.ell(g,0,0,0.63,0.63), C.gold);
    P.layer(g => D.ell(g,0,0,0.51,0.51), blue);
    P.layer(g => D.ell(g,0,0,0.18,0.18), C.plaza);
    P.layer(g => D.ell(g,0.54,0.12,0.11,0.11), red);
  } });
  wheel.position.set(1.04,1.47,0.09);
  arm.add(wheel);

  const swatch = makeCard([[-0.83,0],[0.83,0],[0.83,-0.86],[0.60,-1.07],
    [0.39,-0.96],[0.11,-1.09],[-0.15,-0.97],[-0.47,-1.09],[-0.83,-0.92]], {
    ...stock, seed: 9731, folds: ['top'], paint(P) {
      P.fill(C.wall);
      P.layer(g => g.fillRect(-0.80,-0.20,1.60,0.12), C.gold);
      for (const x of [-0.40,0.40]) {
        P.layer(g => D.poly(g,[[x-0.31,-0.31],[x+0.31,-0.31],[x+0.27,-0.71],[x,-0.86],[x-0.27,-0.71]]), blue);
        P.layer(g => D.ell(g,x,-0.55,0.17,0.17), C.gold);
      }
    },
  });
  swatch.position.set(-1.16,1.43,0.10);
  bench.add(swatch);
  const pattern = makeCard([[-0.37,0],[0.37,0],[0.37,-0.68],[0.20,-0.82],[-0.37,-0.82]], {
    ...stock, seed: 9732, folds: ['top'], paint(P) {
      P.fill(red);
      P.layer(g => D.rect(g,-0.29,-0.66,0.58,0.56,0.09), C.plaza);
      P.layer(g => D.poly(g,[[-0.21,-0.42],[0.18,-0.20],[0.23,-0.32],[-0.16,-0.54]]), red);
    },
  });
  pattern.position.set(0.40,-0.23,0.075);
  swatch.add(pattern);

  const stitch = new FlapSpring({ size: 0.42 });
  let fitted = false;
  function pose(p) {
    bench.userData.follow(p);
    arm.rotation.x = -Math.PI / 2 - bench.userData.top.parent.rotation.x;
    wheel.rotation.z = -Math.PI * stitch.p;
    pattern.rotation.x = -2.45 * stitch.p * H.THREE.MathUtils.smoothstep(p, 0.45, 1);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      fitted = !fitted;
      if (reduced) stitch.reset(Number(fitted));
      else stitch.set(Number(fitted));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return fitted
        ? 'Practice fitting. The replacement waits for both seals before sending. A repeat arrest sends the seat itself back for rework.'
        : 'Practice charge. One seat sent alone. Turn the handwheel to fit its replacement for the two-seat rule.';
    },
    step(dt) {
      if (stitch.atRest) return;
      stitch.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
