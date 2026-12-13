import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addStockPod(H, C, seat, hatch, shop) {
  const { ridge, front } = shop.userData.parts;
  const shutter = front.getObjectByName('Seed stock shutter');
  const packets = front.children.filter(card => card.name.startsWith('Bean packet '));
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.026,
    pxPerUnit: 92, folds: ['bottom'] };
  const husk = [[-1.32,0],[1.06,0],[1.49,0.12],[1.83,0.41],[2.07,0.84],
    [2.29,1.04],[2.07,1.06],[1.83,0.97],[1.48,1.14],[1.04,1.24],
    [0.66,1.19],[0.27,1.32],[-0.23,1.34],[-0.65,1.24],[-1.10,1.29],
    [-1.54,1.18],[-1.84,0.97],[-2.03,1.04],[-2.18,1.28],[-2.36,1.20],
    [-2.23,0.82],[-1.96,0.65],[-1.74,0.29]];
  const shade = mix(C.greenB, C.ink, 0.52);
  function outerHusk(P) {
    P.fill(C.greenB);
    P.layer(g => D.poly(g,[[-2.16,0.95],[-1.55,0.52],[-0.85,0.38],[0.78,0.34],
      [1.46,0.49],[2.07,0.92],[1.56,0.25],[1.10,0.10],[-1.30,0.10],[-1.80,0.40]]), shade);
    P.layer(g => {
      for (const packet of packets) {
        const x = packet.position.x;
        D.poly(g,[[x-0.34,0.73],[x-0.17,1.02],[x+0.11,1.08],[x+0.32,0.98],[x+0.09,0.92],[x-0.12,0.70]]);
      }
    }, C.green);
    P.layer(g => D.poly(g,[[-2.28,1.18],[-2.15,1.20],[-2.02,0.99],[-1.83,0.89],[-1.95,0.80],[-2.15,0.93]]), C.gold);
  }
  const cradle = makeCard(husk, { ...stock, back: outerHusk, seed: 18530, paint(P) {
    P.fill(C.greenB);
    P.layer(g => D.poly(g,[[-1.95,0.83],[-1.52,0.32],[-1.10,0.17],[0.96,0.16],
      [1.43,0.31],[1.88,0.83],[1.36,1.03],[0.65,1.02],[0,1.15],[-0.65,1.05],[-1.32,1.09]]), shade);
    P.layer(g => {
      for (const packet of packets) {
        g.save();
        g.translate(packet.position.x, 0.68);
        g.rotate(0.22);
        g.beginPath();
        g.moveTo(-0.45,0.02);
        g.bezierCurveTo(-0.50,0.42,0.18,0.51,0.41,0.19);
        g.bezierCurveTo(0.67,-0.20,0.22,-0.40,0.07,-0.18);
        g.bezierCurveTo(-0.11,0.02,-0.33,-0.36,-0.45,0.02);
        g.fill();
        g.restore();
      }
    }, C.plaza);
    P.layer(g => {
      for (const packet of packets) D.ell(g,packet.position.x+0.05,0.72,0.14,0.06,0.28);
    }, C.gold);
  } });
  cradle.name = 'Seed Exchange stock pod';
  ridge.add(cradle);
  cradle.position.set(0, 0, 0.08);

  const lid = makeCard(husk, { ...stock, seed: 18531, back(P) {
    P.fill(C.greenB);
    P.layer(g => D.poly(g,[[-2.02,0.84],[-1.39,0.32],[0.89,0.21],[1.53,0.44],[1.98,0.90],
      [1.43,0.66],[0.90,0.48],[-1.21,0.54]]), C.green);
    P.layer(g => { for (const packet of packets) D.ell(g,packet.position.x,0.66,0.21,0.12,0.31); }, C.wall);
  }, paint: outerHusk
  });
  lid.name = 'Hinged pod husk';
  lid.position.z = stock.thickness + 0.015;
  cradle.add(lid);

  // Both leaves close on the ridge crease. The hatch pulls the outer leaf forward.
  let lastAngle;
  function pose() {
    const angle = shutter.rotation.x;
    if (angle === lastAngle) return;
    lid.rotation.x = angle * 1.04;
    lastAngle = angle;
    H.renderer.shadowMap.needsUpdate = true;
  }
  const figure = seat.pivot.children[0], fold = figure.userData.follow;
  figure.userData.follow = p => { fold(p); pose(); };
  pose();
  let open = false;
  return {
    flip(reduced) {
      const result = hatch.flip(reduced);
      open = !open;
      pose();
      return result;
    },
    step(dt) { hatch.step(dt); pose(); },
    reset() {
      if (open) { hatch.flip(true); open = false; }
      else hatch.step(2);
      pose();
    },
  };
}
