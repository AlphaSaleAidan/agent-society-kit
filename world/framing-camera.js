import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

const circle = (radius, angle) => [radius * Math.cos(angle), radius * Math.sin(angle)];
const ring = (radius, n) => Array.from({ length: n }, (_, i) => circle(radius, i * 2 * Math.PI / n));

// Both shots pull from the same dies. The close crop centres on the loft opening.
function contactPrint(P, C, teal, dark, close) {
  P.fill(C.wall);
  const exposure = (draw, ink) => P.layer(g => {
    g.save();
    g.beginPath();
    g.rect(-1.13, 0.48, 2.26, 1.42);
    g.clip();
    g.translate(0, 1.19);
    if (close) { g.scale(2.65, 2.65); g.translate(-0.12, -0.05); }
    draw(g);
    g.restore();
  }, ink);
  exposure(g => g.fillRect(-1.4, -1, 2.8, 2), mix(teal, C.path, 0.62));
  exposure(g => D.poly(g, [[-0.79,-0.73],[0.79,-0.73],[0.79,0.18],
    [0,0.61],[-0.79,0.18]]), C.wall);
  exposure(g => D.poly(g, [[-0.97,0.16],[0,0.71],[0.97,0.16],[0.91,0.05],
    [0,0.52],[-0.91,0.05]]), teal);
  exposure(g => D.ell(g, 0.12, 0.05, 0.39, 0.39), dark);
  exposure(g => {
    D.poly(g, [[-0.16,0.06],[-0.26,0.16],[-0.21,-0.04],[0,-0.12],[0.17,-0.08],[0.21,0.02]]);
    D.ell(g, 0.06, 0, 0.18, 0.12);
    D.ell(g, 0.19, 0.12, 0.11, 0.12);
    D.poly(g, [[0.26,0.16],[0.38,0.11],[0.27,0.08]]);
  }, C.gold);
  exposure(g => D.ell(g, 0.22, 0.15, 0.023, 0.023), C.ink);
  exposure(g => D.poly(g, [[-0.11,0.03],[0.11,0.04],[0.05,-0.045],[-0.055,-0.065]]), C.path);
  P.layer(g => {
    g.save();
    g.translate(0, 0.12);
    g.scale(0.01, -0.01);
    g.font = 'bold 32px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(close ? 'CLOSE' : 'LOFT', 0, 0);
    g.restore();
  }, dark);
}

export function addFramingCamera(H, C, teal, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.04, pxPerUnit: 72 };
  const dark = mix(teal, C.ink, 0.62);
  function binding(P) {
    const w = P.box.w;
    P.fill(teal);
    P.layer(g => {
      g.fillRect(0, 0, w, 0.26);
      g.fillRect(0, 2.02, w, 0.44);
    }, dark);
    P.layer(g => g.fillRect(0, 2.13, w, 0.09), C.gold);
  }
  const body = prismFold([[0,0],[5,0],[5,-2.45],[0,-2.45]], {
    ...stock, print: stock, seed: 3510, h: 2.46, paints: {
      wall: [P => {
        binding(P);
        P.layer(g => D.rect(g, 3.37, 1.48, 1.24, 0.67, 0.12), C.wall);
        P.layer(g => D.rect(g, 3.51, 1.61, 0.96, 0.41, 0.08), dark);
        P.layer(g => {
          for (const x of [3.58, 3.87, 4.16]) g.fillRect(x, 0.48, 0.12, 0.59);
        }, dark);
      }, binding, binding, binding],
      roof(P) {
        P.fill(dark);
        P.layer(g => D.rect(g, -2.36, 0.14, 4.72, 2.17, 0.15), teal);
        P.layer(g => D.rect(g, -2.20, 1.66, 4.40, 0.42, 0.12), dark);
        P.layer(g => D.ell(g, 1.73, 0.57, 0.44, 0.36), C.gold);
        P.layer(g => D.rect(g, 1.43, 0.51, 0.60, 0.13, 0.04), dark);
      },
    },
  });
  body.name = 'Studio framing camera';
  body.position.x = 3.55;
  seat.group.rotation.y = 0.12;
  seat.pivot.add(body);

  // The lens mount is laminated straight onto the front wall.
  const mount = makeCard(ring(1.13, 12), { ...stock, seed: 3540, folds: [], paint(P) {
    P.fill(dark);
    P.layer(g => D.poly(g, ring(1.05, 12)), C.gold);
    P.layer(g => D.poly(g, ring(0.90, 12)), C.timber);
  } });
  mount.position.set(-0.62, 1.23, stock.thickness);
  body.add(mount);
  const lens = makeCard(ring(0.87, 8), { ...stock, seed: 3541, folds: [], paint(P) {
    P.fill(C.ink);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, b = a + Math.PI / 3;
      P.layer(g => D.poly(g, [circle(0.78, a), circle(0.78, b),
        circle(0.32, b + 0.46), circle(0.32, a + 0.46)]),
      mix(dark, teal, (i + 1) / 7));
    }
  } });
  lens.position.z = stock.thickness;
  mount.add(lens);

  const prints = [false, true].map((close, i) => {
    const card = makeCard([[-1.23,0],[1.23,0],[1.23,1.94],[1.14,2.03],[-1.23,2.03]], {
      ...stock, seed: 3542 + i, paint: P => contactPrint(P, C, teal, dark, close),
    });
    card.position.set((i - 0.5) * 2.49, 0.065, -0.72);
    body.userData.top.add(card);
    return card;
  });
  const follow = p => {
    body.userData.follow(p);
    prints.forEach((card, i) => {
      const raised = H.THREE.MathUtils.smoothstep(p, 0.55 + 0.07 * i, 0.93 + 0.07 * i);
      card.rotation.x = Math.PI / 2 - 1.78 * raised;
    });
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
