import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { hinge, makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function updateWaitingProofs(waiting, events) {
  for (const e of events) {
    if (e.type !== 'order.state' || !e.order || !e.to) continue;
    if (e.to === 'ready-for-check') waiting.add(e.order);
    else waiting.delete(e.order);
  }
}

export function addProofTray(H, C, red, seat) {
  const w = 3.8, d = 3.1, h = 1.42, binding = mix(red, C.ink, 0.55);
  const print = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 52 };
  function nameplate(P, words, x, y, size, color) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(words, 0, 0);
      g.restore();
    }, color);
  }
  function casePrint(P) {
    P.fill(red);
    P.layer(g => {
      g.fillRect(0, 0, P.box.w, 0.18);
      g.fillRect(0, h - 0.20, P.box.w, 0.20);
    }, binding);
  }
  const tray = prismFold([[0, 0], [w, 0], [w, -d], [0, -d]], {
    h, paper: H.paper, print, thickness: 0.065, seed: 1719,
    paints: {
      wall: [P => {
        casePrint(P);
        P.layer(g => D.rect(g, 0.34, 0.30, 3.12, 0.82, 0.12), C.gold);
        P.layer(g => D.rect(g, 0.47, 0.40, 2.86, 0.62, 0.06), C.wall);
        nameplate(P, 'PROOFS', w / 2, 0.51, 49, C.ink);
      }, casePrint, casePrint, casePrint],
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -1.75, 0.14, 3.50, 2.82, 0.10), C.timber);
        P.layer(g => D.rect(g, -1.59, 0.27, 3.18, 2.56, 0.08), C.stone);
        P.layer(g => {
          for (const x of [-1.68, 1.68]) g.fillRect(x - 0.08, 0.37, 0.16, 2.36);
        }, C.gold);
      },
    },
  });
  tray.name = 'Blind proof tray';
  tray.position.x = -3.05;
  seat.pivot.add(tray);
  const slip = makeCard([[-1.44, 0], [1.44, 0], [1.44, 2.52], [1.30, 2.68],
    [0.39, 2.68], [0.17, 2.39], [-1.44, 2.39]], {
    ...print, paper: H.paper, thickness: 0.055, seed: 1740, folds: ['bottom'],
    paint(P) {
      P.fill(C.wall);
      P.layer(g => g.fillRect(-1.44, 2.21, 2.88, 0.5), red);
      P.layer(g => g.fillRect(-1.18, 0.32, 0.17, 1.62), C.gold);
      P.layer(g => g.fillRect(-0.77, 1.1, 0.78, 0.78), binding);
      P.layer(g => g.fillRect(-0.62, 1.25, 0.48, 0.48), C.wall);
      P.layer(g => {
        g.fillRect(0.28, 1.59, 0.88, 0.15);
        g.fillRect(0.28, 1.26, 0.58, 0.15);
      }, C.timber);
      nameplate(P, 'TO TEST', 0.18, 0.48, 46, binding);
    },
  });
  slip.name = 'Anonymous test slip';
  const tab = hinge(slip, { open: 0, size: 0.18, flat: -Math.PI / 2, rest: -0.18 });
  tab.group.position.set(0, 0.10, 1.29);
  tray.userData.top.add(tab.group);
  const figure = seat.pivot.children[0];
  figure.userData.follow = p => {
    tray.userData.follow(p);
    // Keep the ticket against the lid until the tray itself has opened.
    tab.group.rotation.x = -tab.p * 1.39 * (1 - H.THREE.MathUtils.smoothstep(p, 0.62, 1));
  };
  figure.userData.follow(seat.p);
  return {
    showWaiting(hasProof, reducedMotion) {
      const open = Number(hasProof);
      if (open === tab.open) return;
      if (reducedMotion) tab.reset(open);
      else tab.set(open);
      figure.userData.follow(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    step(dt) {
      if (!tab.pending && tab.spring.atRest) return;
      tab.update(dt);
      figure.userData.follow(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
