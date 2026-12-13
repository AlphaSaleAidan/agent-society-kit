import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function type(P, words, x, y, size, ink) {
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

function bean(g, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  g.beginPath();
  g.moveTo(-0.41, -0.25);
  g.bezierCurveTo(-0.72, 0.10, -0.26, 0.59, 0.13, 0.52);
  g.bezierCurveTo(0.63, 0.48, 0.69, -0.06, 0.33, -0.17);
  g.bezierCurveTo(0.05, -0.22, 0.00, 0.10, -0.14, -0.17);
  g.bezierCurveTo(-0.20, -0.32, -0.30, -0.35, -0.41, -0.25);
  g.closePath();
  g.fill();
  g.restore();
}

export function addSeedHatch(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.032, pxPerUnit: 80 };
  const ink = mix(blue, C.ink, 0.65);
  const shop = boxFold({ ...stock, print: stock, w: 4.85, d: 2.55, wallH: 2.85, roofH: 1.28,
    seed: 8010, holes: { front: [[[-1.88,0.79],[-1.88,2.53],[1.88,2.53],[1.88,0.79]]] },
    paints: {
      front(P) {
        P.fill(blue);
        P.layer(g => D.rect(g,-2.03,0.63,4.06,2.06,0.11), ink);
        P.layer(g => D.rect(g,-1.79,0.13,3.58,0.47,0.10), C.wall);
        type(P, 'MCP Guild', 0, 0.36, 37, ink);
        P.layer(g => { for (const x of [-2.2,2.2]) D.poly(g,[[x,0.96],[x+0.13,1.23],[x,1.50],[x-0.13,1.23]]); }, C.gold);
      },
      gable(P) {
        const x = P.box.x0 + P.box.w / 2;
        P.fill(ink);
        P.layer(g => D.rect(g,x-0.96,0.20,1.92,2.5,0.14), blue);
        P.layer(g => D.ell(g,x,1.60,0.68,0.71), C.wall);
        P.layer(g => bean(g,x,1.53,0.85), C.greenB);
        P.layer(g => D.ell(g,x,3.14,0.19,0.19), C.gold);
      },
      roof(P) {
        P.fill(blue);
        P.layer(g => {
          for (const x of [-2.2,-1.6,-1,1,1.6,2.2]) g.fillRect(x-0.13,P.box.y0,0.26,P.box.h);
        }, ink);
        P.layer(g => D.rect(g,-2.13,0.37,4.26,1.02,0.18), C.path);
        type(P, 'Seed Exchange', 0, 0.87, 52, ink);
      },
    },
  });
  shop.name = 'MCP seed exchange';
  shop.position.x = 3.25;
  seat.pivot.add(shop);
  const { front } = shop.userData.parts;
  const pockets = [-1.17,0,1.17];
  for (const [i,x] of pockets.entries()) {
    const packet = makeCard([[-0.52,0],[0.52,0],[0.52,1.46],[0.39,1.63],[-0.39,1.63],[-0.52,1.46]], {
      ...stock, seed: 8030+i, paint(P) {
        P.fill(C.wall);
        P.layer(g => D.poly(g,[[-0.51,1.47],[0.51,1.47],[0,1.16]]), C.gold);
        P.layer(g => D.rect(g,-0.46,0.12,0.92,0.98,0.09), C.greenB);
        P.layer(g => bean(g,0,0.60,0.69), C.plaza);
      },
    });
    packet.name = 'Bean packet ' + (i+1);
    front.add(packet);
    packet.position.set(x,0.78,-0.085);
  }
  const shutter = makeCard([[-1.96,0],[1.96,0],[1.96,1.79],[1.85,1.88],[-1.85,1.88],[-1.96,1.79]], {
    ...stock, seed: 8034, paint(P) {
      P.fill(C.timber);
      P.layer(g => D.rect(g,-1.84,0.12,3.68,1.63,0.12), C.plaza);
      P.layer(g => D.rect(g,-1.72,0.91,3.44,0.68,0.10), ink);
      type(P, 'Count bean packets', 0, 1.24, 34, C.path);
      type(P, 'Tap to call', 0, 0.52, 33, ink);
    },
    back(P) {
      P.fill(ink);
      P.layer(g => D.rect(g,-1.76,0.2,3.52,1.45,0.12), C.wall);
      P.layer(g => {
        for (const x of pockets) D.ell(g,x,0.92,0.27,0.27);
      }, C.greenB);
    },
  });
  shutter.name = 'Seed stock shutter';
  shutter.position.set(0,0.73,0.068);
  front.add(shutter);
  const spring = new FlapSpring({size: 0.34});
  spring.reset(0);
  function pose(p) {
    shop.userData.follow(p);
    shutter.rotation.x = H.THREE.MathUtils.smoothstep(p,0.3,0.95) * spring.p * 1.53;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const open = 1 - spring.target;
      if (reduced) spring.reset(open);
      else spring.set(open);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return open ? 'The stock tool returns ' + pockets.length + ' bean packets. One mark on the counter for each packet.'
        : 'The hatch is ready. Tap to call the stock tool for beans.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
