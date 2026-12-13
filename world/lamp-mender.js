import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, x, y, size, color) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(words, 0, 0);
    g.restore();
  }, color);
}

export function addLampMender(H, C, green, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 72, thickness: 0.055, edgeWidth: 0.032 };
  const dark = mix(green, C.ink, 0.72);
  function binding(P) {
    P.fill(green);
    P.layer(g => g.fillRect(0, 0.11, P.box.w, 0.21), dark);
    P.layer(g => g.fillRect(0, 1.55, P.box.w, 0.12), C.gold);
  }
  const bench = prismFold([[0,0],[5.2,0],[5.2,-2.8],[0,-2.8]], {
    ...stock, print: stock, h: 1.8, seed: 5800, paints: {
      wall: [P => {
        binding(P);
        P.layer(g => D.rect(g, 0.18, 0.37, 4.84, 1.14, 0.13), C.wall);
        lettering(P, 'Hotfix', 1.14, 0.96, 50, dark);
        P.layer(g => {
          g.fillRect(2.13, 0.61, 0.78, 0.14);
          g.fillRect(4.05, 0.61, 0.65, 0.14);
          for (const x of [2.85, 4.1]) D.ell(g, x, 0.68, 0.23, 0.23);
        }, C.timber);
        P.layer(g => D.ell(g, 4.1, 0.68, 0.13, 0.13), C.gold);
      }, binding, binding, binding],
      roof(P) {
        P.fill(C.timber);
        P.layer(g => D.rect(g, -2.43, 0.12, 4.86, 2.51, 0.12), dark);
        P.layer(g => D.rect(g, -2.27, 0.38, 1.92, 1.99, 0.1), C.path);
        P.layer(g => g.fillRect(-2.12, 1.97, 1.62, 0.20), green);
        lettering(P, 'V2', -1.31, 1.46, 74, dark);
        lettering(P, 'Lamp test', -1.31, 0.76, 34, dark);
      },
    },
  });
  bench.name = 'Lamp mender’s bench';
  bench.position.set(3.38, 0, 0);
  seat.group.rotation.y = 0;
  seat.pivot.add(bench);

  const blade = makeCard([[-0.20,-0.10],[-0.10,-0.21],[1.29,-0.16],[1.41,0],
    [1.29,0.16],[-0.10,0.21],[-0.20,0.10]], {
    ...stock, seed: 5811, folds: [], paint(P) {
      P.fill(C.gold);
      P.layer(g => D.rect(g, 0.28, -0.10, 0.76, 0.20, 0.08), green);
      P.layer(g => D.ell(g, 0, 0, 0.105, 0.105), C.wall);
    },
  });
  blade.position.set(2.85 - 2.6, 0.68, 0.075);
  blade.name = 'Brass contact';
  bench.add(blade);

  function casing(P) {
    P.fill(dark);
    P.layer(g => D.rect(g, 0.08, 0.14, P.box.w - 0.16, 1.80, 0.09), green);
    P.layer(g => g.fillRect(0, 0.15, P.box.w, 0.16), C.gold);
  }
  const lamp = prismFold([[0,0],[1.86,0],[1.86,-1.22],[0,-1.22]], {
    ...stock, print: stock, h: 2.06, roof: 'pyramid', roofH: 0.89, seed: 5820, paints: {
      wall: [P => {
        casing(P);
        P.layer(g => D.rect(g, 0.15, 0.37, 1.56, 1.50, 0.08), C.gold);
        P.layer(g => D.poly(g, [[0.35,1.12],[0.93,1.79],[1.51,1.12],[0.93,0.46]]), C.path);
        P.layer(g => D.poly(g, [[0.67,1.06],[0.93,1.50],[1.20,1.06],[0.93,0.75]]), C.window);
      }, casing, casing, casing],
      roof(P) {
        P.fill(green);
        P.layer(g => g.fillRect(0, 0.08, P.box.w, 0.18), dark);
        P.layer(g => D.poly(g, [[P.box.w*0.37,0.27],[P.box.w*0.63,0.27],[P.box.w*0.5,0.85]]), C.gold);
      },
    },
  });
  lamp.position.set(1.1, 0.05, 0.62);
  bench.userData.top.add(lamp);

  const shutters = [-1, 1].map((side, i) => {
    const leaf = makeCard([[-0.405,0],[0.405,0],[0.405,1.59],[-0.405,1.59]], {
      ...stock, seed: 5830 + i, folds: [side < 0 ? 'left' : 'right'], back: 'mirror', paint(P) {
        P.fill(dark);
        const x = -0.315;
        P.layer(g => D.rect(g, x, 0.09, 0.63, 1.41, 0.07), green);
        P.layer(g => {
          for (const y of [0.39,0.77,1.15]) D.rect(g, x + 0.06, y, 0.51, 0.12, 0.05);
        }, dark);
      },
    });
    const crease = new H.THREE.Group();
    crease.position.set(side * 0.82, 0.32, 0.07);
    leaf.position.x = -side * 0.405;
    crease.add(leaf);
    lamp.add(crease);
    return crease;
  });

  let progress = 0, goal = 0;
  function pose(p) {
    bench.userData.follow(p);
    const upright = H.THREE.MathUtils.smoothstep(p, 0.65, 1);
    lamp.rotation.x = (upright - 1) * Math.PI / 2;
    lamp.userData.follow(upright);
    blade.rotation.z = (1 - progress) * 0.87;
    // The shutter linkage takes up its slack as the blade reaches the second contact.
    const reveal = upright * H.THREE.MathUtils.smoothstep(progress, 0.84, 1);
    shutters[0].rotation.y = -1.95 * reveal;
    shutters[1].rotation.y = 1.95 * reveal;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      goal = 1 - goal;
      if (reduced) { progress = goal; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return goal ? 'The brass strip meets the second contact. V2 passes the lamp test on the bench.'
        : 'V2 from Rollback. One loose contact leaves the lamp dark. Tap to mend it.';
    },
    step(dt) {
      if (progress === goal) return;
      progress = H.THREE.MathUtils.damp(progress, goal, 8, dt);
      if (Math.abs(progress - goal) < 0.001) progress = goal;
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
