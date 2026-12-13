import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(P, words, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, color);
}

function mintLeaf(g, x, y, angle, size) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(size, size);
  D.poly(g, [[0,0],[-0.34,0.27],[-0.26,0.30],[-0.37,0.49],[-0.26,0.46],
    [-0.27,0.69],[0,1],[0.27,0.69],[0.26,0.46],[0.37,0.49],[0.26,0.30],[0.34,0.27]]);
  g.restore();
}

export function addBrowserHerbarium(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.032, pxPerUnit: 95 };
  const ink = mix(blue, C.ink, 0.68);
  const binding = boxFold({
    ...stock, print: stock, seed: 8210, w: 5.25, d: 4.35, wallH: 1.55, roofH: 1.65,
    paints: {
      front(P) {
        P.fill(blue);
        P.layer(g => D.rect(g,-2.34,0.24,4.68,1.04,0.15), ink);
        lettering(P,'Browser Guild',0,0.78,44,C.path);
        P.layer(g => { for (const x of [-2.11,2.11]) D.ell(g,x,0.78,0.095,0.095); }, C.gold);
      },
      gable(P) {
        const x = P.box.x0 + P.box.w / 2;
        P.fill(ink);
        P.layer(g => D.poly(g,[[x-1.86,1.49],[x,2.93],[x+1.86,1.49]]), C.wall);
        P.layer(g => {
          for (const offset of [-0.45,0,0.45]) D.rect(g,x+offset-0.12,0.28,0.24,0.91,0.1);
        }, blue);
      },
      roof(P) {
        P.fill(blue);
        P.layer(g => {
          for (const x of [-2.47,2.47]) g.fillRect(x-0.08,P.box.y0,0.16,P.box.h);
          g.fillRect(-0.14,P.box.y0,0.28,P.box.h);
        }, ink);
        P.layer(g => {
          for (const x of [-2.48,0,2.48]) D.poly(g,[[x,0.58],[x+0.14,0.84],[x,1.10],[x-0.14,0.84]]);
        }, C.gold);
      },
    },
  });
  binding.name = 'Browser Guild herbarium';
  binding.position.x = 3.5;
  seat.pivot.add(binding);

  const page = [[0,0],[2.28,0],[2.28,2.23],[2.03,2.48],[0,2.48]];
  const spine = binding.userData.parts.roofFront;
  const names = ['Mint', 'Poppy'];
  function specimen(i) {
    return P => {
      P.fill(C.wall);
      P.layer(g => D.rect(g,0.17,0.63,1.92,1.59,0.12), C.plaza);
      P.layer(g => D.poly(g,[[1.03,0.72],[1.14,0.72],[1.23,1.92],[1.13,1.93]]), C.greenB);
      if (i === 0) {
        P.layer(g => {
          mintLeaf(g,1.13,1.09,0.86,0.64);
          mintLeaf(g,1.16,1.32,-0.88,0.62);
          mintLeaf(g,1.18,1.57,0.27,0.51);
        }, C.greenB);
      } else {
        P.layer(g => {
          for (let j = 0; j < 4; j++) {
            const a = (j + 0.5) * Math.PI / 2;
            D.ell(g,1.19+0.23*Math.cos(a),1.66+0.20*Math.sin(a),0.29,0.28);
          }
        }, C.gold);
        P.layer(g => D.ell(g,1.19,1.66,0.15,0.14), ink);
      }
      P.layer(g => D.poly(g,[[0.88,0.81],[1.36,0.87],[1.38,1.00],[0.90,0.94]]), C.stone);
      lettering(P,names[i],1.13,0.34,42,ink);
    };
  }
  function ledger(count) {
    return P => {
      P.fill(C.path);
      P.layer(g => D.rect(g,-2.09,1.73,1.88,0.47,0.07), ink);
      lettering(P,'Collected',-1.15,1.96,33,C.wall);
      for (let i = 0; i < count; i++) {
        const y = 1.37 - i * 0.47;
        P.layer(g => D.ell(g,-1.87,y,0.09,0.09), C.gold);
        lettering(P,names[i],-1.13,y,35,ink);
      }
      lettering(P,count === 1 ? 'Next page ›' : '‹ Start again',-1.15,0.34,25,ink);
    };
  }
  const left = makeCard(page.map(([x,y]) => [-x,y]).reverse(), {
    ...stock, seed: 8220, folds: ['right'], paint: ledger(1),
  });
  const right = makeCard(page, { ...stock, seed: 8222, folds: ['left'], paint: specimen(1) });
  const leaf = makeCard(page, {
    ...stock, seed: 8224, folds: ['left'], paint: specimen(0), back: ledger(2), backRes: 1,
  });
  for (const sheet of [left,right,leaf]) {
    spine.add(sheet);
    sheet.position.set(0,0.11,sheet === leaf ? 0.136 : 0.065);
  }
  leaf.name = 'Turn specimen page';
  const turn = new FlapSpring({ size: 0.55 });
  turn.reset(0);
  function pose(p) {
    binding.userData.follow(p);
    leaf.rotation.y = -Math.PI * Math.max(0, Math.min(1, turn.p));
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const next = 1 - turn.target;
      if (reduced) turn.reset(next);
      else turn.set(next);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return next ? 'The scraper follows Next and collects Poppy. Two pages yield two names: Mint and Poppy.'
        : 'The scraper reads Mint from the first page. Tap the herbarium to follow Next.';
    },
    step(dt) {
      if (turn.atRest) return;
      turn.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
