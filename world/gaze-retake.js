import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addGazeRetake(H, C, teal, seat, sheet) {
  const ink = mix(teal, C.ink, 0.68);
  const print = sheet.material[0].map.image;
  const box = sheet.userData.card.box;
  const creaseY = 0.055;

  // Register the original exposure on the flap. Only the eye band takes its ink from frame A.
  function exposure(g, sourceX, y, w, h) {
    const sx = (sourceX - w / 2 - box.x0) * print.width / box.w;
    const sy = (box.y1 - y - h) * print.height / box.h;
    g.save();
    g.translate(-w / 2, y + h - creaseY);
    g.scale(1, -1);
    g.drawImage(print, sx, sy, w * print.width / box.w, h * print.height / box.h, 0, 0, w, h);
    g.restore();
  }

  const patch = makeCard([[-0.43,0],[0.43,0],[0.43,0.18],[0.74,0.27],
    [0.74,1.88],[0.62,2.01],[-0.62,2.01],[-0.74,1.88],[-0.74,0.27],[-0.43,0.18]], {
    ...H.cardOpts(seat.x, seat.z), paper: H.paper, seed: 14172, thickness: 0.035,
    pxPerUnit: 108, backRes: 1, edgeWidth: 0.022, contact: null,
    paint(P) {
      P.fill(C.gold);
      P.draw(g => {
        exposure(g, 0, 0.40, 1.32, 1.56);
        exposure(g, -1.72, 1.20, 0.76, 0.28);
      });
      P.layer(g => g.fillRect(-0.28, 0.09, 0.56, 0.07), ink);
    },
    back(P) {
      P.fill(ink);
      P.layer(g => D.rect(g, -0.61, 0.32, 1.22, 1.54, 0.12), C.path);
      P.layer(g => D.poly(g, [[-0.46,0.76],[0,0.99],[0.46,0.76],[0,0.52]]), teal);
      P.layer(g => D.ell(g, 0, 0.76, 0.14, 0.14), ink);
      P.layer(g => {
        for (const x of [-0.59, 0.59]) D.ell(g, x, 1.89, 0.066, 0.066);
      }, C.gold);
      P.layer(g => {
        g.save();
        g.translate(0, 1.32);
        g.scale(-0.01, 0.01);
        g.font = 'bold 39px Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('FIT B', 0, 0);
        g.restore();
      }, ink);
    },
  });
  patch.name = 'Frame B gaze retake';
  patch.position.set(0, creaseY, 0.055);
  sheet.add(patch);

  const spring = new FlapSpring({ size: 0.30 });
  const figure = seat.pivot.children[0], followViewer = figure.userData.follow;
  function pose() {
    const fitted = H.THREE.MathUtils.clamp(spring.p, 0, 1);
    const angle = (Math.PI / 2 - sheet.rotation.x) * (1 - fitted);
    if (angle === patch.rotation.x) return;
    patch.rotation.x = angle;
    H.renderer.shadowMap.needsUpdate = true;
  }
  figure.userData.follow = p => { followViewer(p); pose(); };
  pose();
  return {
    sheet,
    flip(reduced) {
      const fit = 1 - spring.target;
      if (reduced) spring.reset(fit);
      else spring.set(fit);
      pose();
      return fit ? 'Frame B retake. All three faces look left. Tap to compare the first take.'
        : 'First take. The middle pair of eyes flicks right. Tap to fit the retake.';
    },
    step(dt) { if (!spring.atRest) { spring.step(dt); pose(); } },
    reset() { spring.reset(); pose(); },
  };
}
