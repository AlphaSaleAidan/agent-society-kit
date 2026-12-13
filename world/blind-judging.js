import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function letter(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = `bold ${size}px Georgia, serif`;
    g.textAlign = 'center';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addBlindJudging(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.05, edgeWidth: 0.035, pxPerUnit: 76 };
  const binding = mix(red, C.ink, 0.58);
  function cloth(P) {
    P.fill(red);
    P.layer(g => g.fillRect(0, 0.12, P.box.w, 0.16), binding);
    P.layer(g => g.fillRect(0, 1.1, P.box.w, 0.09), C.gold);
  }
  const casework = prismFold([[0, 0], [5.4, 0], [5.4, -2.5], [0, -2.5]], {
    ...stock, print: stock, seed: 3410, h: 1.3,
    paints: {
      wall: [P => {
        cloth(P);
        P.layer(g => D.rect(g, 0.45, 0.33, 4.5, 0.7, 0.12), C.wall);
        letter(P, 'Blind judging', 2.7, 0.48, 53, binding);
      }, cloth, cloth, cloth],
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -2.55, 0.14, 5.1, 2.2, 0.12), C.stone);
        P.layer(g => {
          for (const x of [-1.27, 1.27]) D.rect(g, x - 1.19, 1.4, 2.38, 0.4, 0.08);
        }, C.timber);
      },
    },
  });
  seat.group.rotation.y = 0;
  casework.position.x = 3.6;
  seat.pivot.add(casework);
  const rack = new H.THREE.Group();
  rack.position.set(0, 0.04, -0.35);
  casework.userData.top.add(rack);

  for (const [i, entry] of ['A', 'B'].entries()) {
    const slip = makeCard([[-1.18, 0], [1.18, 0], [1.18, 2.62], [0.95, 2.9],
      [-0.95, 2.9], [-1.18, 2.62]], {
      ...stock, seed: 3430 + i, paint(P) {
        P.fill(C.wall);
        P.layer(g => D.rect(g, -1.03, 1.05, 2.06, 0.95, 0.08), binding);
        P.layer(g => {
          for (const x of [-0.96, 0.57]) g.fillRect(x, 1.12, 0.38, 0.41);
        }, C.stone);
        P.layer(g => g.fillRect(-0.94, 1.53, i ? 1.88 : 1.28, 0.19), C.gold);
        letter(P, entry, 0, 2.13, 76, binding);
        if (i) {
          P.layer(g => D.poly(g, [[-0.94, 0.53], [-0.52, 0.53], [-0.48, 0.10],
            [-0.70, 0.23], [-0.94, 0.10]]), red);
          P.layer(g => D.ell(g, -0.73, 0.54, 0.25, 0.25), C.gold);
        }
        letter(P, i ? 'Spans' : 'Short', i ? 0.27 : 0, 0.46, 47, binding);
      },
    });
    slip.position.x = i ? 1.27 : -1.27;
    rack.add(slip);
  }
  const lip = makeCard([[-2.54, 0], [2.54, 0], [2.54, 1.02], [1.98, 1.02],
    [1.8, 0.86], [-1.8, 0.86], [-1.98, 1.02], [-2.54, 1.02]], {
    ...stock, seed: 3432, folds: ['bottom'], paint(P) {
      P.fill(red);
      P.layer(g => D.rect(g, -1.98, 0.15, 3.96, 0.59, 0.12), binding);
      letter(P, 'Tap for verdict', 0, 0.28, 42, C.path);
    },
  });
  lip.position.z = 0.09;
  rack.add(lip);

  let turn = 0, target = 0;
  function follow(p) {
    casework.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.46, 0.98);
    rack.rotation.x = -Math.PI / 2 + open * 1.36;
    lip.rotation.x = open * turn * 1.70;
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { turn = target; follow(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Entry B reaches both banks and moves on.' : 'Which bridge reaches both banks?';
    },
    step(dt) {
      if (turn === target) return;
      turn = H.THREE.MathUtils.damp(turn, target, 12, dt);
      if (Math.abs(target - turn) < 0.002) turn = target;
      follow(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
