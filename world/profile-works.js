import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, x, y, size, ink, turn = 0) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addProfileWorks(H, C, plum, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.04, pxPerUnit: 76 };
  const binding = mix(plum, C.ink, 0.62);
  function timingSlip(P, y, rewritten) {
    const times = [2, rewritten ? 3 : 8, 2];
    const total = times.reduce((a, b) => a + b, 0);
    P.layer(g => D.rect(g, -2.52, y + 0.06, 5.04, 2.24, 0.10), C.path);
    P.layer(g => D.rect(g, -2.42, y + 1.64, 4.84, 0.55, 0.08), binding);
    lettering(P, (rewritten ? 'Sample Rust' : 'Sample original') + '  ·  ' + total + ' ms', 0, y + 1.90, 40, C.path);
    for (const [i, word] of ['Read', 'Match', 'Write'].entries()) {
      const row = y + 1.37 - i * 0.47;
      lettering(P, word, -1.70, row, 34, C.ink);
      P.layer(g => {
        for (let j = 0; j < times[i]; j++) D.rect(g, -0.89 + j * 0.397, row - 0.145, 0.33, 0.29, 0.045);
      }, i === 1 ? plum : C.timber);
    }
  }

  const works = boxFold({ ...stock, print: stock, seed: 6310, w: 5.8, d: 2.7, wallH: 3.58, roofH: 1.00,
    paints: {
      front(P) {
        P.fill(plum);
        P.layer(g => D.rect(g, -2.78, 0.15, 5.56, 2.62, 0.11), binding);
        timingSlip(P, 0.31, true);
        lettering(P, 'Rust profiling works', 0, 3.12, 49, C.path);
      },
      gable(P) {
        P.fill(binding);
        for (const x of [-1.35, 1.35]) {
          P.layer(g => D.rect(g, x - 0.77, 0.56, 1.54, 1.98, 0.56), plum);
          P.layer(g => D.rect(g, x - 0.51, 0.86, 1.02, 1.39, 0.40), C.gold);
          P.layer(g => {
            g.fillRect(x - 0.07, 0.80, 0.14, 1.52);
            g.fillRect(x - 0.56, 1.51, 1.12, 0.14);
          }, binding);
        }
      },
      roof(P) {
        P.fill(binding);
        for (const x of [-2.38, -1.43, -0.48, 0.48, 1.43, 2.38]) {
          P.layer(g => D.poly(g, [[x-0.45,1.52],[x+0.45,1.52],[x+0.45,0.29],
            [x,0.05],[x-0.45,0.29]]), plum);
          P.layer(g => D.poly(g, [[x-0.22,0.68],[x,0.94],[x+0.22,0.68],[x,0.42]]), C.gold);
        }
      },
    },
  });
  works.name = 'Rust profiling works';
  works.position.x = 3.55;
  seat.group.rotation.y = 0;
  seat.pivot.add(works);

  // The roof crest uses the stepped silhouette of stacked profiler frames.
  const crest = makeCard([[-1.38,0],[1.38,0],[1.38,0.57],[0.92,0.57],[0.92,1.07],
    [0.25,1.07],[0.25,1.55],[-0.39,1.55],[-0.39,1.07],[-0.87,1.07],[-0.87,0.57],[-1.38,0.57]], {
    ...stock, seed: 6321, back: 'mirror', paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g,-1.29,0.08,2.58,0.38,0.04), C.gold);
      P.layer(g => D.rect(g,-0.78,0.57,1.61,0.39,0.04), plum);
      P.layer(g => D.rect(g,-0.31,1.07,0.48,0.38,0.04), C.wall);
    },
  });
  works.userData.ridge.add(crest);
  const leaf = makeCard([[-2.60,0],[2.60,0],[2.60,2.32],[2.41,2.47],[-2.41,2.47],[-2.60,2.32]], {
    ...stock, seed: 6323, backRes: 1, paint(P) {
      P.fill(C.gold);
      timingSlip(P, 0.02, false);
      P.layer(g => D.poly(g, [[0.53,0.28],[2.35,0.28],[2.35,0.72],[0.53,0.72],[0.32,0.50]]), C.gold);
      lettering(P, 'Turn slip', 1.42, 0.50, 33, C.ink);
    }, back(P) {
      P.fill(binding);
      P.layer(g => D.rect(g,-2.4,0.17,4.8,2.13,0.14), C.wall);
      lettering(P, 'Same three matches', 0, 1.37, 43, binding, Math.PI);
      for (const x of [-0.66, 0, 0.66]) {
        P.layer(g => D.poly(g, [[x-0.23,0.71],[x,0.94],[x+0.23,0.71],[x,0.48]]), plum);
      }
    },
  });
  leaf.name = 'Sample timing slip';
  leaf.position.set(0, 0.31, stock.thickness * 1.8);
  works.userData.parts.front.add(leaf);
  let open = 0, progress = 0;
  function pose(p) {
    works.userData.follow(p);
    leaf.rotation.x = 1.66 * H.THREE.MathUtils.smoothstep(progress, 0, 1)
      * H.THREE.MathUtils.smoothstep(p, 0.45, 0.95);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      open = 1 - open;
      if (reduced) { progress = open; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'Sample rewrite · Match takes 3 ms instead of 8. The same three matches come back in 7 ms overall.'
        : 'Sample original · Read 2 ms, match 8 ms, write 2 ms. Each printed block is one millisecond.';
    },
    step(dt) {
      if (progress === open) return;
      progress += Math.sign(open - progress) * Math.min(dt / 0.48, Math.abs(open - progress));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
