import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(P, word, x, y, size, ink, font = 'Georgia, serif') {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px ' + font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(word, 0, 0);
    g.restore();
  }, ink);
}

export function addRewriteCase(H, C, red, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.028, pxPerUnit: 84 };
  const oxblood = mix(red, C.ink, 0.48);
  const stand = platform({ ...stock, print: stock, w: 5.84, d: 3.14, h: 1.18, seed: 9070,
    facePts: [[-2.92,0],[-2.47,0],[-2.3,0.27],[2.3,0.27],[2.47,0],[2.92,0],[2.92,1.18],[-2.92,1.18]],
    paints: {
      face(P) {
        P.fill(oxblood);
        P.layer(g => D.rect(g,-2.65,0.37,5.3,0.66,0.1), red);
        lettering(P,'Rust Rewriter',0,0.71,48,C.path);
        P.layer(g => { for (const x of [-2.42,2.42]) D.ell(g,x,0.71,0.09,0.09); }, C.gold);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-2.75,0.14,5.5,1.02,0.09), oxblood);
        lettering(P,'Sample',-1.78,0.65,32,C.plaza);
        for (const [i, sort] of ['i','n','k'].entries()) {
          const x = -0.85 + i * 0.99;
          P.layer(g => D.rect(g,x,0.23,0.87,0.84,0.07), C.wall);
          lettering(P,sort,x+0.435,0.64,69,C.ink);
        }
      },
      support(P) {
        P.fill(red);
        P.layer(g => g.fillRect(-2.48,-0.87,4.96,0.29), oxblood);
      },
    },
  });
  stand.name = 'Rust Rewriter’s type case';
  stand.position.x = 3.68;
  seat.group.rotation.y = 0;
  seat.pivot.add(stand);

  function proof(P, x, language, expression) {
    P.layer(g => D.rect(g,x-1.13,0.23,2.26,1.98,0.08), C.path);
    P.layer(g => D.rect(g,x-1.04,1.53,2.08,0.55,0.05), oxblood);
    lettering(P,language,x,1.79,32,C.wall);
    lettering(P,expression,x,1.13,27,C.ink,'monospace');
    P.layer(g => D.ell(g,x,0.62,0.27,0.27), C.gold);
    lettering(P,'3',x,0.62,38,C.ink);
  }

  const frame = makeCard([[-2.76,0],[2.76,0],[2.76,2.66],[2.46,2.89],
    [0.96,2.89],[0.75,3.09],[-0.75,3.09],[-0.96,2.89],[-2.46,2.89],[-2.76,2.66]], {
    ...stock, seed: 9078, paint(P) {
      P.fill(red);
      P.layer(g => D.rect(g,-2.62,0.09,5.24,2.44,0.09), C.timber);
      proof(P,-1.29,'Original','tiles.length');
      for (const [i, sort] of ['{','}','(',')'].entries()) {
        const x = 0.22 + (i % 2) * 1.14, y = 0.23 + Math.floor(i / 2) * 1.03;
        P.layer(g => D.rect(g,x,y,1.01,0.91,0.07), oxblood);
        lettering(P,sort,x+0.50,y+0.46,68,C.plaza);
      }
      P.layer(g => { for (const x of [-1,1]) D.ell(g,x*0.36,2.78,0.09,0.09); }, C.gold);
    },
  });
  frame.position.set(0,0.04,-1.68);
  stand.userData.deck.add(frame);

  const leaf = makeCard([[-1.26,0.12],[1.26,0.12],[1.26,2.40],[-1.06,2.40],[-1.26,2.20]], {
    ...stock, seed: 9080, folds: ['right'], backRes: 1,
    paint(P) {
      P.fill(C.plaza);
      P.layer(g => g.fillRect(1.08,0.12,0.18,2.28), C.gold);
      P.layer(g => D.rect(g,-1.09,0.43,1.97,1.68,0.11), oxblood);
      lettering(P,'Pull request',-0.10,1.73,31,C.plaza);
      P.layer(g => D.poly(g,[[-0.60,1.11],[0.20,1.11],[0.20,1.28],[0.49,1.03],
        [0.20,0.78],[0.20,0.95],[-0.60,0.95]]), C.gold);
      lettering(P,'Turn leaf',-0.10,0.66,23,C.wall);
    },
    back(P) {
      P.fill(C.plaza);
      proof(P,0.03,'Rust','tiles.len()');
    },
  });
  const spine = new H.THREE.Group();
  spine.name = 'Pull request proof hinge';
  spine.position.z = 0.061;
  frame.add(spine);
  leaf.position.x = -1.26;
  spine.add(leaf);
  const turn = new FlapSpring({ size: 0.38 });
  function pose(p) {
    stand.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p,0.25,0.98);
    frame.rotation.x = -Math.PI / 2 + 1.22 * rise;
    spine.rotation.y = Math.min(Math.PI, Math.max(0,turn.p * 2.89)) * rise;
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
      return next ? 'Both proofs count three tiles. Benchmark gets the original and the Rust rewrite to time.'
        : 'One pull request and three letter tiles. Turn the leaf to compare the two counts.';
    },
    step(dt) {
      if (turn.atRest) return;
      turn.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
