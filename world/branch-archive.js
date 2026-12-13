import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

function type(P, words, x, y, size, ink, turn = 0) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addBranchArchive(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.05, edgeWidth: 0.035, pxPerUnit: 80 };
  const oxblood = mix(red, C.ink, 0.57);
  const table = platform({ ...stock, print: stock, w: 5.4, d: 3.45, h: 1.25, seed: 6200,
    facePts: [[-2.7,0],[-2.15,0],[-2.01,0.32],[2.01,0.32],[2.15,0],[2.7,0],[2.7,1.25],[-2.7,1.25]],
    paints: {
      face(P) {
        P.fill(oxblood);
        P.layer(g => D.rect(g, -2.23, 0.44, 4.46, 0.66, 0.13), C.gold);
        P.layer(g => D.rect(g, -1.96, 0.50, 3.92, 0.54, 0.06), C.path);
        type(P, 'Branch archive', 0, 0.77, 44, C.ink);
      },
      deck(P) {
        P.fill(red);
        P.layer(g => D.rect(g, -2.46, 0.15, 4.92, 3.16, 0.14), oxblood);
        P.layer(g => D.rect(g, -2.30, 0.32, 4.60, 2.85, 0.12), C.stone);
        P.layer(g => D.poly(g, [[-0.16,1.50],[0.16,1.50],[0.16,1.92],[0.47,1.92],
          [0,2.40],[-0.47,1.92],[-0.16,1.92]]), oxblood);
        type(P, 'Open file', 0, 1.03, 46, C.ink);
        P.layer(g => { for (const x of [-2.55, 2.55]) D.ell(g, x, 0.19, 0.09, 0.09); }, C.gold);
      },
      support(P) {
        P.fill(oxblood);
        P.layer(g => g.fillRect(-2.43, -0.44, 4.86, 0.20), red);
      },
    },
  });
  table.name = 'Branch archive';
  table.position.x = 3.55;
  seat.group.rotation.y = 0;
  seat.pivot.add(table);

  const record = makeCard([[-2.24,0],[2.24,0],[2.24,2.85],[2.04,3.05],[0.12,3.05],
    [-0.12,3.42],[-1.99,3.42],[-2.24,3.16]], { ...stock, seed: 6210, paint(P) {
    P.fill(C.gold);
    type(P, 'EXAMINER', -1.08, 3.17, 30, C.ink);
    P.layer(g => D.rect(g, -2.05, 0.16, 4.10, 2.72, 0.08), C.path);
    type(P, 'Trial · Route', 0, 2.36, 54, C.ink);
    for (const [name, result, y, ink] of [['Current', 'PASS', 1.52, C.greenB], ['Branch', 'FAIL', 0.69, oxblood]]) {
      type(P, name, -0.94, y, 43, C.ink);
      P.layer(g => D.rect(g, 0.12, y - 0.29, 1.61, 0.58, 0.10), ink);
      type(P, result, 0.93, y, 37, C.path);
    }
  } });
  record.position.set(0, 0.055, -3.13);
  record.name = 'Route trial record';

  const cover = makeCard([[-2.33,0],[2.33,0],[2.33,2.72],[2.12,2.93],[0.56,2.93],
    [0.30,2.67],[-0.30,2.67],[-0.56,2.93],[-2.12,2.93],[-2.33,2.72]], {
    ...stock, seed: 6211, backRes: 1,
    paint(P) {
      P.fill(red);
      P.layer(g => D.poly(g, [[-2.33,2.74],[0,1.57],[2.33,2.74],[2.33,2.93],[-2.33,2.93]]), oxblood);
      P.layer(g => D.ell(g, 0, 1.65, 0.35, 0.35), C.gold);
      P.layer(g => D.ell(g, 0, 1.65, 0.16, 0.16), oxblood);
      P.layer(g => D.rect(g, -1.98, 0.32, 3.96, 0.76, 0.09), C.wall);
      type(P, 'Discarded branch', 0, 0.70, 37, C.ink);
    },
    back(P) {
      P.fill(oxblood);
      P.layer(g => D.rect(g, -1.95, 0.48, 3.90, 1.36, 0.13), C.wall);
      type(P, 'Keep current', 0, 1.18, 48, oxblood, Math.PI);
      P.layer(g => { for (const x of [-1.83, 1.83]) D.ell(g, x, 2.44, 0.14, 0.14); }, C.gold);
    },
  });
  cover.name = 'Archive cover';
  cover.position.set(0, 0.13, -2.87);
  table.userData.deck.add(record, cover);

  let target = 0, progress = 0;
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    table.userData.follow(p);
    const flat = Math.PI / 2;
    record.rotation.x = flat - (flat + 0.19) * smooth(p, 0.12, 0.82);
    const reading = smooth(progress, 0, 1);
    cover.rotation.x = flat - (flat + 0.17) * (1 - reading) * smooth(p, 0.22, 0.96);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { progress = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Sample verdict · The branch fails Route. The current harness passes and stays in use.'
        : 'Sample verdict filed. Tap to read the Examiner’s reason.';
    },
    step(dt) {
      if (progress === target) return;
      progress += Math.sign(target - progress) * Math.min(Math.abs(target - progress), dt / 0.48);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
