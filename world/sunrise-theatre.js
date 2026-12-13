import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function letter(P, words, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addSunriseTheatre(H, C, guild, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), paper: H.paper, thickness: 0.046, edgeWidth: 0.03, pxPerUnit: 86 };
  const shadow = mix(guild, C.ink, 0.72), sky = mix(guild, C.cloudB, 0.42);
  const stage = platform({ ...stock, print: stock, w: 4.8, d: 1.52, h: 0.89, seed: 9610,
    facePts: [[-2.4,0],[-1.96,0],[-1.8,0.17],[1.8,0.17],[1.96,0],[2.4,0],[2.4,0.89],[-2.4,0.89]],
    paints: {
      face(P) {
        P.fill(shadow);
        P.layer(g => D.rect(g,-2.26,0.22,4.52,0.56,0.16), C.gold);
        P.layer(g => D.rect(g,-2.16,0.27,4.32,0.46,0.12), C.plaza);
        letter(P, 'Tap for dawn', 0.50, 41, C.ink);
      },
      deck(P) {
        P.fill(C.timber);
        P.layer(g => { for (const y of [0.24,0.74,1.25]) g.fillRect(-2.3,y,4.6,0.1); }, C.gold);
      },
      support(P) {
        P.fill(guild);
        P.layer(g => D.rect(g,-1.8,-0.71,3.6,0.48,0.11), shadow);
      },
    },
  });
  stage.position.set(-3.22,0,-0.15);
  stage.name = 'Daily sunrise theatre';
  seat.pivot.add(stage);
  const backdrop = makeCard([[-2.36,0],[2.36,0],[2.36,2.68],[2.18,2.84],[1.78,2.84],
    [1.52,3.12],[1.01,3.43],[0.52,3.58],[-0.52,3.58],[-1.01,3.43],[-1.52,3.12],
    [-1.78,2.84],[-2.18,2.84],[-2.36,2.68]], { ...stock, seed: 9619, paint(P) {
    P.fill(shadow);
    P.layer(g => D.rect(g,-2.18,0.12,4.36,2.56,0.22), sky);
    P.layer(g => {
      for (const [x,y,r] of [[-1.22,2.15,0.13],[-0.82,1.79,0.09],[0.59,2.21,0.14],[1.23,1.80,0.10]]) {
        D.poly(g,[[x,y+r],[x+r*0.72,y],[x,y-r],[x-r*0.72,y]]);
      }
      D.rect(g,-1.55,2.76,3.1,0.46,0.22);
    }, C.plaza);
    letter(P,'The Architect',2.99,36,C.ink);
    for (const side of [-1,1]) {
      P.layer(g => {
        g.save(); g.scale(side,1);
        D.poly(g,[[1.04,2.68],[2.21,2.68],[2.21,0.16],[1.83,0.16],[1.95,1.33],[1.48,1.91]]);
        g.restore();
      }, guild);
      P.layer(g => D.rect(g,side*2.04-0.15,1.22,0.30,0.14,0.04), C.gold);
    }
  } });
  backdrop.position.z = -1.34;
  stage.userData.deck.add(backdrop);

  const rocker = makeCard([[-0.29,-0.14],[1.9,-0.13],[1.9,0.13],[-0.29,0.17],[-0.4,0.02]], {
    ...stock, seed: 9620, paint(P) {
      P.fill(C.timber);
      P.layer(g => g.fillRect(0.24,-0.045,1.42,0.09), C.gold);
      P.layer(g => D.ell(g,0,0,0.11,0.11), C.wall);
    },
  });
  rocker.position.set(-1.37,0.99,0.11);
  backdrop.add(rocker);
  const rays = Array.from({ length: 36 }, (_, i) => {
    const a = i * Math.PI / 18, r = i % 3 === 0 ? 0.52 : 0.67;
    return [r*Math.cos(a),r*Math.sin(a)];
  });
  const sun = makeCard(rays, { ...stock, seed: 9621, folds: [], paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g,0,0,0.49,0.49), shadow);
    P.layer(g => D.ell(g,0,0,0.43,0.43), C.window);
    P.layer(g => D.ell(g,-0.09,0.10,0.22,0.22), C.plaza);
  } });
  sun.position.set(1.76,0,0.054);
  rocker.add(sun);

  const roofs = [[-2.28,0],[2.28,0],[2.28,1.13],[2.04,1.13],[2.04,1.57],[1.65,1.91],
    [1.26,1.57],[1.26,1.02],[1.02,1.02],[1.02,1.30],[0.38,1.67],[-0.25,1.30],
    [-0.25,1.07],[-0.60,1.07],[-0.60,1.40],[-1.04,1.75],[-1.48,1.40],[-1.48,1.07],[-2.28,1.07]];
  const town = makeCard(roofs, { ...stock, seed: 9622, paint(P) {
    P.fill(shadow);
    for (const [x,y,w,color] of [[-1.04,1.40,0.44,guild],[0.38,1.30,0.63,C.timber],[1.65,1.57,0.39,guild]]) {
      P.layer(g => D.rect(g,x-w+0.05,0.28,w*2-0.10,y-0.28,0.04), C.wall);
      P.layer(g => D.poly(g,[[x-w,y-0.05],[x+w,y-0.05],[x,y+0.28]]), color);
      P.layer(g => {
        for (const side of [-1,1]) D.rect(g,x+side*w*0.42-0.07,y-0.45,0.14,0.25,0.055);
      }, shadow);
    }
    P.layer(g => D.rect(g,-2.18,0.09,4.36,0.14,0.05), C.gold);
  } });
  town.position.z = -0.47;
  stage.userData.deck.add(town);
  const lift = new FlapSpring({ size: 0.36 });
  let day = false;
  function pose(p) {
    stage.userData.follow(p);
    backdrop.rotation.x = -Math.PI / 2 * (1 - H.THREE.MathUtils.smoothstep(p,0.18,0.90));
    town.rotation.x = -Math.PI / 2 * (1 - H.THREE.MathUtils.smoothstep(p,0.29,1));
    rocker.rotation.z = -0.16 + lift.p * 0.84;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      day = !day;
      if (reduced) lift.reset(Number(day));
      else lift.set(Number(day));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return day ? 'The daily call wakes the Architect to look over the town.' : 'The sun sets behind the roofs. Tap for another dawn.';
    },
    step(dt) {
      if (lift.atRest) return;
      lift.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
