import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addProofGauge(H, C, red, seat) {
  const stock = { paper: H.paper, thickness: 0.036, edgeWidth: 0.024, pxPerUnit: 86 };
  const binding = mix(red, C.ink, 0.56);
  const columns = [-1.13, 0, 1.13];
  const row = 0.96, lip = 0.15, error = 0.69;
  const label = (P, words, y, size, ink) => P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
  const stand = platform({ ...stock, print: stock, w: 4.08, d: 2.5, h: 1.16, seed: 10470,
    facePts: [[-2.04,0],[-1.61,0],[-1.44,0.22],[1.44,0.22],[1.61,0],[2.04,0],[2.04,1.16],[-2.04,1.16]],
    paints: {
      face(P) {
        P.fill(binding);
        P.layer(g => D.rect(g,-1.84,0.33,3.68,0.66,0.12), C.gold);
        P.layer(g => D.rect(g,-1.74,0.40,3.48,0.52,0.08), C.wall);
        label(P,'Proof gauge',0.66,46,C.ink);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g,-1.91,0.09,3.82,2.29,0.12), C.path);
        for (const [i, x] of columns.entries()) {
          const y = lip + row + (i === 2 ? error : 0);
          P.layer(g => D.ell(g,x,y,0.27,0.27), C.gold);
          P.layer(g => D.poly(g,[[x-0.16,y],[x,y+0.19],[x+0.16,y],[x,y-0.19]]), binding);
        }
        label(P,'Proof C',0.54,32,binding);
      },
      support(P) {
        P.fill(red);
        P.layer(g => g.fillRect(-1.73,-0.83,3.46,0.18), binding);
        P.layer(g => g.fillRect(-1.73,-0.56,3.46,0.10), C.gold);
      },
    },
  });
  stand.name = 'Grader’s proof gauge';
  stand.position.set(2.45, 0, 2.85);
  seat.pivot.add(stand);

  const holes = columns.map(x => Array.from({ length: 24 }, (_, i) => {
    const angle = i * Math.PI / 12;
    return [x + 0.34 * Math.cos(angle), row + 0.34 * Math.sin(angle)];
  }));
  const gauge = makeCard([[-1.87,0],[1.87,0],[1.87,1.64],[1.64,1.89],[0.62,1.89],
    [0.46,2.12],[-0.46,2.12],[-0.62,1.89],[-1.64,1.89],[-1.87,1.64]], {
    ...stock, holes, seed: 10478, folds: ['top'], back(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g,-1.73,0.39,3.46,1.15,0.23), binding);
      for (const x of columns) P.layer(g => D.ell(g,x,row,0.45,0.45), C.wall);
      P.layer(g => D.rect(g,-0.30,1.87,0.60,0.19,0.06), C.gold);
    }, paint(P) {
      P.fill(red);
      P.layer(g => D.rect(g,-1.74,0.42,3.48,1.10,0.25), binding);
      for (const x of columns) P.layer(g => D.ell(g,x,row,0.46,0.46), C.gold);
      P.layer(g => D.rect(g,-0.30,1.89,0.60,0.13,0.06), C.gold);
      label(P,'Lift to inspect',0.23,31,C.path);
    },
  });
  gauge.name = 'Three-window stencil';
  const crease = new H.THREE.Group();
  crease.position.set(0, 0.045, -lip - 2.12);
  gauge.position.y = -2.12;
  crease.add(gauge);
  stand.userData.deck.add(crease);

  const spring = new FlapSpring({ size: 0.36 });
  const figure = seat.pivot.children[0], followTray = figure.userData.follow;
  function pose(p) {
    crease.rotation.x = -Math.PI / 2 - 1.62 * spring.p * H.THREE.MathUtils.smoothstep(p, 0.25, 1);
  }
  figure.userData.follow = p => { followTray(p); stand.userData.follow(p); pose(p); };
  figure.userData.follow(seat.p);
  function refresh() {
    pose(seat.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    stand,
    flip(reduced) {
      const lift = 1 - spring.target;
      if (reduced) spring.reset(lift);
      else spring.set(lift);
      refresh();
      return lift ? 'Practice proof C · The third seal sits above its window. The Grader returns the unsigned proof for a fix.'
        : 'Practice test · Each window must show one seal. Only two line up.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      refresh();
    },
    reset() { spring.reset(0); refresh(); },
  };
}
