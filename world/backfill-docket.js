import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, x, y, size, ink) {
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

export function addBackfillDocket(H, C, green, seat) {
  const dark = mix(green, C.ink, 0.68);
  const stock = { paper: H.paper, thickness: 0.055, edgeWidth: 0.04, pxPerUnit: 72 };
  const half = 1.55;
  function binding(P) {
    P.fill(green);
    P.layer(g => g.fillRect(0, 0.12, P.box.w, 0.2), dark);
    P.layer(g => g.fillRect(0, 1.18, P.box.w, 0.09), C.gold);
    P.layer(g => {
      for (const x of [0.18, P.box.w - 0.18]) D.ell(g, x, 0.76, 0.10, 0.10);
    }, C.gold);
  }
  const desk = prismFold([[0,0],[5.4,0],[5.4,-1.65],[4.85,-2.2],[0.55,-2.2],[0,-1.65]], {
    ...stock, print: stock, h: 1.43, seed: 6800,
    paints: {
      wall: [P => {
        binding(P);
        P.layer(g => D.rect(g, 0.46, 0.41, 4.48, 0.66, 0.1), C.path);
        lettering(P, 'Backfill office', 2.7, 0.75, 51, dark);
      }, binding, binding, binding, binding, binding],
      roof(P) {
        P.fill(dark);
        P.layer(g => D.rect(g, -2.44, 0.12, 4.88, 1.69, 0.18), green);
        lettering(P, 'Open the docket', 0, 0.37, 33, C.path);
      },
    },
  });
  desk.name = 'Backfill docket office';
  desk.position.set(3.7, 0, 0.25);
  seat.pivot.add(desk);

  function stamp(P, x, word, ink) {
    P.layer(g => D.ell(g, x, 1.55, 0.59, 0.59), ink);
    P.layer(g => D.ell(g, x, 1.55, 0.44, 0.44), C.path);
    P.layer(g => {
      if (word === 'Grade') {
        D.poly(g, [[x-0.31,1.56],[x-0.23,1.66],[x-0.06,1.51],[x+0.22,1.79],
          [x+0.32,1.68],[x-0.06,1.30]]);
      } else if (word === 'Rust') {
        for (let i = 0; i < 3; i++) g.fillRect(x-0.29+i*0.21, 1.32, 0.15, 0.49-i*0.12);
      } else {
        D.poly(g, [[x-0.25,1.32],[x-0.20,1.53],[x+0.16,1.84],[x+0.27,1.71],[x-0.08,1.40]]);
      }
    }, ink);
    lettering(P, word, x, 0.60, 39, dark);
  }
  const spine = makeCard([[-half,0],[half,0],[half,2.39],[0.86,2.39],[0.68,2.78],
    [-0.68,2.78],[-0.86,2.39],[-half,2.39]], {
    ...stock, seed: 6855, paint(P) {
      P.fill(C.gold);
      P.layer(g => D.rect(g, -1.43, 0.11, 2.86, 2.12, 0.10), C.wall);
      stamp(P, 0, 'Rust', green);
      lettering(P, 'V2', 0, 2.54, 31, dark);
    },
  });
  desk.userData.top.add(spine);

  function cover(P, x) {
    // Both outer faces print the same lantern, cropped at the centre crease when shut.
    P.fill(dark);
    P.layer(g => g.fillRect(P.box.x0, 0.16, P.box.w, 0.18), green);
    P.layer(g => D.poly(g, [[x-0.94,1.67],[x,2.18],[x+0.94,1.67],[x+0.65,0.53],[x-0.65,0.53]]), C.gold);
    P.layer(g => D.poly(g, [[x-0.65,1.56],[x,1.91],[x+0.65,1.56],[x+0.46,0.77],[x-0.46,0.77]]), C.plaza);
    P.layer(g => D.poly(g, [[x-0.20,0.80],[x-0.25,1.13],[x+0.07,1.53],[x+0.22,1.08],[x+0.16,0.80]]), C.gold);
  }
  const leaves = [-1, 1].map((side, i) => {
    const width = half - 0.035;
    const leaf = makeCard([[0,0],[side*(width-0.16),0],[side*width,0.16],
      [side*width,2.15],[side*(width-0.20),2.35],[0,2.35]], {
      ...stock, seed: 6860+i*4, backRes: 1, folds: [side < 0 ? 'right' : 'left'],
      paint(P) {
        P.fill(C.wall);
        P.layer(g => g.fillRect(P.box.x0, 2.08, P.box.w, 0.18), green);
        stamp(P, side*width/2, i === 0 ? 'Grade' : 'Review', dark);
      },
      back: P => cover(P, -side*half),
    });
    leaf.name = i === 0 ? 'Grade leaf' : 'Review leaf';
    leaf.position.set(side*half, 0, stock.thickness*1.15);
    spine.add(leaf);
    return leaf;
  });

  let progress = 0, target = 0;
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    desk.userData.follow(p);
    const upright = smooth(p, 0.60, 1);
    spine.rotation.x = (upright - 1) * Math.PI/2;
    leaves.forEach((leaf, i) => {
      const open = upright * smooth(progress, i*0.10, 0.90+i*0.10);
      leaf.rotation.y = (i ? -1 : 1) * (Math.PI - open*(Math.PI - 0.20));
    });
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1-target;
      if (reduced) { progress = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Practice docket · V2 reopens as a normal task for full grading, Rust work and code review.'
        : 'Practice docket · The mended V2 lamp carries its fast-check ticket.';
    },
    step(dt) {
      if (progress === target) return;
      progress += Math.sign(target-progress) * Math.min(dt/0.65, Math.abs(target-progress));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
