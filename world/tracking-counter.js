import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addTrackingCounter(H, C, rust, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.052, edgeWidth: 0.038, pxPerUnit: 72 };
  const ink = mix(rust, C.ink, 0.72);
  const number = '42';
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
  function trim(P) {
    P.fill(rust);
    P.layer(g => g.fillRect(0, 0.12, P.box.w, 0.2), ink);
    P.layer(g => g.fillRect(0, 1.15, P.box.w, 0.11), C.gold);
  }
  const counter = prismFold([[0, 0], [5, 0], [5, -3], [0, -3]], {
    ...stock, seed: 3320, h: 1.35, print: stock, paints: {
      wall: [P => {
        trim(P);
        P.layer(g => D.rect(g, 0.36, 0.38, 4.28, 0.68, 0.09), C.wall);
        type(P, 'Website test', 2.5, 0.54, 46, ink);
      }, trim, trim, trim],
      roof(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -2.32, 0.17, 4.64, 2.65, 0.12), C.stone);
        P.layer(g => {
          D.ell(g, -1.18, 1.57, 0.61, 0.61);
          for (const y of [1.1, 1.46, 1.82]) D.poly(g, [[-0.74, y], [0.05, y + 0.14],
            [0.91, y], [1.86, y + 0.18], [1.86, y + 0.31], [0.91, y + 0.13],
            [0.05, y + 0.27], [-0.74, y + 0.13]]);
        }, C.timber);
        type(P, number, -1.18, 1.37, 59, C.path);
        P.layer(g => {
          for (const x of [-1.46, -0.49, 0.48, 1.45]) D.rect(g, x - 0.39, 0.36, 0.78, 0.32, 0.07);
        }, C.wall);
      },
    },
  });
  counter.position.x = 3.6;
  counter.name = 'Parcel tracking counter';
  seat.group.rotation.y = 0;
  seat.pivot.add(counter);

  const browser = makeCard([[-2.34, 0], [2.34, 0], [2.34, 2.58], [2.13, 2.8],
    [-0.68, 2.8], [-0.9, 3.1], [-2.09, 3.1], [-2.34, 2.87]], {
    ...stock, seed: 3331, paint(P) {
      P.fill(rust);
      P.layer(g => D.rect(g, -2.1, 0.13, 4.2, 2.04, 0.11), C.wall);
      P.layer(g => D.rect(g, -1.91, 2.34, 2.89, 0.26, 0.1), ink);
      P.layer(g => D.ell(g, 1.74, 2.47, 0.15, 0.15), C.gold);
      P.layer(g => D.poly(g, [[-1.85, 0.67], [-1.21, 0.43], [-0.70, 0.76],
        [-0.70, 1.50], [-1.34, 1.72], [-1.85, 1.39]]), ink);
      P.layer(g => D.poly(g, [[-1.85, 0.67], [-1.21, 0.43], [-1.21, 1.18], [-1.85, 1.39]]), C.timber);
      P.layer(g => D.poly(g, [[-1.85, 1.39], [-1.21, 1.18], [-0.70, 1.50], [-1.34, 1.72]]), C.stone);
      P.layer(g => D.poly(g, [[-1.64, 1.05], [-1.42, 0.98], [-1.42, 1.25],
        [-0.91, 1.57], [-1.13, 1.65], [-1.64, 1.32]]), C.gold);
      type(P, 'Parcel ' + number, 0.55, 1.32, 44, ink);
      type(P, 'Dispatched', 0.55, 0.67, 41, ink);
    },
  });
  browser.position.set(0, 0.04, -1.2);
  counter.userData.top.add(browser);

  const ticket = makeCard([[-2.12, 0], [2.12, 0], [2.12, 0.9], [1.99, 1.04],
    [2.12, 1.18], [2.12, 2.09], [-2.12, 2.09], [-2.12, 1.18], [-1.99, 1.04], [-2.12, 0.9]], {
    ...stock, seed: 3332, paint(P) {
      P.fill(C.plaza);
      P.layer(g => D.rect(g, -1.88, 0.29, 1.22, 1.50, 0.09), rust);
      type(P, number, -1.27, 0.77, 77, C.path);
      type(P, 'Parcel', 0.70, 1.38, 43, ink);
      P.layer(g => D.rect(g, -0.43, 0.39, 2.32, 0.70, 0.15), ink);
      type(P, 'Track parcel', 0.73, 0.61, 34, C.path);
    },
  });
  ticket.name = 'Tracking ticket';
  ticket.position.set(0, 0.09, 0.085);
  browser.add(ticket);

  let turn = 0, target = 0;
  const follow = p => {
    counter.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.4, 0.98);
    browser.rotation.x = (open - 1) * Math.PI / 2 - open * 0.11;
    ticket.rotation.x = open * turn * (Math.PI / 2 + 0.11);
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { turn = target; follow(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return `Parcel ${number} · ${target ? 'Dispatched' : 'Ready to track'}`;
    },
    step(dt) {
      if (turn === target) return;
      turn = H.THREE.MathUtils.damp(turn, target, 10, dt);
      if (Math.abs(turn - target) < 0.002) turn = target;
      follow(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
