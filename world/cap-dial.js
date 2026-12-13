import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function letter(P, title, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(title, 0, 0);
    g.restore();
  }, color);
}

export function addCapDial(H, C, green, red, seat, house) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.032, pxPerUnit: 100 };
  const binding = mix(green, C.ink, 0.62);
  const height = 2.48, axleY = 0.65, sweep = 1.05;
  const crease = new H.THREE.Group();
  crease.position.set(0.60, 2.66, 0.14);
  crease.scale.setScalar(0.80);
  house.add(crease);
  const face = makeCard([[-1.75,0],[1.75,0],[1.98,0.12],[1.98,0.40],[2.20,0.62],[2.20,2.23],
    [1.94,height],[-1.94,height],[-2.20,2.23],[-2.20,0.62],[-1.98,0.40],[-1.98,0.12]], {
    ...stock, seed: 16310, folds: ['top'], paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g, -2.10, 0.45, 4.20, 1.93, 0.22), C.gold);
      P.layer(g => D.rect(g, -2.00, 0.54, 4.00, 1.76, 0.17), C.wall);
      letter(P, 'Practice tool cap', 0, 2.18, 29, binding);
      for (const [angle, amount, label, ink] of [[-sweep, '5¢', 'SPENT', binding],
        [0, '6¢', 'CAP', C.timber], [sweep, '7¢', 'HELD', mix(red, C.ink, 0.30)]]) {
        const x = 1.48 * Math.sin(angle), y = axleY + 1.12 * Math.cos(angle);
        P.layer(g => D.rect(g, x - 0.43, y - 0.21, 0.86, 0.43, 0.16), ink);
        letter(P, amount, x, y, 34, C.path);
        letter(P, label, x, y - 0.36, 21, ink);
      }
      P.layer(g => {
        for (const a of [-sweep, -sweep / 2, 0, sweep / 2, sweep]) {
          g.save(); g.translate(0, axleY); g.rotate(-a);
          g.fillRect(-0.045, 0.57, 0.09, 0.13); g.restore();
        }
      }, C.timber);
      letter(P, 'Try a 2¢ charge', 0, 0.23, 34, C.path);
      for (const x of [-1.68, 1.68]) P.layer(g => D.ell(g, x, 0.23, 0.085, 0.085), C.gold);
    },
  });
  face.name = 'Treasurer’s practice cap dial';
  face.position.y = -height;
  crease.add(face);

  const hand = makeCard([[-0.13,-0.12],[0.13,-0.12],[0.13,0.28],[0.06,0.56],[0,0.70],
    [-0.06,0.56],[-0.13,0.28]], {
    ...stock, seed: 16311, folds: [], paint(P) {
      P.fill(binding);
      P.layer(g => D.poly(g, [[-0.08,0.19],[0.08,0.19],[0,0.59]]), C.gold);
      P.layer(g => D.ell(g, 0, 0.02, 0.09, 0.09), C.gold);
    },
  });
  hand.name = 'Proposed charge pointer';
  hand.position.set(0, axleY, 0.06);
  face.add(hand);

  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => {
    follow(p);
    crease.rotation.x = -0.84 * H.THREE.MathUtils.smoothstep(p, 0.38, 0.96);
  };
  figure.userData.follow(seat.p);

  let progress = 0, target = 0;
  function pose() {
    hand.rotation.z = sweep * (1 - 2 * H.THREE.MathUtils.smoothstep(progress, 0, 1));
    H.renderer.shadowMap.needsUpdate = true;
  }
  pose();
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { progress = target; pose(); }
      return target
        ? 'The Treasurer holds the two-cent charge. Five cents spent plus two would cross this tool’s six-cent practice cap.'
        : 'Back to the receipt. Two cents and three cents make five spent, with one cent left under the practice cap.';
    },
    step(dt) {
      if (progress === target) return;
      progress += Math.sign(target - progress) * Math.min(Math.abs(target - progress), dt / 0.55);
      pose();
    },
    reset() { target = progress = 0; pose(); },
  };
}
