import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addVotiveStar(H, C, blue, shrine) {
  const mount = new H.THREE.Group();
  mount.name = 'Offering star';
  mount.position.set(0, 2.68, 0.16);
  shrine.add(mount);
  const stock = { paper: H.paper, thickness: 0.034, edgeWidth: 0.022, pxPerUnit: 100 };
  const binding = mix(blue, C.ink, 0.5), honey = mix(C.gold, C.wall, 0.48);
  const ring = (r, n) => Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const washer = makeCard(ring(0.66, 24), { ...stock, seed: 16520, folds: [], paint(P) {
    P.fill(binding);
    P.layer(g => D.ell(g, 0, 0, 0.56, 0.56), C.gold);
    P.layer(g => D.ell(g, 0, 0, 0.48, 0.48), blue);
  } });
  mount.add(washer);

  // A separate sheet at each depth lets the five leaves pass over one another at the pin.
  const blade = [[-0.11,-0.12],[0.11,-0.12],[0.32,0.43],[0.025,1.34],[-0.025,1.34],[-0.32,0.43]];
  const leaf = makeCard(blade, { ...stock, seed: 16521, folds: [], paint(P) {
    P.fill(C.gold);
    P.layer(g => D.poly(g, [[0,0.05],[0.25,0.44],[0,1.21]]), honey);
    P.layer(g => D.poly(g, [[-0.25,0.44],[-0.09,0.36],[-0.04,1.02]]), binding);
    P.layer(g => D.poly(g, [[0,0.3],[0.095,0.47],[0,0.7],[-0.095,0.47]]), C.wall);
  } });
  const leaves = Array.from({ length: 5 }, (_, i) => {
    const card = i ? leaf.clone() : leaf;
    card.name = 'Votive leaf ' + (i + 1);
    card.position.z = 0.052 + i * 0.043;
    mount.add(card);
    return card;
  });
  const pin = makeCard(ring(0.23, 16), { ...stock, seed: 16522, folds: [], paint(P) {
    P.fill(binding);
    P.layer(g => D.ell(g, 0, 0, 0.174, 0.174), C.wall);
    P.layer(g => D.poly(g, [[0,0.13],[0.09,0],[0,-0.13],[-0.09,0]]), C.gold);
  } });
  pin.name = 'Votive thumb pin';
  pin.position.z = 0.27;
  mount.add(pin);

  const spring = new FlapSpring({ size: 0.28 });
  let rise = 0;
  function pose() {
    const spread = spring.p * rise;
    leaves.forEach((card, i) => {
      const shut = 0.85 + (i - 2) * 0.14, open = (i - 2) * 2 * Math.PI / 5;
      card.rotation.z = shut + (open - shut) * spread;
    });
  }
  const follow = shrine.userData.follow;
  shrine.userData.follow = p => {
    follow(p);
    rise = H.THREE.MathUtils.smoothstep(p, 0.65, 1);
    pose();
  };
  function refresh() { pose(); H.renderer.shadowMap.needsUpdate = true; }
  pose();
  return {
    mount,
    turn(reduced) {
      const next = 1 - spring.target;
      if (reduced) spring.reset(next); else spring.set(next);
      refresh();
      return next ? 'Five gold leaves open into an offering star. Touch the pin to gather them.'
        : 'The gold leaves tuck together above the shelf. Touch the pin to open the star.';
    },
    step(dt) { if (!spring.atRest) { spring.step(dt); refresh(); } },
    reset() { spring.reset(0); refresh(); },
  };
}
