import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addWatchLantern(H, C, blue, seat) {
  const stock = { paper: H.paper, thickness: 0.048, edgeWidth: 0.03, pxPerUnit: 86 };
  const binding = mix(blue, C.ink, 0.52);
  const pane = [[-1.08,0.77],[1.08,0.77],[1.08,2.68],[0.83,2.91],[-0.83,2.91],[-1.08,2.68]];
  const house = boxFold({ ...stock, print: stock, w: 2.72, d: 1.46, wallH: 3.14, roofH: 0.61,
    seed: 10140, holes: { front: [pane] }, paints: {
      front(P) {
        P.fill(blue);
        P.layer(g => D.rect(g, -1.23, 0.13, 2.46, 0.48, 0.11), binding);
        P.layer(g => {
          g.save(); g.translate(0, 0.38); g.scale(0.01, -0.01);
          g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('Watch house', 0, 0); g.restore();
        }, C.plaza);
        P.layer(g => {
          for (const x of [-1.21,1.21]) {
            D.rect(g, x-0.05, 0.86, 0.10, 1.83, 0.04);
            D.ell(g, x, 0.68, 0.08, 0.08);
          }
        }, C.gold);
      },
      gable(P) {
        const x = (P.box.x0 + P.box.x1) / 2;
        P.fill(binding);
        P.layer(g => D.rect(g, x-0.55, 0.65, 1.10, 2.18, 0.17), C.gold);
        P.layer(g => D.rect(g, x-0.43, 0.81, 0.86, 1.86, 0.12), C.plaza);
        P.layer(g => {
          D.poly(g, [[x-0.43,1.75],[x,2.36],[x+0.43,1.75],[x,1.13]]);
          D.ell(g, x, 3.12, 0.24, 0.24);
        }, blue);
        P.layer(g => D.ell(g, x, 1.75, 0.18, 0.18), C.gold);
      },
      roof(P) {
        P.fill(binding);
        P.layer(g => {
          for (const x of [-1.12,-0.56,0,0.56,1.12]) {
            D.poly(g, [[x-0.23,0.84],[x+0.23,0.84],[x+0.17,0.09],[x,-0.04],[x-0.17,0.09]]);
          }
        }, blue);
        P.layer(g => D.rect(g, -1.53, -0.16, 3.06, 0.11), C.gold);
      },
    },
  });
  house.name = 'Watch house';
  house.position.z = 0.24;
  seat.group.rotation.y = 0;
  seat.pivot.add(house);

  const bail = makeCard([[-0.79,0],[0.79,0],[0.79,0.88],[0.51,1.21],[-0.51,1.21],[-0.79,0.88]], {
    ...stock, seed: 10151, holes: [[[-0.53,0.23],[0.53,0.23],[0.53,0.76],[0.38,0.96],[-0.38,0.96],[-0.53,0.76]]],
    back: 'mirror', paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g, [[-0.75,0.80],[-0.47,1.15],[0.47,1.15],[0.66,0.93],[0.43,1.02],[-0.41,1.02]]), C.gold);
      P.layer(g => { for (const x of [-0.65,0.65]) D.ell(g, x, 0.13, 0.085, 0.085); }, C.plaza);
    },
  });
  house.userData.ridge.add(bail);

  // The shutter hangs clear of the eave, so its top crease can turn past horizontal.
  const leaf = makeCard([[-0.89,0],[0.89,0],[1.10,0.25],[1.10,2.16],[-1.10,2.16],[-1.10,0.25]], {
    ...stock, seed: 10152, folds: ['top'], back: 'mirror', paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g, -0.98, 0.14, 1.96, 1.92, 0.17), blue);
      P.layer(g => D.ell(g, 0, 1.17, 0.79, 0.79), C.gold);
      P.layer(g => D.ell(g, 0, 1.17, 0.65, 0.65), C.plaza);
      P.layer(g => {
        g.beginPath(); g.moveTo(-0.57,1.17);
        g.quadraticCurveTo(0,1.86,0.57,1.17); g.quadraticCurveTo(0,0.49,-0.57,1.17); g.fill();
        D.rect(g, -0.27, 0.18, 0.54, 0.12, 0.05);
      }, binding);
      P.layer(g => D.ell(g, 0, 1.17, 0.19, 0.19), C.window);
    },
  });
  leaf.position.y = -2.16;
  const shutter = new H.THREE.Group();
  shutter.add(leaf);
  shutter.name = 'Watch shutter';
  shutter.position.set(0, 2.94, 0.19);
  house.add(shutter);
  const spring = new FlapSpring({ size: 0.44 });
  function pose(p) {
    house.userData.follow(p);
    shutter.rotation.x = -2.40 * spring.p * H.THREE.MathUtils.smoothstep(p, 0.45, 1);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const open = 1 - spring.target;
      if (reduced) spring.reset(open);
      else spring.set(open);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'Homeland Security keeps watch over the town’s apps, keys, tunnels and agents.'
        : 'The watchkeeper is inside. Lift the eye on the shutter to look in.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    reset() { spring.reset(0); pose(seat.p); },
  };
}
