import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = `bold ${size}px Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addScoreRibbons(H, C, red, seat) {
  const binding = mix(red, C.ink, 0.60);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 76 };
  const stand = boxFold({ ...stock, seed: 4710, w: 5.8, d: 1.95, wallH: 3.35, roofH: 0.84,
    paints: {
      front(P) {
        P.fill(binding);
        P.layer(g => {
          for (const y of [0.18, 2.88]) g.fillRect(-2.9, y, 5.8, 0.26);
        }, C.timber);
        P.layer(g => {
          for (const x of [-2.73, 2.73]) D.ell(g, x, 3.02, 0.10, 0.10);
        }, C.gold);
      },
      gable(P) {
        P.fill(red);
        const { x0, w } = P.box;
        P.layer(g => D.poly(g, [[x0, 0.40], [x0 + w, 2.84], [x0 + w, 3.18], [x0, 0.74]]), binding);
        P.layer(g => g.fillRect(x0, 0.18, w, 0.16), C.gold);
      },
      roof(P) {
        P.fill(red);
        P.layer(g => g.fillRect(-3.1, 0.04, 6.2, 1.08), binding);
        lettering(P, 'SAMPLE  ·  BRIDGE TRIALS', 0, 0.58, 40, C.path);
      },
    },
  });
  stand.name = 'Guild ribbon stand';
  stand.position.x = 3.65;
  seat.pivot.add(stand);

  const crest = Array.from({ length: 32 }, (_, i) => {
    const angle = i * Math.PI / 16, r = i % 2 ? 0.55 : 0.66;
    return [r * Math.cos(angle), 0.56 + r * Math.sin(angle)];
  });
  const rosette = makeCard(crest, { ...stock, seed: 4720, folds: [], paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g, 0, 0.56, 0.45, 0.45), binding);
    P.layer(g => D.poly(g, [[-0.27,0.55],[-0.08,0.37],[0.29,0.71],[0.18,0.81],[-0.08,0.57],[-0.17,0.66]]), C.path);
  } });
  stand.userData.ridge.add(rosette);

  const samples = [
    { agent: 'Finch', model: 'A', results: [true, true, false, true] },
    { agent: 'Wren', model: 'B', results: [true, true] },
  ];
  samples.forEach(({ agent, model, results }, i) => {
    const wins = results.filter(Boolean).length;
    const ribbon = makeCard([[-1.26,0], [0,0.36], [1.26,0], [1.26,2.92], [-1.26,2.92]], {
      ...stock, folds: ['top'], seed: 4721 + i, paint(P) {
        P.fill(C.wall);
        P.layer(g => g.fillRect(-1.26, 1.90, 2.52, 1.02), red);
        lettering(P, agent, 0, 2.58, 54, C.path);
        lettering(P, `Model ${model}`, 0, 2.13, 32, C.path);
        results.forEach((win, j) => {
          const x = (j - (results.length - 1) / 2) * 0.53;
          P.layer(g => D.ell(g, x, 1.56, 0.23, 0.23), win ? C.gold : binding);
          P.layer(g => {
            if (win) D.poly(g, [[x-0.15,1.55],[x-0.05,1.43],[x+0.16,1.63],[x+0.10,1.70],[x-0.05,1.56],[x-0.09,1.61]]);
            else g.fillRect(x - 0.12, 1.52, 0.24, 0.08);
          }, win ? binding : C.path);
        });
        lettering(P, `${wins} wins in ${results.length}`, 0, 1.14, 35, binding);
        lettering(P, `${100 * wins / results.length}%`, 0, 0.62, 49, binding);
      },
    });
    ribbon.position.set(i ? 1.37 : -1.37, 0.28, 0.08);
    stand.add(ribbon);
  });

  const hem = makeCard([[-2.73,0], [2.73,0], [2.73,0.67], [2.57,0.83], [-2.57,0.83], [-2.73,0.67]], {
    ...stock, seed: 4723, folds: ['bottom'], paint(P) {
      P.fill(red);
      P.layer(g => D.rect(g, -2.53, 0.13, 5.06, 0.56, 0.10), binding);
      lettering(P, 'Tap for win rates', 0, 0.42, 41, C.path);
    },
  });
  hem.position.set(0, 0.42, 0.17);
  stand.add(hem);
  let turn = 0, target = 0;
  function follow(p) {
    stand.userData.follow(p);
    hem.rotation.x = 1.75 * turn * H.THREE.MathUtils.smoothstep(p, 0.45, 0.98);
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { turn = target; follow(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Wren wins both trials. Finch wins three of four.' : 'Which ribbon has the higher win rate?';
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
