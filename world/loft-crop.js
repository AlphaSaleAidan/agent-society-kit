import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addLoftCrop(H, C, teal, seat, camera) {
  const wide = camera.userData.top.children.find(card => card.position.x < 0);
  if (!wide) return;
  const ink = mix(teal, C.ink, 0.70);
  // Invert the close print's 2.65x enlargement onto the wide exposure.
  const x = 0.12, y = 1.19 + 0.05, halfW = 1.13 / 2.65, halfH = 0.71 / 2.65;
  const window = [[x-halfW,y-halfH],[x+halfW,y-halfH],[x+halfW,y+halfH],[x-halfW,y+halfH]];
  function caption(P, words, at, reverse = false) {
    P.layer(g => {
      g.save();
      g.translate(0, at);
      g.scale(reverse ? -0.01 : 0.01, reverse ? 0.01 : -0.01);
      g.font = 'bold 30px Georgia, serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(words, 0, 0);
      g.restore();
    }, C.path);
  }
  const gate = makeCard([[-1.18,0],[1.18,0],[1.18,1.91],[1.08,2.00],
    [-0.38,2.00],[-0.51,2.13],[-0.98,2.13],[-1.18,1.95]], {
    ...H.cardOpts(seat.x, seat.z), thickness: 0.027, edgeWidth: 0.021,
    pxPerUnit: 112, backRes: 1, seed: 16601, folds: ['bottom'], holes: [window],
    paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g, x-halfW-0.07, y-halfH-0.07, 2*halfW+0.14, 2*halfH+0.14, 0.04), C.gold);
      P.layer(g => {
        for (const side of [-1, 1]) {
          for (const h of [0.60,0.89,1.18,1.47,1.76]) g.fillRect(side*0.94-0.085, h, 0.17, 0.12);
        }
      }, teal);
      caption(P, '2.65×', 0.45);
    },
    back(P) {
      P.fill(teal);
      P.layer(g => D.rect(g, -1.06, 0.18, 2.12, 0.49, 0.10), ink);
      caption(P, 'Lift to frame', 0.43, true);
      P.layer(g => {
        for (const side of [-1, 1]) D.poly(g, [[side*0.89,0.95],[side*0.89,1.48],[side*0.64,1.21]]);
      }, C.gold);
    },
  });
  gate.name = 'Loft crop finder';
  gate.position.z = 0.047;
  wide.add(gate);

  const fold = new FlapSpring({ size: 0.38 });
  function pose() {
    // The open finder lies on the camera lid as the contact prints fold down.
    const angle = (Math.PI/2 - wide.rotation.x) * (1 - H.THREE.MathUtils.clamp(fold.p, 0, 1));
    if (gate.rotation.x === angle) return;
    gate.rotation.x = angle;
    H.renderer.shadowMap.needsUpdate = true;
  }
  const figure = seat.pivot.children[0];
  const follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(); };
  pose();
  return {
    camera,
    flip(reduced) {
      const fitted = 1 - fold.target;
      if (reduced) fold.reset(fitted);
      else fold.set(fitted);
      pose();
      return fitted ? 'The gold window frames the loft bird. The print on the right enlarges that patch 2.65 times.'
        : 'The whole loft is in view. Lift the finder to frame the bird again.';
    },
    step(dt) { if (!fold.atRest) { fold.step(dt); pose(); } },
    reset() { fold.reset(); pose(); },
  };
}
