import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function letter(P, text, x, y, height, color, inverted = false) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    if (inverted) g.rotate(Math.PI);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + height + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, color);
}

export function addTicketOffice(H, C, rust, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 74 };
  const ink = mix(rust, C.ink, 0.76);
  const windows = [
    { x: -1.38, label: 'A', invitation: 'Continue', sales: 1 },
    { x: 1.38, label: 'B', invitation: 'Book a seat', sales: 3 },
  ];
  function siding(P) {
    P.fill(rust);
    P.layer(g => {
      for (let x = 0.12; x < P.box.w; x += 0.82) g.fillRect(x, 0, 0.34, 2.6);
    }, mix(rust, C.gold, 0.4));
    P.layer(g => g.fillRect(0, 0.10, P.box.w, 0.22), ink);
    P.layer(g => g.fillRect(0, 2.39, P.box.w, 0.21), C.wall);
  }
  const booth = prismFold([[0,0],[5.8,0],[5.8,-2.5],[0,-2.5]], {
    ...stock, print: stock, h: 2.6, seed: 5420, paints: {
      wall: [P => {
        siding(P);
        for (const { x, label, sales } of windows) {
          const cx = x + 2.9;
          P.layer(g => D.rect(g, cx-1.26, 0.37, 2.52, 2.02, 0.18), ink);
          P.layer(g => D.rect(g, cx-1.15, 0.45, 2.30, 1.85, 0.12), C.wall);
          letter(P, label + ' · 2 merits', cx, 2.0, 36, ink);
          P.layer(g => {
            for (let n = 0; n < sales; n++) {
              const u = cx + (n - (sales-1)/2) * 0.65;
              D.poly(g, [[u-0.26,1.12],[u+0.26,1.12],[u+0.26,1.27],[u+0.18,1.33],
                [u+0.26,1.40],[u+0.26,1.56],[u-0.26,1.56],[u-0.26,1.40],[u-0.18,1.33],[u-0.26,1.27]]);
            }
          }, rust);
          letter(P, sales === 1 ? '1 ticket' : sales + ' tickets', cx, 0.79, 38, ink);
        }
      }, siding, siding, siding],
      roof(P) {
        P.fill(ink);
        for (let x = -2.9; x < 2.89; x += 0.97) {
          P.layer(g => g.fillRect(x, 0, 0.47, 2.5), rust);
        }
        P.layer(g => D.rect(g, -2.26, 0.13, 4.52, 0.85, 0.24), C.plaza);
        letter(P, '10 visits each', 0, 0.55, 54, ink);
      },
    },
  });
  booth.name = 'Hare Fair ticket office';
  booth.position.x = 3.7;
  seat.group.rotation.y = 0;
  seat.pivot.add(booth);

  // The ears and the nameplate share a die. Its straight foot is glued across the roof.
  const crest = makeCard([[-2.65,0],[2.65,0],[2.78,0.2],[2.78,0.83],[2.48,1.15],
    [0.74,1.15],[0.77,1.47],[0.57,1.70],[0.86,2.38],[0.82,2.60],[0.60,2.57],
    [0.13,1.85],[-0.10,1.85],[-0.34,2.65],[-0.53,2.83],[-0.70,2.67],
    [-0.62,1.71],[-0.80,1.46],[-0.74,1.15],[-2.48,1.15],[-2.78,0.83],[-2.78,0.2]], {
    ...stock, seed: 5440, paint(P) {
      P.fill(C.wall);
      P.layer(g => {
        D.poly(g, [[-0.51,1.76],[-0.57,2.57],[-0.29,1.83]]);
        D.poly(g, [[0.27,1.80],[0.72,2.43],[0.46,1.73]]);
      }, rust);
      P.layer(g => {
        for (const x of [-0.37,0.37]) D.ell(g, x, 1.48, 0.075, 0.09);
        D.poly(g, [[-0.12,1.37],[0.12,1.37],[0,1.23]]);
        D.rect(g, -2.64, 0.11, 5.28, 0.89, 0.29);
      }, ink);
      letter(P, 'Hare Fair', 0, 0.54, 76, C.plaza);
      P.layer(g => {
        for (const x of [-2.09,2.09]) D.poly(g, [[x-0.18,0.54],[x,0.77],[x+0.18,0.54],[x,0.31]]);
      }, C.gold);
    },
  });
  crest.position.set(0, stock.thickness, -0.42);
  booth.userData.top.add(crest);

  const flaps = windows.map(({ x, invitation }, i) => {
    const flap = makeCard([[-1.20,0],[1.20,0],[1.20,1.10],[1.03,1.26],[-1.03,1.26],[-1.20,1.10]], {
      ...stock, folds: ['bottom'], seed: 5441+i, backRes: 1,
      back(P) {
        P.fill(C.gold);
        P.layer(g => D.rect(g, -1.07, 0.20, 2.14, 0.84, 0.18), C.plaza);
        letter(P, invitation, 0, 0.62, 36, ink, true);
      },
      paint(P) {
        P.fill(rust);
        P.layer(g => D.rect(g, -1.1, 0.32, 2.2, 0.79, 0.2), ink);
        letter(P, invitation, 0, 0.71, 37, C.path);
        P.layer(g => D.rect(g, -0.34, 0.08, 0.68, 0.12, 0.05), C.gold);
      },
    });
    flap.position.set(x, 0.45, 0.085);
    booth.add(flap);
    return flap;
  });

  let turn = 0, target = 0;
  function follow(p) {
    booth.userData.follow(p);
    // As the lid closes, the sign stays parallel to the front wall in the folded stack.
    crest.rotation.x = -Math.PI / 2 - booth.userData.top.parent.rotation.x;
    for (const flap of flaps) flap.rotation.x = turn * 1.78 * H.THREE.MathUtils.smoothstep(p, 0.55, 0.98);
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { turn = target; follow(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Sample sales from 10 visits each. “Continue” sells 1 ticket. “Book a seat” sells 3.'
        : 'Same fair, same price, two invitations. Tap to count the sample sales.';
    },
    step(dt) {
      if (turn === target) return;
      turn = H.THREE.MathUtils.damp(turn, target, 10, dt);
      if (Math.abs(turn-target) < 0.002) turn = target;
      follow(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
