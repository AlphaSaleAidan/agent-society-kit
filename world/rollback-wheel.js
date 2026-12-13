import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function letter(P, text, x, y, size, ink, angle = 0) {
  P.layer(g => {
    g.save();
    g.rotate(angle);
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 0, 0);
    g.restore();
  }, ink);
}

export function addRollbackWheel(H, C, green, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.052, edgeWidth: 0.032, pxPerUnit: 64 };
  const ink = mix(green, C.ink, 0.72);
  function binding(P) {
    P.fill(green);
    P.layer(g => g.fillRect(0, 0.12, P.box.w, 0.26), ink);
    P.layer(g => g.fillRect(0, 1.03, P.box.w, 0.1), C.gold);
  }
  const counter = prismFold([[0, 0], [5.8, 0], [5.8, -3], [0, -3]], {
    ...stock, print: stock, seed: 5040, h: 1.28, paints: {
      wall: [P => {
        binding(P);
        P.layer(g => D.rect(g, 0.55, 0.22, 4.7, 0.82, 0.12), C.wall);
        letter(P, 'Rollback · Lamp test', 2.9, 0.63, 40, ink);
      }, binding, binding, binding],
      roof(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -2.77, 0.12, 5.54, 2.76, 0.13), C.plaza);
        P.layer(g => D.rect(g, -2.5, 0.22, 3.36, 0.66, 0.10), ink);
        letter(P, 'Test bench', -0.82, 0.55, 39, C.path);
        letter(P, 'Reset', 1.80, 1.35, 48, ink);
      },
    },
  });
  counter.name = 'Rollback wheel';
  counter.position.x = 3.6;
  seat.group.rotation.y = 0;
  seat.pivot.add(counter);

  const mount = new H.THREE.Group();
  mount.position.set(-0.85, 0.05, -0.65);
  counter.userData.top.add(mount);
  const teeth = Array.from({ length: 48 }, (_, i) => {
    const a = i * Math.PI / 24, r = i % 4 < 2 ? 1.89 : 1.73;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const wheel = makeCard(teeth, { ...stock, seed: 5050, folds: [], paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g, 0, 0, 1.67, 1.67), C.path);
    for (const [i, label] of ['V2', 'V1'].entries()) {
      // Both stamps pass through the same aperture, upright half a turn apart.
      const angle = i * Math.PI;
      const stamp = (draw, color) => P.layer(g => {
        g.save();
        g.rotate(angle);
        draw(g);
        g.restore();
      }, color);
      stamp(g => {
        D.ell(g, -0.61, 1.34, 0.13, 0.14);
        D.poly(g, [[-0.95, 1.20], [-0.80, 1.34], [-0.43, 1.34], [-0.28, 1.20],
          [-0.37, 1.14], [-0.42, 0.75], [-0.36, 0.67], [-0.87, 0.67], [-0.81, 0.75], [-0.86, 1.14]]);
      }, ink);
      stamp(g => D.poly(g, [[-0.79, 1.14], [-0.44, 1.14], [-0.50, 0.79], [-0.73, 0.79]]), i ? C.gold : C.stone);
      if (i) stamp(g => {
        D.poly(g, [[-0.69, 0.82], [-0.68, 0.94], [-0.59, 1.05], [-0.55, 0.91], [-0.57, 0.82]]);
        for (const x of [-1.02, -0.23]) D.ell(g, x, 1.02, 0.075, 0.045);
      }, C.gold);
      letter(P, label, 0.44, 1.02, 71, ink, angle);
    }
  } });
  wheel.name = 'Version wheel';
  wheel.position.y = 1.9;
  mount.add(wheel);

  const window = [[-1.14, 2.48], [1.14, 2.48], [1.14, 3.20], [0.98, 3.40], [-0.98, 3.40], [-1.14, 3.20]];
  const face = makeCard([[-1.48, 0], [1.48, 0], [1.48, 3.42], [1.13, 3.79], [-1.13, 3.79], [-1.48, 3.42]], {
    ...stock, seed: 5051, holes: [window], paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g, -1.30, 0.20, 2.60, 3.29, 0.18), green);
      P.layer(g => D.rect(g, -1.26, 2.35, 2.52, 1.16, 0.18), C.gold);
      P.layer(g => D.ell(g, 0, 1.90, 0.28, 0.28), C.gold);
      P.layer(g => D.ell(g, 0, 1.90, 0.13, 0.13), C.timber);
      letter(P, 'LIVE', 0, 0.98, 62, C.path);
    },
  });
  face.position.z = 0.09;
  mount.add(face);

  const ticket = makeCard([[-0.86, 0], [0.86, 0], [0.86, 1.64], [0.57, 2.04], [-0.57, 2.04], [-0.86, 1.64]], {
    ...stock, seed: 5052, back(P) {
      P.fill(green);
      P.layer(g => D.rect(g, -0.72, 0.35, 1.44, 1.12, 0.14), C.path);
      letter(P, 'Tap to', 0, -0.73, 34, ink, Math.PI);
      letter(P, 'test', 0, -1.14, 44, ink, Math.PI);
    }, paint(P) {
      P.fill(C.wall);
      P.layer(g => D.rect(g, -0.86, 0.12, 1.72, 0.61, 0.06), green);
      letter(P, 'Hotfix', 0, 0.43, 40, C.path);
      letter(P, 'V2', 0, 1.13, 59, ink);
      P.layer(g => D.ell(g, 0, 1.77, 0.13, 0.13), C.timber);
    },
  });
  ticket.name = 'Hotfix ticket';
  ticket.position.set(1.80, 0.09, -0.96);
  counter.userData.top.add(ticket);

  let turn = 0, goal = 0;
  function pose(p) {
    counter.userData.follow(p);
    const up = H.THREE.MathUtils.smoothstep(p, 0.58, 0.99);
    mount.rotation.x = -Math.PI / 2 + up * 1.36;
    wheel.rotation.z = turn * Math.PI;
    ticket.rotation.x = Math.PI / 2 - up * turn * 1.80;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      goal = 1 - goal;
      if (reduced) { turn = goal; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return goal ? 'V2 leaves the lamp dark. V1 is back on live. The V2 ticket goes to Hotfix.'
        : 'Sample reset. V2 is on live. Tap to test the lamp again.';
    },
    step(dt) {
      if (turn === goal) return;
      turn = H.THREE.MathUtils.damp(turn, goal, 10, dt);
      if (Math.abs(turn - goal) < 0.002) turn = goal;
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
