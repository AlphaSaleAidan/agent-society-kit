import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

export function addTimingBench(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.06, pxPerUnit: 60 };
  const oxblood = mix(red, C.ink, 0.63);
  const legs = [[-2.65, 0], [-2.16, 0], [-1.99, 0.49], [1.99, 0.49],
    [2.16, 0], [2.65, 0], [2.65, 1.52], [-2.65, 1.52]];
  const bench = platform({
    w: 5.3, d: 3.95, h: 1.52, facePts: legs, supportPts: legs.map(([x, y]) => [x, y - 1.52]),
    ...stock, print: stock, seed: 2521, paints: {
      face(P) {
        P.fill(oxblood);
        for (const [i, word] of ['OLD', 'RUST'].entries()) {
          const x = i ? 1.25 : -1.25;
          P.layer(g => D.rect(g, x - 1.10, 0.60, 2.20, 0.77, 0.13), C.wall);
          P.layer(g => {
            g.save();
            g.translate(x, 0.77);
            g.scale(0.01, -0.01);
            g.textAlign = 'center';
            g.font = 'bold 57px Georgia, serif';
            g.fillText(word, 0, 0);
            g.restore();
          }, oxblood);
        }
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-2.62, -0.36, 5.24, 0.21), C.gold);
      },
      deck(P) {
        P.fill(oxblood);
        for (const x of [-1.25, 1.25]) {
          P.layer(g => D.rect(g, x - 1.12, 0.12, 2.24, 3.68, 0.09), red);
          P.layer(g => {
            for (let i = 0; i < 5; i++) {
              const length = i % 2 ? 0.37 : 0.68;
              g.fillRect(x - 0.98, 0.81 + i * 0.51, length, 0.12);
            }
            g.fillRect(x - 1.00, 0.40, 2.00, 0.20);
          }, C.wall);
          P.layer(g => D.poly(g, [[x + 0.12, 2.22], [x + 0.49, 1.75], [x + 0.86, 2.22],
            [x + 0.61, 2.22], [x + 0.61, 2.68], [x + 0.36, 2.68], [x + 0.36, 2.22]]), C.gold);
        }
      },
    },
  });
  bench.name = 'Benchmark timing bench';
  bench.position.x = 3.56;
  seat.pivot.add(bench);

  // Two feet leave a sightline beneath the single stopwatch.
  const frame = makeCard([[-2.42, 0], [-1.92, 0], [-1.92, 1.17], [-1.60, 1.47],
    [1.60, 1.47], [1.92, 1.17], [1.92, 0], [2.42, 0], [2.42, 1.85], [2.16, 2.06],
    [1.18, 2.06], [1.18, 2.57], [0.91, 3.04], [0.45, 3.34], [0.22, 3.34],
    [0.22, 3.47], [0.43, 3.47], [0.43, 3.75], [-0.43, 3.75], [-0.43, 3.47],
    [-0.22, 3.47], [-0.22, 3.34], [-0.45, 3.34], [-0.91, 3.04], [-1.18, 2.57],
    [-1.18, 2.06], [-2.16, 2.06], [-2.42, 1.85]], {
    ...stock, back: 'mirror', seed: 2530, paint(P) {
      P.fill(oxblood);
      P.layer(g => {
        for (const x of [-2.29, 2.03]) g.fillRect(x, 0.10, 0.26, 1.67);
        g.fillRect(-2.22, 1.60, 4.44, 0.30);
        D.ell(g, 0, 2.38, 1.09, 0.96);
      }, C.gold);
      P.layer(g => D.ell(g, 0, 2.38, 0.94, 0.83), C.wall);
      P.layer(g => {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          D.ell(g, 0.77 * Math.sin(a), 2.38 + 0.66 * Math.cos(a), 0.069, 0.069);
        }
        D.poly(g, [[-0.12, 2.30], [0, 2.91], [0.12, 2.30]]);
      }, oxblood);
      P.layer(g => D.ell(g, 0, 2.35, 0.14, 0.14), red);
    },
  });
  frame.position.set(0, 0.08, -3.83);
  bench.userData.deck.add(frame);

  const flag = makeCard([[-0.12, -0.13], [0.13, -0.13], [0.13, 0.78], [1.20, 0.64],
    [1.02, 1.06], [1.20, 1.46], [-0.12, 1.62]], {
    ...stock, seed: 2531, back: 'mirror', folds: [], paint(P) {
      P.fill(C.gold);
      P.layer(g => D.poly(g, [[0.14, 0.83], [1.10, 0.70], [0.92, 1.06],
        [1.10, 1.41], [0.14, 1.53]]), red);
      P.layer(g => D.poly(g, [[0.37, 0.84], [0.58, 0.81], [0.81, 1.41], [0.59, 1.44]]), C.wall);
      P.layer(g => D.ell(g, 0, 0, 0.085, 0.085), oxblood);
    },
  });
  flag.position.set(2.14, 1.72, 0.09);
  frame.add(flag);
  const follow = p => {
    bench.userData.follow(p);
    frame.rotation.x = Math.PI / 2 * (1 - H.THREE.MathUtils.smoothstep(p, 0.38, 0.95));
    flag.rotation.z = -1.48 + 1.35 * H.THREE.MathUtils.smoothstep(p, 0.68, 1);
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
