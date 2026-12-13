import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

function letter(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addResetRoom(H, C, green, seat) {
  const stock = { paper: H.paper, thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 80 };
  const trim = mix(green, C.ink, 0.62);
  const room = boxFold({
    ...stock, print: stock, seed: 7240, w: 4.8, d: 2.55, wallH: 2.40, roofH: 1.35,
    paints: {
      front(P) {
        P.fill(green);
        P.layer(g => D.rect(g, -2.24, 0.12, 4.48, 2.12, 0.14), trim);
        P.layer(g => D.rect(g, -1.94, 0.37, 3.88, 1.57, 0.12), C.plaza);
        letter(P, 'ADMIT ONE', 0, 1.48, 30, green);
        letter(P, 'Next job', 0, 0.90, 56, C.ink);
      },
      gable(P) {
        const x = (P.box.x0 + P.box.x1) / 2;
        P.fill(green);
        P.layer(g => D.poly(g, [[x-0.95,0.31],[x+0.95,0.31],[x+0.95,1.77],
          [x,2.46],[x-0.95,1.77]]), trim);
        P.layer(g => {
          for (const dx of [-0.78, 0.11]) D.rect(g, x+dx, 0.62, 0.67, 1.12, 0.14);
          D.ell(g, x, 2.01, 0.19, 0.19);
        }, C.plaza);
        P.layer(g => g.fillRect(x-1.05, 0.43, 2.10, 0.14), C.gold);
      },
      roof(P) {
        P.fill(trim);
        P.layer(g => {
          for (const x of [-2.34,-1.18,-0.03,1.12,2.27]) g.fillRect(x, 0, 0.09, 1.86);
        }, green);
        P.layer(g => g.fillRect(-2.56, -0.13, 5.12, 0.13), C.gold);
      },
    },
  });
  room.name = 'Usage reset waiting room';
  room.position.x = 3.6;
  seat.pivot.add(room);

  const shutter = makeCard([[-2.03,0],[2.03,0],[2.03,1.53],[1.85,1.71],[-1.85,1.71],[-2.03,1.53]], {
    ...stock, seed: 7251, paint(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g, -1.91, 0.12, 3.82, 1.44, 0.10), C.wall);
      letter(P, 'NEW JOBS', 0, 1.19, 29, trim);
      letter(P, 'Waiting', 0, 0.67, 60, C.ink);
      P.layer(g => {
        for (const x of [-1.76,1.46]) D.rect(g, x, 0, 0.30, 0.35, 0.05);
      }, C.gold);
    },
    back(P) {
      P.fill(C.wall);
      P.layer(g => {
        for (const x of [-1.84,1.67]) g.fillRect(x, 0.08, 0.17, 1.54);
      }, C.timber);
      P.layer(g => D.poly(g, [[-0.23,0.25],[0.23,0.25],[0.23,0.86],[0.56,0.86],
        [0,1.44],[-0.56,0.86],[-0.23,0.86]]), green);
    },
  });
  shutter.name = 'Waiting shutter';
  shutter.position.set(0, 0.31, 0.072);
  room.add(shutter);

  const roof = room.userData.parts.roofFront;
  function roofTab(outline, x, name, seed, motif) {
    const tab = makeCard(outline, { ...stock, seed, folds: [], paint(P) {
      P.fill(C.plaza);
      motif(P);
      P.layer(g => D.rect(g, -1.08, 0.06, 2.16, 0.54, 0.10), trim);
      letter(P, name, 0, 0.33, 31, C.path);
    } });
    tab.position.set(x, 0.08, 0.09);
    tab.name = name;
    roof.add(tab);
    return tab;
  }
  const week = roofTab([[-1.14,0],[1.14,0],[1.14,1.75],[0.83,1.75],[0.83,1.97],
    [0.53,1.97],[0.53,1.75],[-0.53,1.75],[-0.53,1.97],[-0.83,1.97],[-0.83,1.75],[-1.14,1.75]],
  -1.22, 'Weekly reset', 7252, P => {
    P.layer(g => g.fillRect(-1.13, 1.44, 2.26, 0.27), green);
    P.layer(g => {
      for (let day = 0; day < 6; day++) g.fillRect(-0.90 + day % 4 * 0.46, 1.13 - Math.floor(day / 4)*0.31, 0.32, 0.21);
    }, C.timber);
    P.layer(g => D.rect(g, 0.02, 0.77, 0.36, 0.31, 0.07), C.gold);
  });
  const seal = roofTab([[-1.14,0],[1.14,0],[1.14,1.20],[0.57,1.42],[0.36,1.79],
    [0,1.97],[-0.36,1.79],[-0.57,1.42],[-1.14,1.20]], 1.22, 'Owner’s go', 7253, P => {
    P.layer(g => D.poly(g, [[-0.53,1.22],[-0.13,1.08],[0.18,1.20],[0.59,1.04],
      [0.39,0.68],[0.05,0.87],[-0.38,0.68]]), green);
    P.layer(g => D.ell(g, 0, 1.32, 0.48, 0.48), C.gold);
    letter(P, 'A', 0, 1.32, 58, C.ink);
  });

  let release = null, open = 0;
  function pose(p) {
    room.userData.follow(p);
    shutter.rotation.x = open * 1.68 * H.THREE.MathUtils.smoothstep(p, 0.38, 0.95);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    select(mesh, reduced) {
      if (mesh === week || mesh === seal) release = mesh;
      else if (release) release = null;
      else return 'New jobs wait here. Tap the calendar or the owner’s seal to try a release.';
      if (reduced) { open = release ? 1 : 0; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      if (!release) return 'The shutter is closed again. Try either roof tab.';
      return (release === week ? 'The week turns. Usage resets.' : 'The owner gives the go-ahead before the reset.')
        + ' The next job may start. Tap the shutter to try again.';
    },
    step(dt) {
      const target = release ? 1 : 0;
      if (open === target) return;
      open += Math.sign(target-open) * Math.min(Math.abs(target-open), dt / 0.48);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
