import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, platform } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function label(P, words, x, y, size, ink) {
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

export function addPennyTest(H, C, green, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.04, edgeWidth: 0.027, pxPerUnit: 76 };
  const ink = mix(green, C.ink, 0.69);
  const bench = platform({ ...stock, print: stock, seed: 8300, w: 6.1, d: 3.55, h: 1.30,
    facePts: [[-3.05,0],[-2.62,0],[-2.41,0.24],[2.41,0.24],[2.62,0],[3.05,0],[3.05,1.30],[-3.05,1.30]],
    paints: {
      face(P) {
        P.fill(green);
        P.layer(g => D.rect(g,-2.65,0.38,5.3,0.73,0.13), ink);
        label(P,'The penny test',0,0.75,49,C.path);
        P.layer(g => { for (const x of [-2.39,2.39]) D.ell(g,x,0.74,0.10,0.10); }, C.gold);
      },
      deck(P) {
        P.fill(C.wall);
        P.layer(g => D.rect(g,-2.83,0.76,5.66,2.54,0.15), green);
        P.layer(g => {
          for (let i = -5; i <= 5; i++) g.fillRect(i * 0.48,2.99,0.055,i % 2 ? 0.14 : 0.27);
        }, C.path);
        label(P,'Tap to change the fold',0,0.41,32,ink);
      },
      support(P) {
        P.fill(ink);
        P.layer(g => g.fillRect(-2.7,-0.57,5.4,0.18), green);
      },
    },
  });
  bench.name = 'Specialist’s penny test';
  bench.position.x = 3.7;
  seat.group.rotation.y = 0;
  seat.pivot.add(bench);

  const top = bench.userData.deck;
  const endX = 2.27, trestleH = 1.20, centerHalf = 0.63, halfWidth = 0.62;
  const trestles = [-1,1].map(side => {
    const foot = new H.THREE.Group();
    foot.position.set(side * endX,0,-0.91);
    top.add(foot);
    const stand = platform({ ...stock, print: stock, seed: 8310, w: 0.65, d: 2.12, h: trestleH,
      paints: {
        face(P) {
          P.fill(ink);
          P.layer(g => D.poly(g,[[-0.31,0.16],[0.31,0.55],[0.31,0.84],[-0.31,0.44]]), C.gold);
        },
        deck(P) {
          P.fill(C.timber);
          P.layer(g => g.fillRect(-0.24,0.14,0.48,1.84), C.stone);
        },
        support(P) { P.fill(ink); },
      },
    });
    foot.add(stand);
    return { foot, stand };
  });

  const cradle = new H.THREE.Group();
  top.add(cradle);
  const tabs = [], wings = [];
  function panel(parent, lo, hi, lock = false) {
    const w = (hi - lo) / 2, width = 2 * halfWidth;
    const sheet = makeCard([[-w,0],[w,0],[w,width],[-w,width]], {
      ...stock, seed: 8320, folds: ['top','bottom','left','right'], paint(P) {
        P.fill(C.plaza);
        P.layer(g => g.fillRect(-w,halfWidth-0.13,2*w,0.26), green);
        P.layer(g => g.fillRect(-w,halfWidth-0.045,2*w,0.09), C.gold);
      },
    });
    sheet.rotation.x = -Math.PI / 2;
    sheet.position.set((lo+hi)/2,0,halfWidth);
    parent.add(sheet);
    for (const near of [false,true]) {
      // The middle flanges lap the wing flanges at standing height to brace the crosswise creases.
      const outline = lock
        ? [[-w,0],[w,0],[w,0.16],[w+0.23,0.20],[w+0.23,0.35],[w,0.39],
          [w-0.10,0.48],[-w+0.10,0.48],[-w,0.39],[-w-0.23,0.35],[-w-0.23,0.20],[-w,0.16]]
        : [[-w,0],[w,0],[w-0.10,0.48],[-w+0.10,0.48]];
      const tab = makeCard(outline, {
        ...stock, seed: 8330, folds: ['bottom'], back: 'mirror', paint(P) {
          P.fill(green);
          P.layer(g => g.fillRect(-w+0.10,0.34,2*w-0.20,0.09), C.gold);
          if (lock) P.layer(g => {
            for (const side of [-1,1]) D.ell(g,side*(w+0.10),0.27,0.07,0.07);
          }, C.gold);
        },
      });
      sheet.add(tab);
      const lap = lock ? stock.thickness * 1.1 : 0;
      tab.position.set(0,near ? -lap : width+lap,lap);
      tab.rotation.order = 'ZXY';
      tab.rotation.z = near ? Math.PI : 0;
      tabs.push(tab);
    }
    return sheet;
  }
  const middle = panel(cradle,-centerHalf,centerHalf,true);
  for (const side of [-1,1]) {
    const joint = new H.THREE.Group();
    cradle.add(joint);
    joint.position.x = side * centerHalf;
    const length = endX - centerHalf + 0.23;
    panel(joint,side < 0 ? -length : 0,side > 0 ? length : 0);
    wings.push({ joint, side });
  }
  const coin = makeCard(Array.from({ length: 24 }, (_, i) => {
    const a = i * Math.PI / 12;
    return [0.55 * Math.cos(a),0.55 * Math.sin(a)];
  }), { ...stock, seed: 8340, folds: [], paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g,0,0,0.45,0.45), ink);
    P.layer(g => D.ell(g,0,0,0.38,0.38), C.gold);
    label(P,'1',0,0,60,C.ink);
  } });
  coin.name = 'Test penny';
  coin.position.set(0,halfWidth,stock.thickness + 0.004);
  middle.add(coin);

  const fold = new FlapSpring({ size: 0.44 });
  function pose(p) {
    bench.userData.follow(p);
    const rise = H.THREE.MathUtils.smoothstep(p,0.25,0.96);
    const tilt = (rise - 1) * Math.PI / 2;
    for (const { foot, stand } of trestles) {
      foot.rotation.x = tilt;
      stand.userData.follow(p);
    }
    // Both ends bear on the inner lips of the trestles as the middle crease sinks.
    const sag = 0.49 * rise * (1 - Math.min(1,Math.max(0,fold.p)));
    cradle.position.set(0,trestleH * Math.cos(tilt) + stock.thickness * 1.6
      - (endX - 0.325 - centerHalf) * Math.tan(sag), -1.97 + trestleH * Math.sin(tilt));
    for (const { joint, side } of wings) joint.rotation.z = side * sag;
    for (const tab of tabs) tab.rotation.x = 1.38 * fold.p * rise;
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      const next = 1 - fold.target;
      if (reduced) fold.reset(next);
      else fold.set(next);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
      return next ? 'The Specialist folds both long edges. The same penny now sits level between the trestles.'
        : 'The flat strip sags under one penny. Tap to try the Specialist’s second fold.';
    },
    step(dt) {
      if (fold.atRest) return;
      fold.step(dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
