import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addLampRays(H, C, seat, bench, mender) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.034, edgeWidth: 0.023,
    pxPerUnit: 80, folds: [], back: 'mirror' };
  const brass = mix(C.gold, C.timber, 0.45);
  const contact = bench.getObjectByName('Brass contact');
  const mount = new H.THREE.Group();
  mount.name = 'Lamp mender’s sun fan';
  mount.position.set(1.1, 0.07, -0.92);
  bench.userData.top.add(mount);

  // The narrow back strip carries a common pin above the six nested blades.
  const strip = makeCard([[-0.26,0],[0.26,0],[0.13,0.30],[0.13,2.23],[0.21,2.42],
    [0.12,2.58],[-0.12,2.58],[-0.21,2.42],[-0.13,2.23],[-0.13,0.30]], {
    ...stock, seed: 19660, paint(P) {
      P.fill(brass);
      P.layer(g => D.rect(g,-0.055,0.24,0.11,1.97,0.04), C.gold);
      P.layer(g => D.ell(g,0,2.40,0.12,0.12), C.wall);
    },
  });
  mount.add(strip);
  const rays = [];
  for (const [tier, angle] of [1.34, 2.07, 2.84].entries()) {
    const length = [1.84, 2.18, 2.30][tier];
    for (const sign of [-1, 1]) {
      const ray = makeCard([[-0.13,0.11],[0.13,0.11],[0.16,-0.10],[0.10,-0.54],
        [0.27,-length+0.56],[0.23,-length+0.38],[0,-length],
        [-0.23,-length+0.38],[-0.27,-length+0.56],[-0.10,-0.54],[-0.16,-0.10]], {
        ...stock, seed: 19661 + rays.length, paint(P) {
          P.fill(C.gold);
          P.layer(g => D.poly(g,[[0,-0.30],[0.21,-length+0.53],[0,-length+0.14]]), brass);
          P.layer(g => D.poly(g,[[0,-0.37],[-0.20,-length+0.54],[0,-length+0.16]]), C.window);
          P.layer(g => D.poly(g,[[0,-length+0.74],[0.115,-length+0.52],
            [0,-length+0.32],[-0.115,-length+0.52]]), C.path);
          P.layer(g => D.ell(g,0,0,0.071,0.071), C.timber);
        },
      });
      ray.position.set(0, 2.40, 0.045 + rays.length * 0.042);
      strip.add(ray);
      rays.push({ ray, angle: angle * sign });
    }
  }

  function pose(p) {
    mount.rotation.x = (H.THREE.MathUtils.smoothstep(p, 0.65, 1) - 1) * Math.PI / 2;
    // The contact takes up the linkage only as it reaches the second terminal.
    const spread = 1 - H.THREE.MathUtils.smoothstep(contact.rotation.z, 0, 0.14);
    for (const { ray, angle } of rays) ray.rotation.z = angle * spread;
  }
  const figure = seat.pivot.children[0], fold = figure.userData.follow;
  figure.userData.follow = p => { fold(p); pose(p); };
  pose(seat.p);
  let mended = false;
  return {
    flip(reduced) {
      mended = !mended;
      const reading = mender.flip(reduced);
      pose(seat.p);
      return reading;
    },
    step(dt) {
      const previous = contact.rotation.z;
      mender.step(dt);
      if (contact.rotation.z !== previous) pose(seat.p);
    },
    reset() {
      if (mended) mender.flip(true);
      else mender.step(2);
      mended = false;
      pose(seat.p);
    },
  };
}
