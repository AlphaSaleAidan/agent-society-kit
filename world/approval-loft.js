import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

function caption(P, words, x, y, size, ink) {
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

export function addApprovalLoft(H, C, rose, seat) {
  const plum = mix(rose, C.ink, 0.70);
  const stock = { paper: H.paper, thickness: 0.052, edgeWidth: 0.037, pxPerUnit: 72 };
  const hatch = [[-1.6,0],[1.6,0],[1.6,1.36],[1.21,1.89],[0.65,2.12],[-0.65,2.12],[-1.21,1.89],[-1.6,1.36]];
  const sill = 0.78;
  const loft = boxFold({ ...stock, print: stock, w: 4.55, d: 2.85, wallH: 3.22, roofH: 1.35,
    seed: 6710, holes: { front: [hatch.map(([x,y]) => [x*0.98, sill+y*0.98+0.02])] },
    paints: {
      front(P) {
        P.fill(rose);
        P.layer(g => g.fillRect(-2.28, 0.09, 4.56, 0.57), plum);
        caption(P, 'Pigeon post', 0, 0.38, 43, C.wall);
        P.layer(g => { for (const x of [-1.95,1.95]) {
          D.poly(g, [[x-0.16,0.99],[x+0.16,0.99],[x+0.16,2.6],[x,2.86],[x-0.16,2.6]]);
        } }, C.wall);
      },
      gable(P) {
        const x = (P.box.x0 + P.box.x1) / 2;
        P.fill(rose);
        P.layer(g => D.ell(g, x, 2.88, 0.77, 0.77), C.wall);
        P.layer(g => D.ell(g, x, 2.88, 0.52, 0.52), plum);
        P.layer(g => { for (const dx of [-0.22,0.12]) g.fillRect(x+dx, 2.37, 0.10, 1.02); }, C.gold);
      },
      roof(P) {
        P.fill(plum);
        for (const y of [0.81,0.03]) {
          P.layer(g => { for (let i = -2; i <= 2; i++) {
            const x = i * 0.94;
            D.poly(g, [[x-0.44,y+0.92],[x+0.44,y+0.92],[x+0.44,y+0.27],[x,y],[x-0.44,y+0.27]]);
          } }, mix(rose, plum, y > 0.5 ? 0.26 : 0.48));
        }
        P.layer(g => g.fillRect(-2.4, P.box.y1-0.13, 4.8, 0.13), C.gold);
      },
    },
  });
  loft.name = 'Social Playbook pigeon loft';
  loft.position.x = 3.25;
  seat.pivot.add(loft);

  const invitation = makeCard([[-1.82,0],[1.82,0],[1.82,2.35],[-1.82,2.35]], {
    ...stock, seed: 6722, paint(P) {
      P.fill(plum);
      P.layer(g => D.rect(g, -1.34, 0.25, 2.68, 1.43, 0.08), C.plaza);
      P.layer(g => {
        D.poly(g, [[0,1.08],[-0.45,1.20],[-0.59,1.49],[-0.23,1.44]]);
        D.poly(g, [[0,1.08],[0.19,1.52],[0.54,1.57],[0.42,1.27]]);
      }, C.green);
      caption(P, 'Seed swap', 0, 0.75, 46, plum);
    },
  });
  invitation.position.set(0, sill - 0.10, -0.23);
  loft.add(invitation);

  const door = makeCard(hatch, { ...stock, seed: 6724, paint(P) {
    P.fill(C.wall);
    P.layer(g => D.poly(g, [[-1.56,1.33],[0,0.56],[1.56,1.33],[1.18,1.85],[0.65,2.07],[-0.65,2.07],[-1.18,1.85]]), C.plaza);
    P.layer(g => D.ell(g, 0, 0.64, 0.28, 0.28), rose);
    caption(P, 'DRAFT', 0, 1.41, 62, plum);
    P.layer(g => { for (const x of [-1.08,0.82]) D.rect(g, x, 0, 0.26, 0.4, 0.06); }, C.gold);
  }, back(P) {
    P.fill(rose);
    P.layer(g => { for (const x of [-1.30,1.10]) g.fillRect(x, 0, 0.20, 1.74); }, C.wall);
  } });
  door.position.set(0, sill, 0.09);
  loft.add(door);

  // The bird packs head-down inside the hatch. The inner crease lifts it as the hatch becomes a perch.
  const bird = makeCard([[-1.24,1.03],[-0.62,0.88],[-0.97,1.38],[-0.28,1.08],[0.11,0.92],
    [0.30,1.30],[0.55,1.47],[0.81,1.41],[0.91,1.23],[1.19,1.12],[0.92,1.00],[0.79,0.57],
    [0.51,0.37],[0.41,0.04],[0.05,0.04],[0.13,0.34],[-0.36,0.42],[-0.66,0.59],[-1.30,0.72]], {
    ...stock, seed: 6728, back: 'mirror', paint(P) {
      P.fill(C.wall);
      P.layer(g => D.poly(g, [[-0.84,1.26],[-0.25,1.00],[0.19,0.85],[0.04,0.59],[-0.32,0.61],[-0.66,0.89]]), C.stone);
      P.layer(g => D.poly(g, [[0.89,1.21],[1.19,1.12],[0.91,1.02]]), C.gold);
      P.layer(g => D.ell(g, 0.69, 1.22, 0.069, 0.069), plum);
      P.layer(g => D.rect(g, -0.16, 0.19, 0.77, 0.43, 0.035), plum);
      P.layer(g => D.poly(g, [[-0.13,0.59],[0.23,0.33],[0.58,0.59]]), rose);
      P.layer(g => D.ell(g, 0.23, 0.34, 0.095, 0.095), C.gold);
    },
  });
  bird.position.set(0, 1.55, -0.08);
  door.add(bird);

  let progress = 0, target = 0;
  function pose(p) {
    loft.userData.follow(p);
    const t = H.THREE.MathUtils.smoothstep(progress, 0, 1) * H.THREE.MathUtils.smoothstep(p, 0.45, 1);
    door.rotation.x = 1.55*t;
    bird.rotation.x = -Math.PI + (Math.PI-1.55)*H.THREE.MathUtils.smoothstep(t, 0.42, 1);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1-target;
      if (reduced) { progress = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'Practice post · With the owner’s seal, the seed-swap invitation is ready to send.'
        : 'Practice post · The seed-swap invitation stays a draft until the owner approves it.';
    },
    step(dt) {
      if (progress === target) return;
      progress += Math.sign(target-progress) * Math.min(dt/0.62, Math.abs(target-progress));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
