import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';

function lettering(P, words, x, y, size, ink) {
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

export function addCoinHourglass(H, C, guild, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 80, thickness: 0.05, edgeWidth: 0.035 };
  const dark = mix(guild, C.ink, 0.74);
  const brass = mix(C.gold, C.path, 0.32);
  const base = platform({ ...stock, print: stock, seed: 8790, w: 5.4, d: 2.6, h: 0.96,
    facePts: [[-2.7,0],[-2.17,0],[-1.98,0.20],[1.98,0.20],[2.17,0],[2.7,0],[2.7,0.96],[-2.7,0.96]],
    paints: {
      face(P) {
        P.fill(dark);
        P.layer(g => D.rect(g,-2.18,0.29,4.36,0.55,0.20), brass);
        lettering(P, 'Hourly spend', 0, 0.57, 43, dark);
        P.layer(g => { for (const x of [-2.45,2.45]) D.ell(g,x,0.55,0.1,0.1); }, C.gold);
      },
      deck(P) {
        P.fill(guild);
        P.layer(g => D.rect(g,0.58,0.12,1.96,2.34,0.13), dark);
        P.layer(g => D.rect(g,0.71,0.22,1.70,2.14,0.10), C.stone);
        P.layer(g => {
          for (const x of [-2.37,-1.96,-1.55,-1.14,-0.73,-0.32,0.09]) g.fillRect(x,0.12,0.11,0.24);
        }, brass);
        P.layer(g => D.rect(g,-2.22,0.60,2.53,0.59,0.16), dark);
        lettering(P, 'Tap to turn', -0.96, 0.90, 36, C.path);
      },
      support(P) {
        P.fill(dark);
        P.layer(g => g.fillRect(-2.43,-0.71,4.86,0.23), guild);
      },
    },
  });
  base.name = 'Hourly spend counter';
  base.position.x = 3.48;
  seat.pivot.add(base);
  const deck = base.userData.deck;

  const yoke = makeCard([[-1.49,0],[1.49,0],[1.49,0.23],[1.28,0.43],[0.39,0.43],
    [0.28,1.72],[0.12,1.91],[-0.12,1.91],[-0.28,1.72],[-0.39,0.43],[-1.28,0.43],[-1.49,0.23]], {
    ...stock, seed: 8797, paint(P) {
      P.fill(dark);
      P.layer(g => D.rect(g,-1.22,0.08,2.44,0.23,0.08), C.gold);
      P.layer(g => D.poly(g,[[-0.19,0.41],[0.19,0.41],[0.12,1.6],[-0.12,1.6]]), guild);
    },
  });
  deck.add(yoke);
  yoke.position.set(-0.99,0.07,-1.82);

  const half = [[-1.05,1.31],[1.05,1.31],[1.05,1.11],[0.87,1.03],[0.77,0.62],[0.24,0.15],[0.19,0]];
  const glass = makeCard([...half, ...half.slice(0,-1).reverse().map(([x,y]) => [x,-y]),
    [-0.87,-1.03],[-0.77,-0.62],[-0.24,-0.15],[-0.19,0],[-0.24,0.15],[-0.77,0.62],[-0.87,1.03]], {
    ...stock, seed: 8798, folds: [], paint(P) {
      P.fill(dark);
      for (const side of [-1,1]) {
        P.layer(g => D.poly(g,[[-0.76,side*1.08],[0.76,side*1.08],[0.65,side*0.66],
          [0.12,side*0.18],[-0.12,side*0.18],[-0.65,side*0.66]]), C.cloudB);
        P.layer(g => D.rect(g,-1.02,side > 0 ? 1.13 : -1.29,2.04,0.16,0.04), brass);
      }
      const pennies = [[-0.45,0.87],[0,0.87],[0.45,0.87],[-0.22,0.57],[0.22,0.57]];
      P.layer(g => { for (const [x,y] of pennies) D.ell(g,x,y,0.19,0.16); }, C.timber);
      P.layer(g => { for (const [x,y] of pennies) D.ell(g,x-0.02,y+0.025,0.15,0.12); }, C.gold);
      P.layer(g => { for (const [x,y] of pennies) g.fillRect(x-0.045,y-0.05,0.06,0.12); }, C.path);
      P.layer(g => D.ell(g,0,0,0.14,0.14), brass);
    },
  });
  glass.name = 'Five paper pennies';
  yoke.add(glass);
  glass.position.set(0,1.68,0.09);

  const tally = makeCard([[-0.9,0],[0.9,0],[0.9,1.88],[0.67,2.11],[0.44,1.95],[0.22,2.11],
    [0,1.95],[-0.22,2.11],[-0.44,1.95],[-0.67,2.11],[-0.9,1.91]], {
    ...stock, seed: 8799, paint(P) {
      P.fill(C.wall);
      P.layer(g => D.rect(g,-0.83,1.25,1.66,0.48,0.06), dark);
      lettering(P, 'Treasurer', 0, 1.49, 32, C.path);
      lettering(P, '2¢ + 3¢', 0, 1.01, 36, dark);
      P.layer(g => g.fillRect(-0.65,0.72,1.30,0.06), C.gold);
      lettering(P, '5¢', 0, 0.43, 52, dark);
    },
  });
  tally.name = 'Practice spend tally';
  tally.position.set(1.56,0.09,-0.18);
  deck.add(tally);

  const smooth = H.THREE.MathUtils.smoothstep;
  let target = 0, travel = 0;
  function pose(p) {
    base.userData.follow(p);
    const raised = smooth(p, 0.12, 1);
    yoke.rotation.x = -(1 - raised) * Math.PI / 2;
    glass.rotation.z = -Math.PI * smooth(travel, 0, 0.76);
    tally.rotation.x = -Math.PI / 2 + raised * smooth(travel, 0.48, 1) * 1.48;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { travel = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'The hour turns. The Treasurer wakes to count two practice charges, two cents and three cents.'
        : 'The five-cent tally folds away for the next hour.';
    },
    step(dt) {
      if (travel === target) return;
      travel += Math.sign(target - travel) * Math.min(Math.abs(target - travel), dt / 0.72);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
