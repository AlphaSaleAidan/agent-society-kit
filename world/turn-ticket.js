import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function letter(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addTurnTicket(H, C, green, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 76, edgeWidth: 0.04, thickness: 0.06 };
  const dark = mix(green, C.ink, 0.66);
  function bands(P) {
    P.fill(green);
    P.layer(g => {
      g.fillRect(0, 0.12, P.box.w, 0.19);
      g.fillRect(0, 1.05, P.box.w, 0.16);
    }, dark);
    P.layer(g => g.fillRect(0, 0.32, P.box.w, 0.09), C.gold);
  }
  const counter = prismFold([[0,0],[5,0],[5,-2.4],[0,-2.4]], {
    ...stock, print: stock, h: 1.38, seed: 6530,
    paints: {
      wall: [P => {
        bands(P);
        P.layer(g => D.rect(g, 0.32, 0.44, 4.36, 0.74, 0.1), C.path);
        letter(P, 'FAST GRADE', 2.5, 0.81, 48, dark);
      }, bands, bands, bands],
      roof(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -2.31, 0.12, 4.62, 2.16, 0.12), C.gold);
        P.layer(g => D.rect(g, -2.19, 0.24, 4.38, 1.92, 0.09), dark);
        letter(P, 'Turn the ticket', 0, 0.58, 34, C.path);
      },
    },
  });
  counter.position.set(3.65, 0, 0.3);
  counter.name = 'Fast Grade counter';
  seat.pivot.add(counter);

  const surround = makeCard([[-2.25,0],[2.25,0],[2.25,2.84],[2.04,3.09],[0.56,3.09],
    [0.37,3.33],[-0.37,3.33],[-0.56,3.09],[-2.04,3.09],[-2.25,2.84]], {
    ...stock, seed: 6540, folds: ['bottom'], holes: [[[-1.91,0.18],[1.91,0.18],[1.91,2.77],[-1.91,2.77]]],
    paint(P) {
      P.fill(dark);
      P.layer(g => {
        for (const x of [-2.19,1.98]) g.fillRect(x, 0.19, 0.21, 2.56);
        g.fillRect(-1.89, 2.84, 3.78, 0.13);
      }, green);
      P.layer(g => {
        for (const x of [-2.08,2.08]) D.ell(g, x, 2.84, 0.11, 0.11);
        D.ell(g, 0, 3.07, 0.19, 0.19);
      }, C.gold);
    },
  });
  counter.userData.top.add(surround);

  function ticketPrint(P, review) {
    P.fill(C.gold);
    P.layer(g => D.rect(g, -1.68, 0.34, 3.36, 2.27, 0.13), C.path);
    P.layer(g => D.rect(g, -1.56, 1.04, 3.12, 1.37, 0.08), review ? green : dark);
    if (review) {
      P.layer(g => D.poly(g, [[-1.33,1.73],[-1.19,1.88],[-0.98,1.66],
        [-0.56,2.12],[-0.40,1.97],[-0.96,1.34]]), C.path);
      letter(P, 'Signed', 0.51, 1.73, 45, C.path);
    } else {
      P.layer(g => D.poly(g, [[-1.31,1.85],[-0.92,2.20],[-0.53,1.85],
        [-0.64,1.35],[-1.20,1.35]]), C.gold);
      P.layer(g => D.poly(g, [[-1.13,1.82],[-0.92,2.02],[-0.72,1.82],
        [-0.82,1.54],[-1.03,1.54]]), C.path);
      letter(P, 'V2 lit', 0.49, 1.73, 48, C.path);
    }
    letter(P, review ? 'One reviewer' : 'Lamp test', 0, 0.72, 38, dark);
  }
  // The narrow tongues turn in the crown and sill. The clipped shoulders clear both uprights.
  const ticket = makeCard([[-0.1,0.04],[0.1,0.04],[0.1,0.26],[1.56,0.26],[1.8,0.50],
    [1.8,1.28],[1.62,1.47],[1.8,1.66],[1.8,2.43],[1.56,2.67],[0.1,2.67],
    [0.1,2.89],[-0.1,2.89],[-0.1,2.67],[-1.56,2.67],[-1.8,2.43],[-1.8,1.66],
    [-1.62,1.47],[-1.8,1.28],[-1.8,0.50],[-1.56,0.26],[-0.1,0.26]], {
    ...stock, seed: 6541, folds: [], backRes: 1, paint: P => ticketPrint(P, false), back: P => ticketPrint(P, true),
  });
  ticket.name = 'Two-sided lamp ticket';
  ticket.position.z = stock.thickness;
  surround.add(ticket);

  let target = 0, progress = 0;
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    counter.userData.follow(p);
    const upright = smooth(p, 0.63, 1);
    surround.rotation.x = (upright - 1) * Math.PI / 2;
    ticket.rotation.y = Math.PI * smooth(progress, 0, 1) * upright;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { progress = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Practice ticket · One reviewer checks the lamp result and signs.'
        : 'Practice ticket · Close the mended contact. The V2 lamp lights and passes its test.';
    },
    step(dt) {
      if (progress === target) return;
      progress += Math.sign(target - progress) * Math.min(dt / 0.55, Math.abs(target - progress));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
