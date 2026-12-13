import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

// One sheet opens like a triptych. The two side creases steady the pierced back
// and the shelf comes forward on its own horizontal score.
export function sealShrine(H, C, blue, x, z, seed) {
  const node = new H.THREE.Group();
  const stock = { ...H.cardOpts(x, z), paper: H.paper, pxPerUnit: 44, thickness: 0.08 };
  const ivory = mix(C.wall, C.cloud, 0.68);
  const paleBlue = mix(blue, C.cloudB, 0.62);
  const cut = (pts, offset, paint, options) => makeCard(pts, {
    ...stock, seed: seed + offset, paint, ...options,
  });
  const eye = 4.9, radius = 2.05;
  function arc(r, start, sweep, steps) {
    return Array.from({ length: steps + 1 }, (_, i) => {
      const a = start + sweep * i / steps;
      return [r * Math.cos(a), eye + r * Math.sin(a)];
    });
  }
  const crest = [[-2.18, 0], [2.18, 0], [2.18, 2.62], [1.1, 2.94],
    ...arc(radius, -Math.PI / 3, 5 * Math.PI / 3, 45), [-1.1, 2.94], [-2.18, 2.62]];
  const aperture = arc(1.25, 0, 2 * Math.PI, 40).slice(0, -1);
  const back = cut(crest, 0, P => {
    P.fill(blue);
    P.layer(g => D.ell(g, 0, eye, 1.97, 1.97), C.gold);
    P.layer(g => D.ell(g, 0, eye, 1.70, 1.70), ivory);
    P.layer(g => {
      for (let n = 0; n < 8; n++) {
        g.save(); g.translate(0, eye); g.rotate(n * Math.PI / 4);
        D.poly(g, [[0, 1.39], [0.12, 1.58], [0, 1.84], [-0.12, 1.58]]);
        g.restore();
      }
      D.rect(g, -1.99, 0.19, 3.98, 2.15, 0.12);
    }, paleBlue);
    P.layer(g => {
      D.rect(g, -1.76, 0.4, 3.52, 1.68, 0.08);
      D.poly(g, [[-0.35, 2.60], [0, 2.37], [0.35, 2.60], [0, 2.85]]);
    }, ivory);
  }, { holes: [aperture] });
  node.add(back);

  const wings = [-1, 1].map((side, i) => {
    const leaf = cut([[0, 0], [2.4, 0], [2.4, 2.3], [1.89, 2.3],
      [1.89, 2.74], [1.17, 2.74], [1.17, 3.13], [0.58, 3.13], [0, 3.58]]
      .map(([u, v]) => [side * u, v]), 10 + i, P => {
      P.fill(paleBlue);
      P.layer(g => {
        for (const [u, h] of [[0.47, 2.78], [1.15, 2.32], [1.82, 1.92]]) {
          D.rect(g, side * u - 0.21, 0.35, 0.42, h - 0.35, 0.20);
        }
      }, ivory);
      P.layer(g => g.fillRect(side < 0 ? -2.4 : 0, 0.27, 2.4, 0.28), blue);
      P.layer(g => D.ell(g, side * 1.82, 1.52, 0.14, 0.14), C.gold);
    });
    leaf.position.set(side * 2.18, 0, 0.05);
    node.add(leaf);
    return leaf;
  });

  const shelf = cut([[-1.86, 0], [1.86, 0], [1.86, 1.11], [1.58, 1.4],
    [-1.58, 1.4], [-1.86, 1.11]], 20, P => {
    P.fill(C.gold);
    P.layer(g => D.rect(g, -1.68, 0.07, 3.36, 1.16, 0.16), blue);
    P.layer(g => D.rect(g, -1.45, 0.23, 2.90, 0.83, 0.10), ivory);
  }, { back: 'mirror' });
  shelf.position.set(0, 1.25, 0.1);
  node.add(shelf);
  node.userData.follow = p => {
    const opened = H.THREE.MathUtils.smoothstep(p, 0.22, 0.90);
    wings[0].rotation.y = opened * 0.96;
    wings[1].rotation.y = -opened * 0.96;
    shelf.rotation.x = H.THREE.MathUtils.smoothstep(p, 0.55, 1) * Math.PI / 2;
  };
  return { node, height: eye + radius };
}
