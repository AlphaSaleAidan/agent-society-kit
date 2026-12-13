import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addRevisionBindery(H, C, green, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.04, pxPerUnit: 76 };
  const ink = mix(green, C.ink, 0.68);
  function type(P, words, x, y, size, color) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = `bold ${size}px Georgia, serif`;
      g.textAlign = 'center';
      g.fillText(words, 0, 0);
      g.restore();
    }, color);
  }
  function binding(P) {
    P.fill(ink);
    P.layer(g => {
      for (const y of [0.14, 1.22]) g.fillRect(0, y, P.box.w, 0.10);
    }, C.gold);
    P.layer(g => {
      for (const x of [0.22, P.box.w - 0.48]) D.rect(g, x, 0.08, 0.26, 1.31, 0.04);
    }, green);
  }
  const bench = prismFold([[0,0],[6.3,0],[6.3,-2.8],[0,-2.8]], {
    ...stock, seed: 4300, print: stock, h: 1.45, paints: {
      wall: [P => {
        binding(P);
        P.layer(g => D.rect(g, 1.31, 0.28, 3.68, 0.86, 0.13), C.wall);
        type(P, 'Plan Bindery', 3.15, 0.49, 51, ink);
      }, binding, binding, binding],
      roof(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -3.00, 0.10, 6, 2.60, 0.10), green);
        P.layer(g => {
          for (const x of [-2.7, 2.7]) g.fillRect(x - 0.08, 0.16, 0.16, 2.42);
        }, C.gold);
      },
    },
  });
  bench.name = 'Plan Bindery';
  bench.position.x = 3.9;
  seat.group.rotation.y = -0.08;
  seat.pivot.add(bench);

  const book = new H.THREE.Group();
  book.position.set(0, 0.04, -0.42);
  bench.userData.top.add(book);
  const width = 2.70;
  const leaf = [[0,0],[width-0.19,0.13],[width,0.31],[width,3.54],
    [width-0.19,3.67],[0.48,3.59],[0,3.40]];
  function page(side, paint, seed) {
    const card = makeCard(leaf.map(([x,y]) => [side*x,y]), {
      ...stock, seed, folds: [side < 0 ? 'right' : 'left'], paint,
    });
    book.add(card);
    return card;
  }
  const left = page(-1, P => {
    P.fill(ink);
    P.layer(g => D.rect(g, -2.55, 0.31, 2.39, 3.08, 0.12), C.path);
    type(P, 'Piers', -1.35, 2.76, 49, ink);
    P.layer(g => {
      for (const x of [-2.19,-1.20]) {
        D.poly(g, [[x,1.18],[x+0.71,1.18],[x+0.57,2.19],[x+0.14,2.19]]);
        g.fillRect(x-0.06,2.12,0.83,0.18);
      }
    }, C.timber);
    P.layer(g => {
      for (const x of [-2.19,-1.20]) {
        g.fillRect(x+0.15,1.84,0.41,0.18);
        g.fillRect(x+0.08,1.40,0.56,0.25);
      }
    }, C.stone);
    P.layer(g => D.rect(g,-2.39,0.48,2.08,0.56,0.18), green);
    type(P, 'Signed off', -1.35, 0.63, 32, C.path);
  }, 4310);

  function deck(P, count) {
    const span = count === 1 ? 1.13 : 2.12;
    P.fill(C.wall);
    type(P, 'Deck test', 1.35, 2.78, 44, ink);
    P.layer(g => D.rect(g, 1.35-span/2, 1.33, span, 0.17, 0.04), ink);
    for (const x of count === 1 ? [1.35] : [0.82,1.88]) {
      P.layer(g => {
        D.ell(g,x-0.28,1.65,0.14,0.14);
        D.ell(g,x+0.28,1.65,0.14,0.14);
      }, ink);
      P.layer(g => D.poly(g, [[x-0.45,2.12],[x+0.45,2.12],[x+0.34,1.73],[x-0.34,1.73]]), C.timber);
      P.layer(g => D.rect(g,x-0.27,2.03,0.54,0.28,0.05), C.gold);
    }
    type(P, count === 1 ? 'One cart' : 'Two abreast', 1.35, 0.86, 35, ink);
    type(P, count === 1 ? 'Turn leaf  ›' : 'Reopened', 1.35, 0.44, 26, green);
  }
  const right = page(1, P => deck(P, 2), 4311);
  const hinge = new H.THREE.Group();
  hinge.position.set(width, 0, 0.072);
  right.add(hinge);
  const change = makeCard(leaf, {
    ...stock, seed: 4312, folds: ['right'], paint: P => deck(P, 1), backRes: 1,
    back(P) {
      P.fill(C.gold);
      P.layer(g => D.rect(g,-2.53,0.36,2.36,2.93,0.12), C.path);
      type(P, 'Amendment', -1.35, 2.56, 36, ink);
      P.layer(g => D.poly(g,[[-2.32,1.85],[-1.94,2.13],[-1.94,1.95],[-0.76,1.95],
        [-0.76,2.13],[-0.38,1.85],[-0.76,1.57],[-0.76,1.75],[-1.94,1.75],[-1.94,1.57]]), green);
      type(P, 'Widen the', -1.35, 1.15, 38, ink);
      type(P, 'deck.', -1.35, 0.71, 38, ink);
    },
  });
  change.position.x = -width;
  hinge.add(change);

  let target = 0, turn = 0;
  function follow(p) {
    bench.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p, 0.40, 0.97);
    book.rotation.x = -Math.PI / 2 + rise * 1.34;
    left.rotation.y = 0.22 * rise;
    right.rotation.y = -0.22 * rise;
    hinge.rotation.y = 2.89 * turn * rise;
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { turn = target; follow(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Widen the deck. The piers keep their sign-off. Reopen the test for two carts abreast.'
        : 'Original plan. The piers are signed off and the deck test calls for one cart.';
    },
    step(dt) {
      if (turn === target) return;
      turn = H.THREE.MathUtils.damp(turn, target, 9, dt);
      if (Math.abs(turn - target) < 0.002) turn = target;
      follow(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
