import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function words(P, text, y, size, ink) {
  P.draw(g => {
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = ink;
    g.fillText(text, 0, 0, 186);
  });
}

export function addStoryboardQuote(H, C, teal, seat) {
  const counter = seat.pivot.getObjectByName('Storyboard and quote counter');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.026, edgeWidth: 0.021, pxPerUnit: 120 };
  const dark = mix(teal, C.ink, 0.63);
  const length = 1.15, half = 1.10;
  const panels = [
    ['Three shots', '3 × 10 = 30'],
    ['30% for retries', '+9 credits'],
    ['Practice quote', 'Cap 39'],
  ].map(([heading, amount], index) => {
    const tip = index === 2;
    const edge = tip
      ? [[-half,-length+0.13],[-half+0.15,-length],[half-0.15,-length],[half,-length+0.13]]
      : [[-half,-length],[half,-length]];
    const card = makeCard([[-half,0], ...edge, [half,0]], {
      ...stock, seed: 11830 + index, folds: tip ? ['top'] : ['top','bottom'],
      paint(P) {
        P.fill(tip ? teal : C.wall);
        P.layer(g => D.rect(g,-1.00,-0.98,2.00,0.81,0.08), tip ? dark : C.path);
        P.layer(g => D.rect(g,-0.91,-0.49,1.82,0.30,0.05), tip ? C.gold : teal);
        words(P,heading,-0.34,24,tip ? C.ink : C.path);
        words(P,amount,-0.74,44,tip ? C.path : dark);
        P.layer(g => {
          for (const x of [-0.70,0,0.70]) D.rect(g,x-0.12,-1.08,0.24,0.045,0.02);
        }, tip ? C.gold : C.timber);
      },
    });
    card.name = heading;
    return card;
  });
  const [base, reserve, cap] = panels;
  // The 2.20-wide receipt fits the 2.38-wide opening in the counter's front wall.
  base.position.set(-1.33,1.27,0.045);
  counter.add(base);
  reserve.position.set(0,-length,stock.thickness);
  base.add(reserve);
  cap.position.set(0,-length,-stock.thickness);
  reserve.add(cap);

  const spring = new FlapSpring({ size: 0.36 });
  let lastRise;
  function pose() {
    lastRise = seat.p;
    const rise = H.THREE.MathUtils.smoothstep(lastRise,0.45,0.96);
    const open = rise * Math.max(0,Math.min(1.05,spring.p));
    base.rotation.x = -1.29 * rise;
    reserve.rotation.x = -3.04 + 2.78 * open;
    cap.rotation.x = 3.04 - 2.60 * open;
    H.renderer.shadowMap.needsUpdate = true;
  }
  pose();
  return {
    counter,
    flip(reduced) {
      const next = 1 - spring.target;
      if (reduced) spring.reset(next);
      else spring.set(next);
      pose();
      return next ? 'Practice quote for the dove film. Three shots at 10 credits each, plus 9 for retries. Hard cap 39 credits.'
        : 'The dove quote folds back into its slot. Tap the counter to unfold it.';
    },
    step(dt) {
      const moving = !spring.atRest;
      if (moving) spring.step(dt);
      if (moving || seat.p !== lastRise) pose();
    },
    reset() { spring.reset(0); pose(); },
  };
}
