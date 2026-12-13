import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { crossCard, makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addLiveBell(H, C, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.065, edgeWidth: 0.04, pxPerUnit: 64 };
  const oak = mix(C.timber, C.ink, 0.48);
  const brass = mix(C.gold, C.timber, 0.42);
  const frame = makeCard([
    [-2.64, 0], [-1.89, 0], [-1.89, 3.45], [-1.31, 4.1], [1.31, 4.1],
    [1.89, 3.45], [1.89, 0], [2.64, 0], [2.64, 4.61], [2.92, 4.72],
    [2.92, 5.02], [0, 5.88], [-2.92, 5.02], [-2.92, 4.72], [-2.64, 4.61],
  ], { ...stock, seed: 4601, folds: ['bottom'], paint(P) {
    P.fill(oak);
    P.layer(g => {
      for (const x of [-2.53, 2.02]) D.rect(g, x, 0.12, 0.51, 4.41, 0.09);
    }, C.timber);
    P.layer(g => {
      for (const x of [-2.26, 2.26]) {
        g.fillRect(x - 0.33, 0.43, 0.66, 0.24);
        D.ell(g, x, 3.94, 0.16, 0.16);
      }
      D.poly(g, [[-2.85,4.85],[0,5.68],[2.85,4.85],[2.85,5.01],[0,5.84],[-2.85,5.01]]);
    }, C.gold);
    P.layer(g => D.rect(g, -1.32, 4.31, 2.64, 0.92, 0.19), C.wall);
    P.layer(g => {
      g.save();
      g.translate(0, 4.75);
      g.scale(0.01, -0.01);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 72px Georgia, serif';
      g.fillText('LIVE', 0, 0);
      g.restore();
    }, oak);
  } });
  frame.name = 'Live proof belfry';
  frame.position.set(3.5, 0, 0);
  seat.pivot.add(frame);

  const brace = makeCard([[0,0],[1.76,0],[1.76,0.31],[0.48,2.30],[0.37,3.69],[0,3.69]], {
    ...stock, seed: 4602, folds: ['left', 'bottom'], back: 'mirror', paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g, [[0.20,1.88],[0.38,2.17],[1.59,0.32],[1.25,0.32]]), oak);
      P.layer(g => g.fillRect(0, 0.16, 1.69, 0.15), C.gold);
    },
  });
  const feet = [brace, brace.clone()];
  feet.forEach((foot, i) => {
    foot.position.set(i ? 2.3 : -2.3, 0, -0.07);
    frame.add(foot);
  });

  const axle = new H.THREE.Group();
  axle.position.set(0, 4.22, 0.10);
  frame.add(axle);
  const profile = [
    [-0.16,0.06],[0.16,0.06],[0.22,-0.28],[0.63,-0.44],[0.84,-0.76],
    [0.98,-1.65],[1.15,-1.94],[1.35,-2.11],[1.35,-2.35],[-1.35,-2.35],
    [-1.35,-2.11],[-1.15,-1.94],[-0.98,-1.65],[-0.84,-0.76],[-0.63,-0.44],[-0.22,-0.28],
  ];
  const shell = crossCard(profile, { ...stock, seed: 4603, folds: [],
    second: { pts: profile.map(([x,y]) => [x * 0.54, y]), paint(P) {
      P.fill(brass);
      P.layer(g => g.fillRect(-0.46, -1.89, 0.92, 0.16), C.gold);
      P.layer(g => g.fillRect(-0.74, -2.18, 1.48, 0.14), C.wall);
    } }, paint(P) {
    P.fill(brass);
    P.layer(g => D.poly(g, [[-0.63,-0.50],[0.49,-0.50],[0.69,-0.84],[0.82,-1.63],
      [1.05,-1.94],[-1.05,-1.94],[-0.86,-1.60],[-0.78,-0.85]]), C.gold);
    P.layer(g => {
      g.fillRect(-1.35, -2.18, 2.70, 0.14);
      D.poly(g, [[0.10,-1.27],[0.22,-1.14],[0.37,-1.29],[0.65,-0.98],
        [0.78,-1.10],[0.37,-1.57]]);
    }, C.path);
  } });
  axle.add(shell);
  const tongue = new H.THREE.Group();
  const clapper = makeCard([[0,0],[0.26,0.16],[0.26,0.40],[0.10,0.53],[0.08,1.07],
    [-0.08,1.07],[-0.10,0.53],[-0.26,0.40],[-0.26,0.16]], {
    ...stock, seed: 4604, back: 'mirror', paint(P) {
      P.fill(oak);
      P.layer(g => D.ell(g, 0, 0.28, 0.21, 0.18), C.gold);
      P.layer(g => D.ell(g, -0.06, 0.31, 0.08, 0.08), C.wall);
    },
  });
  clapper.position.y = -1.07;
  tongue.add(clapper);
  tongue.position.set(0, -2.16, -0.15);
  axle.add(tongue);

  function follow(p) {
    const open = H.THREE.MathUtils.smoothstep(p, 0.18, 0.88);
    feet.forEach(foot => { foot.rotation.y = Math.PI / 2 * open; });
    shell.rotation.y = -0.27 * open;
    shell.userData.follow(p);
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);

  let elapsed = 1.5, still = false;
  return {
    ring(reduced) {
      if (elapsed < 1.5) return;
      elapsed = 0;
      H.recordFlap({ size: 0.34, key: 'live-bell' });
      still = reduced;
    },
    step(dt) {
      if (elapsed >= 1.5) return;
      elapsed = Math.min(1.5, elapsed + dt);
      if (still) return;
      const decay = (1 - elapsed / 1.5) ** 2;
      axle.rotation.z = 0.41 * decay * Math.sin(elapsed * 11);
      tongue.rotation.z = -0.57 * decay * Math.sin(elapsed * 14);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
