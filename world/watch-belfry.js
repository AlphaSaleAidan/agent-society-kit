import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';

function label(g, words, y, size) {
  g.save();
  g.translate(0, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(words, 0, 0);
  g.restore();
}

export function addWatchBelfry(H, C, blue, seat) {
  const ink = mix(blue, C.ink, 0.48);
  const stock = { paper: H.paper, pxPerUnit: 90, thickness: 0.045, edgeWidth: 0.032 };
  const house = boxFold({ ...stock, print: stock, seed: 10012, w: 3.6, d: 1.9, wallH: 1.85, roofH: 0.48,
    overhang: 0.09, paints: {
      front(P) {
        P.fill(blue);
        P.layer(g => D.rect(g, -1.68, 0.12, 3.36, 0.39, 0.09), C.wall);
        P.layer(g => label(g, 'Homeland Security', 0.32, 32), ink);
      },
      gable(P) {
        const x = P.box.x0 + P.box.w / 2;
        P.fill(blue);
        P.layer(g => D.poly(g, [[x-0.62,1.55],[x+0.62,1.55],[x+0.50,0.77],[x,0.42],[x-0.50,0.77]]), C.gold);
        P.layer(g => D.poly(g, [[x-0.4,1.39],[x+0.4,1.39],[x+0.31,0.89],[x,0.65],[x-0.31,0.89]]), ink);
        P.layer(g => D.ell(g, x, 1.13, 0.15, 0.15), C.wall);
      },
      roof(P) {
        P.fill(ink);
        P.layer(g => {
          for (const x of [-1.55, -0.78, 0, 0.78, 1.55]) {
            D.poly(g, [[x-0.32,0.25],[x,0.08],[x+0.32,0.25],[x+0.32,0.95],[x-0.32,0.95]]);
          }
        }, blue);
        P.layer(g => g.fillRect(-1.88, 0.03, 3.76, 0.08), C.gold);
      },
    } });
  house.name = 'Watch belfry';
  house.position.x = 3.05;
  seat.group.rotation.y = 0;
  seat.pivot.add(house);
  seat.pivot.children[0].userData.follow = house.userData.follow;
  house.userData.follow(seat.p);

  const frame = makeCard([[-1.38,0],[1.38,0],[1.27,0.28],[1.27,2.28],[1.49,2.36],[0,3.10],
    [-1.49,2.36],[-1.27,2.28],[-1.27,0.28]], { ...stock, seed: 10025,
    holes: [[[-0.95,0.24],[0.95,0.24],[0.95,1.90],[0.65,2.17],[-0.65,2.17],[-0.95,1.90]]],
    paint(P) {
      P.fill(ink);
      P.layer(g => D.poly(g, [[-1.30,2.35],[0,2.99],[1.30,2.35],[0,2.64]]), C.gold);
      P.layer(g => {
        for (const x of [-1.13,1.13]) D.rect(g, x-0.055, 0.28, 0.11, 1.63, 0.05);
        D.ell(g, 0, 2.36, 0.14, 0.14);
      }, C.wall);
    } });
  house.userData.ridge.add(frame);
  function hang(card, height, parent, x, y, z) {
    const pivot = new H.THREE.Group();
    card.position.y = -height;
    pivot.position.set(x, y, z);
    pivot.add(card);
    parent.add(pivot);
    return pivot;
  }

  const bellCard = makeCard([[-0.11,1.66],[0.11,1.66],[0.11,1.30],[0.39,1.11],[0.50,0.55],
    [0.68,0.34],[0.68,0.18],[0.16,0.18],[0.10,0],[-0.10,0],[-0.16,0.18],
    [-0.68,0.18],[-0.68,0.34],[-0.50,0.55],[-0.39,1.11],[-0.11,1.30]], {
    ...stock, folds: [], back: 'mirror', seed: 10026, paint(P) {
      P.fill(C.gold);
      P.layer(g => D.poly(g, [[-0.41,0.53],[0.41,0.53],[0.61,0.32],[-0.61,0.32]]), ink);
      P.layer(g => D.poly(g, [[-0.26,1.04],[-0.07,1.13],[-0.14,0.65],[-0.33,0.62]]), C.wall);
    } });
  const bell = hang(bellCard, 1.66, frame, 0, 2.32, 0.06);

  const pulls = ['Nightly', 'On merge'].map((words, i) => {
    const tab = makeCard([[-0.72,1.12],[0.72,1.12],[0.72,0.21],[0.53,0],[-0.53,0],[-0.72,0.21]], {
      ...stock, seed: 10028+i, folds: ['top'], paint(P) {
        P.fill(C.wall);
        P.layer(g => D.rect(g, -0.68, 0.94, 1.36, 0.18, 0.04), C.gold);
        P.layer(g => {
          if (i === 0) {
            g.beginPath();
            g.moveTo(0.17,0.86);
            g.bezierCurveTo(-0.36,0.97,-0.38,0.37,0.11,0.43);
            g.quadraticCurveTo(0.23,0.45,0.25,0.56);
            g.bezierCurveTo(-0.06,0.47,-0.12,0.76,0.17,0.86);
            g.fill();
          } else {
            g.fillRect(-0.19,0.46,0.10,0.39);
            D.poly(g, [[-0.16,0.52],[0.21,0.73],[0.21,0.85],[0.11,0.85],[0.11,0.77],[-0.16,0.64]]);
            for (const x of [-0.14, 0.16]) D.ell(g, x, 0.83, 0.09, 0.09);
          }
          label(g, words, 0.23, 27);
        }, ink);
      } });
    tab.userData.pull = i;
    return hang(tab, 1.12, house, i ? 0.84 : -0.84, 1.76, 0.07);
  });

  let active = 0, elapsed = 1;
  function pose() {
    const wave = (1-elapsed) ** 2;
    bell.rotation.z = (active ? -1 : 1) * 0.57 * wave * Math.sin(elapsed * Math.PI * 5);
    pulls.forEach((tab, i) => { tab.rotation.x = i === active ? -0.49 * wave * Math.sin(Math.min(1, elapsed * 3) * Math.PI) : 0; });
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    select(mesh, reduced) {
      if (mesh.userData.pull == null) return 'Watch belfry · Pull the moon or the merge branch to wake Homeland Security.';
      active = mesh.userData.pull;
      elapsed = reduced ? 1 : 0;
      pose();
      return active ? 'On merge · Every merge wakes Homeland Security for another check.'
        : 'Nightly · The night watch wakes Homeland Security for its regular check.';
    },
    step(dt) { if (elapsed < 1) { elapsed = Math.min(1, elapsed + dt); pose(); } },
    reset() { elapsed = 1; pose(); },
  };
}
