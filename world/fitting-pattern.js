import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(P, words, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = `bold ${size}px Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, color);
}

export function addFittingPattern(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.054, edgeWidth: 0.032, pxPerUnit: 88 };
  const midnight = mix(blue, C.ink, 0.59);
  const rail = makeCard([[-1.80,0],[-1.27,0],[-1.22,0.23],[1.22,0.23],[1.27,0],[1.80,0],
    [1.72,0.34],[1.60,0.49],[1.60,3.72],[1.73,3.92],[1.52,4.14],[0.58,4.14],
    [0.33,4.34],[-0.33,4.34],[-0.58,4.14],[-1.52,4.14],[-1.73,3.92],[-1.60,3.72],
    [-1.60,0.49],[-1.72,0.34]], {
    ...stock, seed: 19110, holes: [[[-1.39,0.72],[1.39,0.72],[1.39,3.72],[-1.39,3.72]]],
    paint(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g,-1.49,0.25,2.98,0.46,0.11), midnight);
      type(P, 'Turn the pattern', 0.47, 30, C.path);
      P.layer(g => {
        for (const x of [-1.49,1.49]) {
          D.ell(g,x,3.93,0.10,0.10);
          for (let i = 0; i < 7; i++) g.fillRect(x-0.09,0.94+i*0.39,i%2 ? 0.10 : 0.17,0.055);
        }
        D.poly(g,[[-0.20,4.04],[0,4.24],[0.20,4.04],[0,3.84]]);
      }, C.gold);
    },
  });
  rail.name = 'Tailor’s turning pattern';
  rail.position.set(7.48,0,0.14);
  seat.pivot.add(rail);

  const brace = makeCard([[0,0],[0.69,0],[0.63,0.19],[0.18,0.71],[0,0.76]], {
    ...stock, seed: 19112, paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g,[[0.08,0.08],[0.53,0.08],[0.12,0.52]]), C.gold);
    },
  });
  const braces = [brace, brace.clone()];
  braces.forEach((foot, i) => { rail.add(foot); foot.position.set(i ? 1.47 : -1.47,0, -0.06); });

  const half = [[0.10,0],[0.10,0.20],[0.81,0.22],[0.91,0.34],[0.72,1.35],
    [0.78,1.74],[1.04,1.28],[1.30,1.43],[1.03,2.33],[0.69,2.52],
    [0.34,2.61],[0.25,2.79],[0.09,2.79],[0.09,3.01]];
  const coat = makeCard([...half,...half.slice().reverse().map(([x,y]) => [-x,y])], {
    ...stock, seed: 19114, backRes: 1, folds: [],
    paint(P) {
      P.fill(blue);
      P.layer(g => {
        D.poly(g,[[-0.32,2.69],[0.32,2.69],[0,1.94]]);
        for (const s of [-1,1]) {
          D.poly(g,[[s*0.70,2.52],[s*0.30,2.74],[s*0.06,2.00],[s*0.55,2.31],[s*0.44,2.37]]);
          D.poly(g,[[s*1.02,1.28],[s*1.30,1.43],[s*1.22,1.68],[s*0.93,1.53]]);
        }
      }, midnight);
      P.layer(g => {
        D.poly(g,[[-0.25,2.68],[0.25,2.68],[0,2.26]]);
        D.rect(g,-0.75,0.37,1.50,0.44,0.06);
      }, C.wall);
      P.layer(g => { for (const y of [1.03,1.42,1.81]) D.ell(g,0,y,0.095,0.095); }, C.gold);
      type(P,'New agent',0.58,23,midnight);
    },
    back(P) {
      P.fill(C.wall);
      P.layer(g => {
        for (const s of [-1,1]) {
          D.poly(g,[[s*0.26,2.64],[s*0.91,2.32],[s*1.21,1.49],[s*1.08,1.46],[s*0.79,2.18]]);
          D.poly(g,[[s*0.56,1.85],[s*0.48,1.37],[s*0.66,0.90],[s*0.61,1.38]]);
        }
        D.rect(g,-0.78,0.34,1.56,0.49,0.06);
      }, C.timber);
      P.layer(g => {
        D.poly(g,[[-0.07,1.16],[0.07,1.16],[0.07,2.12],[0.20,2.12],[0,2.41],[-0.20,2.12],[-0.07,2.12]]);
        for (const y of [1.46,1.67]) g.fillRect(-0.75,y,0.23,0.07);
      }, blue);
      type(P,'Recut seat',0.59,23,C.path);
    },
  });
  coat.name = 'Two-sided coat pattern';
  rail.add(coat);
  coat.position.y = 0.714;
  coat.position.z = 0.008;

  const turn = new FlapSpring({ size: 0.55 });
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  function pose(p) {
    const raised = H.THREE.MathUtils.smoothstep(p, 0.32, 0.96);
    for (const foot of braces) foot.rotation.y = Math.PI / 2 * raised;
    coat.rotation.y = Math.PI * turn.p * raised;
  }
  figure.userData.follow = p => { follow(p); pose(p); };
  pose(seat.p);
  function refresh() { pose(seat.p); H.renderer.shadowMap.needsUpdate = true; }
  return {
    rail,
    flip(reduced) {
      const repeat = 1 - turn.target;
      if (reduced) turn.reset(repeat); else turn.set(repeat);
      refresh();
      return repeat ? 'Repeat arrest. The tailor lays out a fresh pattern to rework the seat itself.'
        : 'First arrest. The tailor fits a replacement agent to avoid the same mistake.';
    },
    step(dt) { if (!turn.atRest) { turn.step(dt); refresh(); } },
    reset() { turn.reset(0); refresh(); },
  };
}
