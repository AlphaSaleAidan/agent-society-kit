import { draw2 as D, mix, shape } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, y, size, ink, reverse = false) {
  P.layer(g => {
    g.save();
    if (reverse) g.rotate(Math.PI);
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addDawnWatch(H, C, blue, seat) {
  const stock = { paper: H.paper, thickness: 0.055, edgeWidth: 0.033, pxPerUnit: 72 };
  const midnight = mix(blue, C.ink, 0.65);
  const watch = boxFold({
    ...stock, print: stock, w: 4.65, d: 2.5, wallH: 1.68, roofH: 0.72, overhang: 0.10, seed: 7320,
    paints: {
      front(P) {
        P.fill(blue);
        P.layer(g => g.fillRect(-2.32, 0.12, 4.64, 0.22), midnight);
      },
      gable(P) {
        const x = (P.box.x0 + P.box.x1) / 2;
        P.fill(blue);
        P.layer(g => D.rect(g, x - 0.78, 0.30, 1.56, 1.23, 0.54), midnight);
        P.layer(g => {
          for (const dx of [-0.46, 0.08]) D.rect(g, x + dx, 0.60, 0.38, 0.64, 0.14);
        }, C.window);
        P.layer(g => g.fillRect(x - 0.90, 0.30, 1.80, 0.15), C.gold);
      },
      roof(P) {
        P.fill(midnight);
        P.layer(g => {
          for (const x of [-2.0, -1.0, 0, 1.0, 2.0]) g.fillRect(x - 0.05, -0.10, 0.10, 1.56);
        }, blue);
        P.layer(g => g.fillRect(-2.42, -0.10, 4.84, 0.14), C.gold);
      },
    },
  });
  watch.name = 'Daily Tool Scan watchhouse';
  watch.position.x = 3.35;
  seat.pivot.add(watch);
  seat.pivot.children[0].userData.follow = watch.userData.follow;
  watch.userData.follow(seat.p);

  // The pocket hides the lower sky. Opposing prints read upright at each half turn.
  const dial = makeCard(shape.ngon(48, 2), { ...stock, seed: 7330, folds: [], paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g, 0, 0, 1.87, 1.87), midnight);
    P.layer(g => {
      g.beginPath();
      g.arc(0, 0, 1.87, Math.PI, 2 * Math.PI);
      g.closePath();
      g.fill();
    }, C.wall);
    P.layer(g => {
      g.beginPath();
      g.moveTo(0.31, 1.58);
      g.bezierCurveTo(-0.57, 1.72, -0.77, 0.79, -0.04, 0.74);
      g.quadraticCurveTo(0.28, 0.73, 0.44, 0.99);
      g.bezierCurveTo(-0.11, 0.87, -0.22, 1.42, 0.31, 1.58);
      g.fill();
      for (const [x, y] of [[-0.92, 1.11], [0.95, 0.89], [0.66, 1.38]]) {
        D.poly(g, [[x, y + 0.12], [x + 0.09, y], [x, y - 0.12], [x - 0.09, y]]);
      }
    }, C.path);
    P.layer(g => {
      const rays = Array.from({ length: 24 }, (_, i) => {
        const a = i * Math.PI / 12, r = i % 2 ? 0.44 : 0.64;
        return [Math.cos(a) * r, -1.12 + Math.sin(a) * r];
      });
      D.poly(g, rays);
    }, C.gold);
    P.layer(g => D.ell(g, 0, -1.12, 0.31, 0.31), C.window);
    lettering(P, 'Scout asleep', 0.40, 40, C.path);
    lettering(P, 'Scout awake', 0.40, 40, midnight, true);
  } });
  dial.name = 'Sun and moon dial';
  dial.position.set(0, 2.12, 0.19);
  watch.add(dial);

  const pocket = makeCard([[-2.30, 0], [2.30, 0], [2.30, 2.10], [0.33, 2.10],
    [0.20, 2.30], [-0.20, 2.30], [-0.33, 2.10], [-2.30, 2.10]], { ...stock, seed: 7331, paint(P) {
    P.fill(blue);
    P.layer(g => D.rect(g, -2.15, 0.20, 4.30, 1.49, 0.18), midnight);
    P.layer(g => D.rect(g, -2.00, 0.35, 4.00, 1.19, 0.10), C.plaza);
    lettering(P, 'Daily tool scan', 1.12, 44, midnight);
    lettering(P, 'Turn the sky', 0.64, 29, C.timber);
    P.layer(g => {
      D.ell(g, 0, 2.09, 0.13, 0.13);
      for (const x of [-1.89, 1.89]) D.ell(g, x, 1.89, 0.07, 0.07);
    }, C.gold);
  } });
  pocket.name = 'Dial pocket';
  pocket.position.z = 0.29;
  watch.add(pocket);

  let day = false, progress = 0;
  function turn(value) {
    progress = value;
    dial.rotation.z = -Math.PI * value * value * (3 - 2 * value);
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    flip(reduced) {
      day = !day;
      if (reduced) turn(Number(day));
      return day ? 'Morning. The daily scan wakes the Tool Scout to read new releases and changelogs.'
        : 'Night watch. Turn the sky to wake the Tool Scout again.';
    },
    step(dt) {
      const goal = Number(day);
      if (progress !== goal) turn(progress + Math.sign(goal - progress) * Math.min(Math.abs(goal - progress), dt / 0.62));
    },
  };
}
