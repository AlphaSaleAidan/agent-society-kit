import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addSpecimenCrest(H, C, seat, book, binding) {
  const { roofFront, roofBack } = binding.userData.parts;
  const page = roofFront.getObjectByName('Turn specimen page');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.046, edgeWidth: 0.03,
    pxPerUnit: 100, back: 'mirror', folds: ['bottom'] };
  const leafInk = mix(C.greenB, C.ink, 0.48);
  const mint = makeCard([[-0.15,0],[0.15,0],[0.12,0.52],[0.48,0.62],[0.70,0.88],
    [0.62,0.90],[0.77,1.17],[0.48,1.16],[0.50,1.23],[0.25,1.13],[0.11,0.92],
    [0.12,1.33],[0.34,1.57],[0.29,1.60],[0.37,1.84],[0.27,1.81],[0.18,2.12],
    [-0.08,1.94],[-0.07,2.00],[-0.24,1.76],[-0.18,1.74],[-0.23,1.54],
    [-0.07,1.33],[-0.08,1.01],[-0.33,1.24],[-0.62,1.31],[-0.59,1.22],
    [-0.84,1.25],[-0.73,0.96],[-0.82,0.99],[-0.59,0.73],[-0.32,0.67],[-0.09,0.72]], {
    ...stock, seed: 18420, paint(P) {
      P.fill(leafInk);
      P.layer(g => {
        D.poly(g,[[-0.07,0.79],[-0.72,1.19],[-0.47,1.15],[-0.45,1.22],[-0.28,1.14]]);
        D.poly(g,[[0.09,0.64],[0.32,1.02],[0.63,1.10],[0.48,0.87]]);
        D.poly(g,[[0.02,1.38],[-0.13,1.61],[-0.10,1.78],[0.16,2.02]]);
      }, C.greenC);
      P.layer(g => D.poly(g,[[-0.045,0.14],[0.037,0.14],[0.074,1.33],[0.18,1.91],[0.003,1.38]]), C.green);
      P.layer(g => D.rect(g,-0.13,0.09,0.26,0.15,0.04), C.gold);
    },
  });
  const poppy = makeCard([[-0.13,0],[0.15,0],[0.13,0.54],[0.40,0.66],[0.58,0.93],
    [0.27,0.86],[0.10,0.72],[0.04,1.10],[0.44,1.05],[0.73,1.21],[0.84,1.52],
    [0.71,1.72],[0.49,1.76],[0.46,1.96],[0.22,2.12],[-0.05,2.07],
    [-0.20,1.94],[-0.46,2.00],[-0.73,1.86],[-0.82,1.60],[-0.71,1.42],
    [-0.73,1.21],[-0.52,1.04],[-0.24,1.01],[-0.10,1.07],[-0.02,0.64]], {
    ...stock, seed: 18422, paint(P) {
      P.fill(C.greenB);
      P.layer(g => {
        D.ell(g,-0.39,1.58,0.46,0.46);
        D.ell(g,0.12,1.68,0.46,0.47);
        D.ell(g,0.42,1.41,0.44,0.37);
        D.ell(g,-0.33,1.35,0.43,0.36);
      }, C.gold);
      P.layer(g => {
        D.ell(g,-0.36,1.63,0.32,0.30,-0.4);
        D.ell(g,0.17,1.76,0.26,0.28);
        D.poly(g,[[0.10,0.59],[0.28,0.80],[0.50,0.87],[0.32,0.68]]);
      }, C.window);
      P.layer(g => D.ell(g,0.02,1.46,0.23,0.20), leafInk);
      P.layer(g => {
        for (const [x,y] of [[-0.08,1.49],[0.09,1.51],[0.02,1.39]]) D.ell(g,x,y,0.044,0.044);
        D.rect(g,-0.10,0.09,0.24,0.15,0.04);
      }, C.plaza);
    },
  });
  mint.name = 'Pressed mint sprig';
  poppy.name = 'Pressed gold poppy';
  mint.position.set(-1.14,0.09,0.055);
  poppy.position.set(1.14,0.09,0.055);
  roofBack.add(mint, poppy);

  function pose() {
    // Both dies lie on the back cover. The turning page draws up the second specimen.
    const rise = Math.max(0,-roofFront.rotation.x-roofBack.rotation.x-0.22);
    mint.rotation.x = rise;
    poppy.rotation.x = rise * H.THREE.MathUtils.smoothstep(-page.rotation.y / Math.PI,0.23,0.90);
  }
  const figure = seat.pivot.children[0], fold = figure.userData.follow;
  figure.userData.follow = p => { fold(p); pose(); };
  pose();
  let secondPage = false;
  return {
    flip(reduced) {
      const reading = book.flip(reduced);
      secondPage = !secondPage;
      pose();
      return reading;
    },
    step(dt) { book.step(dt); pose(); },
    reset() {
      if (secondPage) book.flip(true);
      else book.step(2);
      secondPage = false;
      pose();
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
