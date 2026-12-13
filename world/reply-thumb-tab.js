import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addReplyThumbTab(H, C, wax, seat, leaf) {
  const binding = mix(wax, C.ink, 0.55);
  const tab = makeCard([[-1.02, 0], [-1.02, -0.40], [-0.83, -0.72], [-0.57, -0.84],
    [0.57, -0.84], [0.83, -0.72], [1.02, -0.40], [1.02, 0]], {
    ...H.cardOpts(seat.x, seat.z), thickness: 0.034, pxPerUnit: 112,
    edgeWidth: 0.023, folds: ['top'], seed: 14312,
    paint(P) {
      P.fill(C.gold);
      P.layer(g => D.rect(g, -1.02, -0.15, 2.04, 0.15, 0.02), binding);
      P.layer(g => D.rect(g, -0.82, -0.66, 1.64, 0.44, 0.15), C.wall);
      P.layer(g => {
        for (const x of [-0.64, -0.47, -0.30]) g.fillRect(x, -0.56, 0.075, 0.24);
        D.poly(g, [[0.02,-0.51],[0.33,-0.51],[0.33,-0.61],[0.63,-0.44],
          [0.33,-0.27],[0.33,-0.37],[0.02,-0.37]]);
      }, binding);
    },
  });
  tab.name = 'Gold thumb tab';
  // Stitch the tab into the page-turn margin. Its free edge folds toward the reader.
  tab.position.set(-1.31, 0.288, 0.043);
  function pose() {
    tab.rotation.x = -Math.PI + 2.24 * H.THREE.MathUtils.smoothstep(seat.p, 0, 1);
  }
  pose();
  return {
    tab, pose,
    show(overflow) {
      if (overflow === Boolean(tab.parent)) return;
      if (overflow) leaf.add(tab);
      else leaf.remove(tab);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
