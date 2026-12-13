import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addDraftWindow(H, C, rose, seat, stall) {
  const ink = mix(rose, C.ink, 0.77);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.035, edgeWidth: 0.025, pxPerUnit: 110 };
  const die = [[-2.02, -0.09], [-1.85, -0.09], [-1.85, -0.35], [-1.75, -0.46],
    [1.75, -0.46], [1.85, -0.35], [1.85, -0.09], [2.02, -0.09],
    [2.02, 0.09], [1.85, 0.09], [1.85, 0.35], [1.75, 0.46],
    [-1.75, 0.46], [-1.85, 0.35], [-1.85, 0.09], [-2.02, 0.09]];

  function print(P, reminder) {
    // The kit turns a reverse print about Y. Invert the artwork for this horizontal axle.
    function layer(draw, colour) {
      P.layer(g => {
        g.save();
        if (reminder) g.rotate(Math.PI);
        draw(g);
        g.restore();
      }, colour);
    }
    function words(label, x, y, size, colour) {
      layer(g => {
        g.translate(x, y);
        g.scale(0.01, -0.01);
        g.font = 'bold ' + size + 'px Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, 0, 0);
      }, colour);
    }
    P.fill(ink);
    layer(g => D.rect(g, -1.79, -0.40, 3.58, 0.80, 0.11), C.wall);
    layer(g => D.rect(g, -1.75, -0.36, 0.89, 0.72, 0.08), rose);
    words('DEC', -1.30, 0.20, 21, ink);
    words(reminder ? '5' : '2', -1.30, -0.13, 42, ink);
    words(reminder ? 'Remind' : 'Invite', 0.05, 0.13, 37, ink);
    words('DRAFT', 0.05, -0.21, 21, ink);
    layer(g => D.ell(g, 1.25, 0, 0.40, 0.35), C.gold);
    layer(g => {
      if (reminder) {
        D.poly(g, [[1.22,-0.23],[1.28,-0.23],[1.30,0.01],[1.48,0.08],[1.53,0.23],
          [1.36,0.21],[1.25,0.09],[1.12,0.17],[1.02,0.15],[1.07,0.01],[1.22,-0.05]]);
      } else {
        D.poly(g, [[1.04,-0.08],[1.07,0.07],[1.24,0.17],[1.49,0.20],
          [1.45,0.01],[1.30,-0.15],[1.13,-0.18]]);
      }
    }, C.greenB);
  }
  const card = makeCard(die, { ...stock, folds: [], seed: 7235, backRes: 1,
    paint: P => print(P, false), back: P => print(P, true) });
  card.name = 'Seed swap draft window';
  card.position.set(0, 1.145, -0.065);
  stall.userData.parts.front.add(card);
  let progress = 0, goal = 0;
  function pose() {
    card.rotation.x = Math.PI * progress;
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    turn(reduced) {
      goal = 1 - goal;
      if (reduced) { progress = goal; pose(); }
      return goal ? 'Dec 5 · Seed swap reminder. It stays a draft until the owner approves.'
        : 'Dec 2 · Seed swap invitation. It stays a draft until the owner approves.';
    },
    step(dt) {
      if (progress === goal) return;
      progress = H.THREE.MathUtils.damp(progress, goal, 12, dt);
      if (Math.abs(progress - goal) < 0.001) progress = goal;
      pose();
    },
    reset() { progress = goal = 0; pose(); },
  };
}
