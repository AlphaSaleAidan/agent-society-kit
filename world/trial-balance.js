import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

const trials = [
  { name: 'Read', current: true, branch: true },
  { name: 'Route', current: true, branch: false },
  { name: 'Log', current: true, branch: true },
];

function label(P, text, x, y, size, ink) {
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

export function addTrialBalance(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.032, pxPerUnit: 72 };
  const ink = mix(red, C.ink, 0.74);
  const bench = platform({ ...stock, print: stock, w: 5.8, d: 3.15, h: 1.15, seed: 6081,
    facePts: [[-2.9,0],[-2.36,0],[-2.20,0.22],[2.20,0.22],[2.36,0],[2.9,0],[2.9,1.15],[-2.9,1.15]],
    paints: {
      face(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -2.43, 0.33, 4.86, 0.68, 0.10), C.wall);
        label(P, 'Frozen trials', 0, 0.66, 49, ink);
      },
      deck(P) {
        P.fill(red);
        trials.forEach(({ name }, i) => {
          const x = (i - 1) * 1.74;
          P.layer(g => D.poly(g, [[x-0.78,0.16],[x+0.78,0.16],[x+0.78,0.98],[x+0.57,1.17],[x-0.78,1.17]]), C.path);
          label(P, name, x, 0.65, 42, ink);
        });
        P.layer(g => g.fillRect(-2.65, 2.63, 5.3, 0.16), C.gold);
      },
      support(P) {
        P.fill(ink);
        P.layer(g => g.fillRect(-2.55,-0.40,5.1,0.18), red);
      },
    },
  });
  bench.position.x = 3.65;
  bench.name = 'RSI Examiner trial balance';
  seat.group.rotation.y = 0;
  seat.pivot.add(bench);

  const pillar = makeCard([[-0.87,0],[0.87,0],[0.72,0.38],[0.35,0.50],[0.23,2.95],[0.42,3.24],
    [0,3.78],[-0.42,3.24],[-0.23,2.95],[-0.35,0.50],[-0.72,0.38]], { ...stock, seed: 6088, paint(P) {
    P.fill(ink);
    P.layer(g => D.poly(g, [[-0.20,0.54],[0.20,0.54],[0.10,2.92],[-0.10,2.92]]), C.gold);
    P.layer(g => g.fillRect(-0.71,0.12,1.42,0.13), red);
  } });
  pillar.position.set(0, 0.045, -1.85);
  bench.userData.deck.add(pillar);

  const beam = makeCard([[-1.99,0],[-1.78,-0.26],[-0.36,-0.13],[0,-0.38],[0.36,-0.13],[1.78,-0.26],
    [1.99,0],[1.77,0.23],[0.32,0.16],[0,0.37],[-0.32,0.16],[-1.77,0.23]], { ...stock, seed: 6091, paint(P) {
    P.fill(red);
    P.layer(g => g.fillRect(-1.76,-0.07,3.52,0.14), C.gold);
    P.layer(g => D.ell(g, 0, 0, 0.26, 0.26), ink);
    P.layer(g => D.ell(g, 0, 0, 0.15, 0.15), C.plaza);
  } });
  beam.position.set(0, 3.23, 0.08);
  pillar.add(beam);

  const pans = [], tickets = [];
  for (const [i, side] of ['current', 'branch'].entries()) {
    const pan = makeCard([[-0.13,0.06],[0.13,0.06],[1.26,-1.36],[1.10,-2.0],[0.85,-2.22],
      [-0.85,-2.22],[-1.10,-2.0],[-1.26,-1.36]], { ...stock, seed: 6093 + i,
      holes: [[[-0.97,-1.36],[0.97,-1.36],[0,-0.16]]], paint(P) {
        P.fill(ink);
        P.layer(g => D.poly(g, [[-1.18,-1.43],[1.18,-1.43],[0.98,-1.95],[-0.98,-1.95]]), red);
        label(P, i ? 'Branch' : 'Current', 0, -1.72, 40, C.path);
        P.layer(g => g.fillRect(-0.84,-2.11,1.68,0.10), C.gold);
      },
    });
    pan.position.set(i ? 1.68 : -1.68, 0, -0.06);
    beam.add(pan);
    pans.push(pan);
    trials.forEach((trial, j) => {
      if (!trial[side]) return;
      const ticket = makeCard([[-0.26,0],[0.26,0],[0.26,0.46],[0.12,0.66],[-0.12,0.66],[-0.26,0.46]],
        { ...stock, seed: 6100 + j, back: 'mirror', paint(P) {
          P.fill(C.gold);
          P.layer(g => D.ell(g, 0, 0.49, 0.075, 0.075), ink);
          label(P, String(j + 1), 0, 0.22, 32, ink);
        } });
      ticket.position.set((j - 1) * 0.59, -1.39, -0.07);
      pan.add(ticket);
      tickets.push({ ticket, j, side });
    });
  }

  let count = 0, progress = 0;
  function pose(p) {
    bench.userData.follow(p);
    pillar.rotation.x = -Math.PI / 2 * (1 - H.THREE.MathUtils.smoothstep(p, 0.1, 0.94));
    let difference = 0;
    for (const { ticket, j, side } of tickets) {
      const up = H.THREE.MathUtils.smoothstep(progress - j, 0, 0.78);
      ticket.rotation.x = -Math.PI * (1 - up);
      difference += side === 'current' ? up : -up;
    }
    beam.rotation.z = 0.15 * difference;
    for (const pan of pans) pan.rotation.z = -beam.rotation.z;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      count = (count + 1) % (trials.length + 1);
      if (reduced) { progress = count; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      if (!count) return 'Sample reset. Tap to weigh the same three trials again.';
      const tested = trials.slice(0, count);
      const trial = tested.at(-1);
      const score = side => tested.filter(t => t[side]).length;
      return 'Sample trial · ' + trial.name + (trial.branch ? ' passes on both.' : ' fails on the branch.')
        + ' Current ' + score('current') + ' · Branch ' + score('branch');
    },
    step(dt) {
      if (progress === count) return;
      progress = H.THREE.MathUtils.damp(progress, count, 10, dt);
      if (Math.abs(progress - count) < 0.002) progress = count;
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
