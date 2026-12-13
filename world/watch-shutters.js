import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addWatchShutters(H, C, green, box, bird) {
  const dark = mix(green, C.ink, 0.66);
  const leaves = [-1, 1].map((side, i) => {
    const span = 2.15, u = x => -side * x;
    const outline = [[0,0],[u(span - 0.12),0],[u(span),0.12],
      [u(span),1.19],[u(span - 0.12),1.31],[0,1.31]];
    const leaf = makeCard(side < 0 ? outline : outline.reverse(), {
      paper: H.paper, thickness: 0.042, edgeWidth: 0.025, pxPerUnit: 92,
      seed: 8820 + i, folds: [side < 0 ? 'left' : 'right'],
      paint(P) {
        P.fill(green);
        P.layer(g => {
          for (const y of [0.15, 0.52, 0.89]) {
            D.poly(g, [[u(0.12),y],[u(1.99),y],[u(1.85),y+0.25],[u(0.12),y+0.25]]);
          }
        }, dark);
        // The two halves of the clock seal meet across the shutter joint.
        const dial = (g, r) => {
          g.beginPath();
          const start = side < 0 ? Math.PI / 2 : -Math.PI / 2;
          g.arc(u(span), 0.655, r, start, start + Math.PI);
          g.closePath();
          g.fill();
        };
        P.layer(g => dial(g, 0.59), C.gold);
        P.layer(g => dial(g, 0.47), C.path);
        P.layer(g => {
          const y = 0.655, x = u(span);
          D.rect(g, x + (side < 0 ? -0.41 : 0.28), y-0.035, 0.13, 0.07);
          const height = side < 0 ? 0.27 : 0.38;
          D.poly(g, [[x,y-0.07],[x,y+height],[x+side*0.065,y+height-0.04],
            [x+side*0.075,y-0.04]]);
        }, dark);
      },
      backRes: 1,
      back(P) {
        const cx = side * span / 2;
        P.fill(dark);
        P.layer(g => D.rect(g, cx-0.94, 0.29, 1.88, 0.73, 0.12), C.path);
        P.layer(g => {
          g.save();
          g.translate(cx, 0.65);
          g.scale(0.01, -0.01);
          g.font = 'bold 44px Georgia, serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(side < 0 ? 'TABS' : 'LOAD', 0, 0);
          g.restore();
        }, dark);
        P.layer(g => {
          for (const y of [0.16, 1.15]) D.ell(g, side*0.19, y, 0.075, 0.075);
        }, C.gold);
      },
    });
    leaf.name = side < 0 ? 'Tab watch shutter' : 'Load watch shutter';
    leaf.position.set(side * 2.17, 1.37, 0.091);
    box.userData.parts.front.add(leaf);
    return { leaf, side, hinge: new FlapSpring({ size: 0.44 + 0.07*i }) };
  });
  function step(dt, reduced, clockPresent = true) {
    // The bird trips each leaf on its way out. Rewinding mid-call releases them in reverse.
    for (const { leaf, side, hinge } of leaves) {
      const raised = Number(clockPresent && bird.rotation.x > (side < 0 ? -1.55 : -0.82));
      if (hinge.atRest && hinge.target === raised) continue;
      if (reduced) hinge.reset(raised);
      else {
        hinge.set(raised);
        hinge.step(dt);
      }
      leaf.rotation.y = side * hinge.p * 2.22;
      H.renderer.shadowMap.needsUpdate = true;
    }
  }
  return { step };
}
