import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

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

export function addEditionStall(H, C, guilds, seat) {
  const blue = guilds.tools.color, ink = mix(blue, C.ink, 0.74);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.052, edgeWidth: 0.033, pxPerUnit: 80 };
  const stall = boxFold({
    ...stock, print: stock, w: 4.9, d: 2.7, wallH: 3.32, roofH: 0.84, seed: 9270,
    holes: { front: [[[-2.09,0.74],[2.09,0.74],[2.09,2.96],[-2.09,2.96]]] },
    paints: {
      front(P) {
        P.fill(blue);
        P.layer(g => D.rect(g,-2.29,0.10,4.58,0.53,0.08), ink);
        lettering(P, 'Owner’s GitHub', 0, 0.37, 41, C.path);
        P.layer(g => { for (const x of [-2.27,2.27]) g.fillRect(x-0.05,0.79,0.10,2.11); }, C.gold);
      },
      gable(P) {
        const x = P.box.x0;
        P.fill(ink);
        P.layer(g => {
          for (const [offset,h] of [[0.21,2.20],[0.93,2.68],[1.72,2.44]]) {
            D.rect(g,x+offset,0.25,0.61,h,0.09);
          }
        }, blue);
        P.layer(g => { for (const y of [0.58,0.77]) g.fillRect(x+0.18,y,2.24,0.085); }, C.gold);
      },
      roof(P) {
        P.fill(ink);
        P.layer(g => D.rect(g,-2.49,-0.10,4.98,1.63,0.1), C.plaza);
        P.layer(g => {
          g.fillRect(-2.35,0.02,4.70,0.07);
          g.fillRect(-2.35,1.26,4.70,0.07);
        }, C.timber);
        lettering(P, 'Seed Counter', 0, 0.69, 56, ink);
        P.layer(g => D.poly(g,[[1.72,1.58],[2.09,1.58],[2.09,0.98],[1.90,1.10],[1.72,0.98]]), blue);
      },
    },
  });
  stall.name = 'Public edition bookstall';
  stall.position.x = 3.4;
  seat.pivot.add(stall);

  const lining = makeCard([[-2.18,0],[2.18,0],[2.18,2.36],[-2.18,2.36]], {
    ...stock, seed: 9280, paint(P) {
      P.fill(ink);
      P.layer(g => g.fillRect(-2.12,0.08,4.24,0.13), C.gold);
    },
  });
  lining.position.set(0,0.71,-0.14);
  stall.add(lining);
  const titles = ['Tool', 'README', 'Sample'];
  const width = 1.18;
  titles.forEach((title, i) => {
    const cover = makeCard([[-0.59,0],[0.59,0],[0.59,1.79],[0.42,1.96],[-0.59,1.96]], {
      ...stock, seed: 9281+i, paint(P) {
        P.fill([blue, C.timber, guilds.grader.color][i]);
        P.layer(g => g.fillRect(-0.53,0.09,0.10,1.77), ink);
        P.layer(g => D.rect(g,-0.36,0.17,0.87,0.43,0.05), C.plaza);
        lettering(P, title, 0.07, 0.38, i === 1 ? 18 : 24, ink);
        P.layer(g => D.ell(g,0.05,1.13,0.40,0.42), C.path);
        if (i === 0) {
          P.layer(g => D.ell(g,0.05,1.13,0.21,0.29,-0.55), ink);
          P.layer(g => D.ell(g,0.08,1.18,0.055,0.13,-0.55), C.gold);
        } else if (i === 1) {
          P.layer(g => {
            for (const y of [1.01,1.14,1.27]) g.fillRect(-0.17,y,0.42,0.055);
          }, ink);
        } else lettering(P, '3', 0.05, 1.13, 55, ink);
      },
    });
    cover.name = title + ' booklet';
    cover.position.set((i-1)*(width+0.13),0.80,-0.08);
    stall.add(cover);
  });

  const leaf = [[-2.13,0],[2.13,0],[2.13,1.14],[-2.13,1.14]];
  const upper = makeCard(leaf, { ...stock, seed: 9285, folds: ['top','bottom'], paint(P) {
    P.fill(C.wall);
    P.layer(g => {
      for (let x = -2; x < 2.1; x += 0.69) g.fillRect(x,0,0.33,1.14);
    }, blue);
    P.layer(g => D.rect(g,-1.19,0.26,2.38,0.64,0.11), ink);
    lettering(P, 'Gate cleared', 0, 0.57, 35, C.path);
  } });
  const lintel = new H.THREE.Group();
  lintel.name = 'Bookstall shutter';
  lintel.position.set(0,2.99,0.10);
  stall.add(lintel);
  upper.position.y = -1.14;
  lintel.add(upper);
  const lower = makeCard(leaf, { ...stock, seed: 9286, folds: ['top'], paint(P) {
    P.fill(ink);
    for (const [x,color] of [[-1.69,guilds.grader.color],[1.69,guilds.sheriff.color]]) {
      P.layer(g => D.ell(g,x,0.59,0.34,0.34), C.gold);
      P.layer(g => D.ell(g,x,0.59,0.26,0.26), color);
      P.layer(g => D.poly(g,[[x-0.18,0.59],[x-0.10,0.68],[x-0.02,0.60],[x+0.12,0.78],
        [x+0.20,0.70],[x-0.01,0.42]]), C.path);
    }
    lettering(P, 'Lift shutter', 0, 0.58, 39, C.path);
  } });
  lower.position.y = -1.14;
  const pleat = new H.THREE.Group();
  upper.add(pleat);
  pleat.add(lower);

  const crease = new FlapSpring({ size: 0.32 });
  function pose(p) {
    stall.userData.follow(p);
    const angle = 2.13 * crease.p * H.THREE.MathUtils.smoothstep(p,0.55,1);
    lintel.rotation.x = -angle;
    pleat.rotation.x = angle + Math.min(angle, 0.70);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const open = 1 - crease.target;
      if (reduced) crease.reset(open);
      else crease.set(open);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'Sample public edition on the owner’s GitHub. The tool counts seed packets, the README shows how, and the example counts three.'
        : 'The Examiner proves a clean run and the Sheriff clears the contents. Lift the shutter to see the approved edition.';
    },
    step(dt) {
      if (crease.atRest) return;
      crease.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
