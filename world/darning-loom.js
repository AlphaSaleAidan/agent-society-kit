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

export function addDarningLoom(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 78, thickness: 0.045, edgeWidth: 0.028 };
  const madder = mix(red, C.ink, 0.46);
  const legs = [[-3,0],[-2.56,0],[-2.34,0.42],[2.34,0.42],[2.56,0],[3,0],[3,1.22],[-3,1.22]];
  const loom = platform({ ...stock, print: stock, seed: 9210, w: 6, d: 3.22, h: 1.22,
    facePts: legs, supportPts: legs.map(([x,y]) => [x,y-1.22]), paints: {
      face(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-2.76,0.49,5.52,0.62,0.09), madder);
        type(P,'RSI Analyst',0,0.8,48,C.path);
        for (const x of [-2.51,2.51]) P.layer(g => D.ell(g,x,0.8,0.1,0.1), C.gold);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-2.82,0.16,5.64,2.88,0.14), red);
        P.layer(g => D.poly(g,[[-2.55,0.61],[-1.99,0.29],[1.99,0.29],[2.55,0.61],[1.99,0.93],[-1.99,0.93]]), C.path);
        type(P,'Find the weakest seam',0,0.61,34,madder);
      },
      support(P) {
        P.fill(C.timber);
        P.layer(g => g.fillRect(-2.73,-0.35,5.46,0.21), C.gold);
      },
    },
  });
  loom.name = 'Analyst’s darning loom';
  loom.position.x = 3.68;
  seat.pivot.add(loom);

  const outline = [[-2.90,0],[2.90,0],[2.90,0.29],[2.72,0.29],[2.72,2.89],
    [3,3.02],[3,3.32],[2.70,3.46],[2.70,3.67],[2.42,3.67],[2.42,3.45],
    [-2.42,3.45],[-2.42,3.67],[-2.70,3.67],[-2.70,3.46],[-3,3.32],[-3,3.02],[-2.72,2.89],[-2.72,0.29],[-2.90,0.29]];
  const frame = makeCard(outline, { ...stock, seed: 9220,
    holes: [[[-2.44,0.28],[-2.44,2.91],[2.44,2.91],[2.44,0.28]]],
    paint(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g,-2.84,3,5.68,0.37,0.08), madder);
      type(P,'Practice weave',0,3.18,32,C.path);
      for (const x of [-2.57,2.57]) {
        P.layer(g => g.fillRect(x-0.05,0.43,0.10,2.36), C.gold);
        P.layer(g => D.ell(g,x,3.17,0.10,0.10), C.gold);
      }
    },
  });
  frame.position.set(0,0.04,-2.84);
  loom.userData.deck.add(frame);

  const samples = [
    { stage: 'Plan', stitches: [true,true,true,true] },
    { stage: 'Build', stitches: [false,true,false,false] },
    { stage: 'Check', stitches: [true,false,true,true] },
  ];
  const swatches = samples.map(({ stage, stitches }, i) => {
    const count = stitches.filter(Boolean).length;
    const card = makeCard([[-0.75,0],[0.75,0],[0.75,2.97],[-0.75,2.97]], {
      ...stock, seed: 9222 + 2*i, paint(P) {
        P.fill(C.wall);
        P.layer(g => D.rect(g,-0.65,0.33,1.30,1.69,0.13), madder);
        type(P,count + '/4',0,1.40,57,C.path);
        type(P,'held',0,0.88,36,C.plaza);
        type(P,stage,0,2.51,39,C.ink);
      },
    });
    card.position.set((i-1)*1.66,0.12,0.06);
    frame.add(card);
    const leaf = makeCard([[-0.75,0],[0.75,0],[0.75,2.01],[0.59,2.18],[0.37,2.06],
      [0.16,2.20],[-0.05,2.06],[-0.27,2.20],[-0.48,2.07],[-0.75,2.19]], {
      ...stock, seed: 9223 + 2*i, paint(P) {
        P.fill(madder);
        P.layer(g => {
          for (const x of [-0.5,-0.16,0.18,0.52]) g.fillRect(x-0.07,0.10,0.14,1.96);
        }, red);
        stitches.forEach((held, row) => {
          const y = 0.35 + row*0.42;
          P.layer(g => {
            if (held) D.poly(g,[[-0.65,y-0.12],[0.64,y-0.04],[0.64,y+0.15],[-0.65,y+0.07]]);
            else {
              D.poly(g,[[-0.65,y-0.12],[-0.30,y-0.08],[-0.14,y+0.15],[-0.65,y+0.07]]);
              D.poly(g,[[0.16,y-0.16],[0.64,y-0.04],[0.64,y+0.15],[0.31,y+0.07]]);
            }
          }, row % 2 ? C.path : C.gold);
        });
      },
    });
    leaf.name = stage + ' sample';
    leaf.position.z = 0.065;
    card.add(leaf);
    return { leaf, card, stage, count, hinge: new FlapSpring({ size: 0.29 }) };
  });

  function pose(p) {
    loom.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p,0.2,0.97);
    frame.rotation.x = Math.PI/2 - rise*(Math.PI/2 + 0.24);
    for (const { leaf, hinge } of swatches) leaf.rotation.x = rise * 1.60 * Math.max(0, hinge.p);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    select(mesh, reduced) {
      const sample = swatches.find(s => mesh === s.leaf || mesh === s.card);
      if (!sample) return 'Lift a sample. Each unbroken stitch is one job that passed that stage.';
      const open = !sample.hinge.target;
      for (const s of swatches) {
        const target = Number(s === sample && open);
        if (reduced) s.hinge.reset(target);
        else s.hinge.set(target);
      }
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      if (!open) return sample.stage + ' is back on the loom.';
      return sample.stage + ' passed ' + sample.count + ' of four sample jobs. ' +
        (sample.stage === 'Build' ? 'The Analyst takes those three failures to the RSI Engineer.' : 'Look for the strip with the most breaks.');
    },
    step(dt) {
      if (swatches.every(s => s.hinge.atRest)) return;
      for (const s of swatches) s.hinge.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
