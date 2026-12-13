import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(P, text, x, y, size, ink) {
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

export function addParcelPlaybook(H, C, clay, seat) {
  const stock = { paper: H.paper, thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 80 };
  const binding = mix(clay, C.ink, 0.72);
  const stand = platform({ ...stock, print: stock, w: 5.7, d: 2.5, h: 1.25, seed: 7940,
    facePts: [[-2.85,0],[-2.25,0],[-2.02,0.24],[2.02,0.24],[2.25,0],[2.85,0],[2.85,1.25],[-2.85,1.25]],
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => D.rect(g,-2.45,0.35,4.9,0.73,0.16), C.wall);
        type(P, 'Website playbook', 0, 0.71, 47, binding);
      },
      deck(P) {
        P.fill(clay);
        P.layer(g => D.rect(g,-2.59,0.15,5.18,2.19,0.14), binding);
        type(P, 'Tap the covers', 0, 0.42, 32, C.path);
        P.layer(g => { for (const x of [-2.43,2.43]) D.ell(g,x,2.13,0.09,0.09); }, C.gold);
      },
      support(P) {
        P.fill(clay);
        P.layer(g => g.fillRect(-2.52,-0.95,5.04,0.29), binding);
        P.layer(g => g.fillRect(-2.52,-0.63,5.04,0.09), C.gold);
      },
    },
  });
  stand.name = 'Parcel playbook stand';
  stand.position.x = 3.65;
  seat.pivot.add(stand);

  const book = makeCard([[-1.8,0],[1.8,0],[1.8,2.95],[1.59,3.18],[0.92,3.18],
    [0.74,3.6],[-0.74,3.6],[-0.92,3.18],[-1.59,3.18],[-1.8,2.95]], {
    ...stock, seed: 7950, paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g,-1.58,0.18,3.16,2.76,0.12), C.wall);
      P.layer(g => D.rect(g,-1.39,0.54,2.78,1.96,0.11), clay);
      P.layer(g => {
        D.rect(g,-1.22,1.68,2.44,0.59,0.08);
        D.rect(g,-1.22,0.79,2.44,0.62,0.14);
      }, binding);
      type(P, 'Parcel 42', 0, 1.97, 40, C.path);
      type(P, 'Track parcel', 0, 1.09, 34, C.path);
      type(P, 'TEST', 0, 3.32, 32, C.gold);
    },
  });
  book.position.set(0,0.06,-1.76);
  stand.userData.deck.add(book);
  const leaves = [-1, 1].map((side, i) => {
    // Each leaf is printed on both sides. A closed pair makes a single tied wrapper.
    const w = 1.60, into = -side;
    const pts = [[0,0],[w-0.16,0],[w,0.16],[w,2.69],[w-0.2,2.90],[0,2.90]]
      .map(([x,y]) => [into*(x-w/2),y]);
    const leaf = makeCard(pts, { ...stock, seed: 7954+i*2, folds: [side < 0 ? 'left' : 'right'], backRes: 1,
      paint(P) {
        const x = -w/2;
        P.fill(mix(C.timber,C.wall,0.46));
        P.layer(g => D.poly(g, [[x,2.77],[x+w,2.77],[into*w/2,1.93]]), C.wall);
        P.layer(g => g.fillRect(x,1.33,w,0.29), clay);
        P.layer(g => g.fillRect(x,1.46,w,0.08), C.gold);
        const knot = into*w/2;
        P.layer(g => D.poly(g, [[knot,1.47],[knot-into*0.42,1.94],[knot-into*0.68,1.87],
          [knot-into*0.65,1.59],[knot-into*0.18,1.45],[knot-into*0.45,1.22],
          [knot-into*0.36,1.08],[knot,1.37]]), clay);
        P.layer(g => D.poly(g, [[knot-into*0.16,1.54],[knot-into*0.45,1.80],
          [knot-into*0.54,1.72]]), C.wall);
        P.layer(g => D.rect(g,-0.57,0.38,1.14,0.67,0.10), C.path);
        type(P, i ? '42' : 'Parcel', 0, 0.71, i ? 48 : 30, binding);
      },
      back(P) {
        P.fill(clay);
        P.layer(g => D.rect(g,-0.70,0.15,1.4,2.58,0.09), C.wall);
        P.layer(g => D.ell(g,0,1.62,0.57,0.57), i ? clay : binding);
        if (i) {
          P.layer(g => D.poly(g, [[-0.43,1.62],[-0.30,1.78],[-0.12,1.60],
            [0.30,2.0],[0.45,1.85],[-0.12,1.27]]), C.path);
        } else type(P, '42', 0, 1.61, 54, C.gold);
        type(P, i ? 'Dispatched' : 'Parcel', 0, 0.73, i ? 23 : 33, binding);
      },
    });
    const hinge = new H.THREE.Group();
    hinge.name = i ? 'Dispatch receipt' : 'Parcel number';
    hinge.position.set(side*1.63,0.09,0.08);
    leaf.position.x = into*w/2;
    hinge.add(leaf);
    book.add(hinge);
    return hinge;
  });

  const crease = new FlapSpring({ size: 0.28 });
  crease.reset(0);
  function pose(p) {
    stand.userData.follow(p);
    const upright = H.THREE.MathUtils.smoothstep(p,0.25,0.95);
    book.rotation.x = -Math.PI/2 + upright*(Math.PI/2 - 0.19);
    const turn = 2.69 * upright * crease.p;
    leaves[0].rotation.y = -turn;
    leaves[1].rotation.y = turn;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const opened = 1 - crease.target;
      if (reduced) crease.reset(opened);
      else crease.set(opened);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return opened ? 'Try parcel 42 at the Website test counter. Tap Track parcel and check that it reads “Dispatched”.'
        : 'Parcel 42 is wrapped again. Tap the covers to read its test.';
    },
    step(dt) {
      if (crease.atRest) return;
      crease.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
