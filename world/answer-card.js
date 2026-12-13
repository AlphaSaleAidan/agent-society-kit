import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(g, words, x, y, size, width) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = `bold ${size}px Georgia, serif`;
  g.textBaseline = 'middle';
  g.fillText(words, 0, 0, width * 100);
  g.restore();
}

export function addAnswerCard(H, C, seat) {
  const divider = seat.pivot.getObjectByName('ASK');
  const cloth = mix(C.greenB, C.ink, 0.30);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.035, edgeWidth: 0.025, pxPerUnit: 110 };
  const shape = [[-1.87, 0], [1.87, 0], [1.87, 1.28], [1.66, 1.49], [-1.87, 1.49]];
  const answer = makeCard(shape, { ...stock, seed: 10620, paint(P) {
    P.fill(C.path);
    P.layer(g => D.rect(g, -1.78, 0.14, 1.15, 1.19, 0.16), cloth);
    P.layer(g => D.ell(g, -1.20, 0.76, 0.48, 0.48), C.gold);
    P.layer(g => D.ell(g, -1.20, 0.76, 0.39, 0.39), C.wall);
    P.layer(g => {
      D.poly(g, [[-1.25,1.10],[-1.15,1.10],[-1.15,0.87],[-1.05,1.04],
        [-0.96,0.98],[-1.15,0.67],[-1.25,0.72]]);
      type(g, 'Cuckoo clock', -0.51, 1.09, 43, 2.22);
      type(g, 'Every 5 min', -0.50, 0.70, 32, 2.14);
    }, C.ink);
    P.layer(g => D.rect(g, -0.52, 0.13, 2.18, 0.37, 0.05), cloth);
    P.layer(g => type(g, 'FLOW MAP · OPS', -0.41, 0.32, 23, 1.96), C.path);
  } });
  answer.name = 'Filed answer · Monitor';
  answer.position.set(0, 0.045, 0.055);
  divider.add(answer);

  const cover = makeCard(shape, { ...stock, seed: 10621, paint(P) {
    P.fill(cloth);
    P.layer(g => D.poly(g, [[-1.77,0.15],[1.75,0.15],[1.75,1.21],[1.58,1.38],[-1.77,1.38]]), C.wall);
    P.layer(g => D.poly(g, [[-1.67,1.38],[-0.99,1.38],[-0.99,0.32],[-1.33,0.50],[-1.67,0.32]]), C.gold);
    P.layer(g => {
      type(g, 'Q', -1.56, 0.92, 55, 0.49);
      type(g, 'Who wakes', -0.78, 1.01, 46, 2.34);
      type(g, 'the Monitor?', -0.78, 0.51, 46, 2.40);
    }, C.ink);
  }, back(P) {
    P.fill(C.stone);
    P.layer(g => D.rect(g, -1.65, 0.16, 3.30, 1.15, 0.05), C.path);
    P.layer(g => {
      for (const y of [0.41, 0.67, 0.93]) g.fillRect(-1.47, y, 2.14, 0.05);
      D.ell(g, 1.16, 0.74, 0.34, 0.34);
    }, C.gold);
    P.layer(g => D.poly(g, [[1.40,0.74],[1.23,0.93],[0.90,0.58],[0.98,0.51],
      [1.24,0.77],[1.32,0.67]]), cloth);
  } });
  cover.name = 'Catalogue question flap';
  cover.position.z = stock.thickness + 0.012;
  answer.add(cover);

  const spring = new FlapSpring({ size: 0.24 });
  function pose() {
    const lift = H.THREE.MathUtils.smoothstep(seat.p, 0.72, 1);
    const angle = 1.60 * Math.max(0, spring.p) * lift;
    if (cover.rotation.x === angle) return;
    cover.rotation.x = angle;
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    flip(reduced) {
      const open = !spring.target;
      if (reduced) spring.reset(Number(open)); else spring.set(Number(open));
      pose();
      return open ? 'Every five minutes the cuckoo clock wakes the Monitor. The Researcher files the answer with its source in the Society flow map.'
        : 'The question is filed again. Ask it twice and the same answer comes back.';
    },
    step(dt) {
      if (!spring.atRest) spring.step(dt);
      pose();
    },
    reset() { spring.reset(); pose(); },
  };
}
