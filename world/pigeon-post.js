import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(g, text, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 0);
  g.restore();
}

export function addPigeonPost(H, C, guilds, seat) {
  const blue = guilds.tools.color, ink = mix(blue, C.ink, 0.66), rust = guilds.grader.color;
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.048, edgeWidth: 0.028, pxPerUnit: 94 };
  const front = P => {
    P.fill(ink);
    P.layer(g => D.rect(g, 0.14, 0.14, 1.92, 1.50, 0.14), blue);
    P.layer(g => D.rect(g, 0.24, 0.24, 1.72, 0.59, 0.09), C.wall);
    P.layer(g => lettering(g, 'Pigeon post', 1.10, 0.54, 25), ink);
    P.layer(g => D.rect(g, 0.40, 0.96, 1.40, 0.49, 0.12), C.gold);
  };
  const sides = P => {
    P.fill(blue);
    P.layer(g => D.rect(g, 0.14, 0.15, P.box.w - 0.28, 1.48, 0.10), ink);
    P.layer(g => {
      for (const x of [0.32, 0.82, 1.32]) D.poly(g, [[x,0.58],[x+0.50,0.96],[x+0.50,1.27],[x,0.89]]);
    }, C.stone);
  };
  const post = prismFold([[0,0],[2.2,0],[2.2,-2.55],[0,-2.55]], {
    ...stock, print: stock, h: 1.78, seed: 18700,
    holes: { 0: [[[0.53,1.09],[1.67,1.09],[1.67,1.34],[0.53,1.34]]] },
    paints: {
      wall: [front, sides, sides, sides],
      roof(P) {
        P.fill(ink);
        P.layer(g => D.rect(g, -0.98, 0.12, 1.96, 2.31, 0.11), blue);
        P.layer(g => {
          for (const y of [0.28, 0.80, 1.32, 1.84]) {
            D.poly(g, [[-0.84,y+0.15],[0,y],[0.84,y+0.15],[0.84,y+0.30],[0,y+0.15],[-0.84,y+0.30]]);
          }
        }, C.wall);
      },
    },
  });
  post.name = 'Researcher’s pigeon post';
  post.position.set(6.50, 0, -0.29);
  seat.pivot.add(post);

  // The letter and pigeon share a die. Only the near wing opens out of its plane.
  const bird = makeCard([[-0.86,0],[0.86,0],[0.86,0.76],[0.34,0.76],[0.30,0.89],
    [0.61,1.04],[0.77,1.33],[0.74,1.55],[1.00,1.65],[0.74,1.74],[0.63,1.93],
    [0.40,2.00],[0.18,1.94],[0.08,1.78],[0.03,1.57],[-0.19,1.45],[-0.93,1.59],
    [-0.83,1.35],[-1.05,1.39],[-0.96,1.16],[-0.54,0.99],[-0.22,0.90],[-0.18,0.76],[-0.86,0.76]], {
    ...stock, seed: 18734, backRes: 1, folds: ['bottom'],
    paint(P) {
      P.fill(blue);
      P.layer(g => D.poly(g, [[-1,1.39],[-0.22,1.30],[0.10,1.51],[0.28,1.30],[-0.18,1.03],[-0.91,1.17]]), ink);
      P.layer(g => D.poly(g, [[0.05,1.57],[0.38,1.46],[0.75,1.54],[0.72,1.34],[0.46,1.18],[0.17,1.22]]), C.greenC);
      P.layer(g => {
        D.poly(g, [[0.69,1.73],[1,1.65],[0.72,1.57]]);
        D.ell(g, 0.52, 1.76, 0.088, 0.088);
        D.rect(g, -0.26, 0.73, 0.16, 0.19);
        D.rect(g, 0.22, 0.73, 0.16, 0.19);
      }, C.gold);
      P.layer(g => D.ell(g, 0.53, 1.77, 0.048, 0.048), ink);
      P.layer(g => D.rect(g, -0.86, 0, 1.72, 0.77), C.wall);
      P.layer(g => D.poly(g, [[-0.81,0.74],[0.81,0.74],[0,0.20]]), C.gold);
      P.layer(g => D.rect(g, -0.46, 0.08, 0.92, 0.52, 0.13), rust);
      P.layer(g => lettering(g, '17', 0, 0.34, 48), C.path);
    },
    back(P) {
      P.fill(ink);
      P.layer(g => {
        D.poly(g, [[0.86,1.46],[0.26,1.37],[-0.10,1.50],[0.15,1.22],[0.65,1.26]]);
        D.poly(g, [[0.82,1.24],[0.23,1.15],[-0.04,1.20],[0.20,1.03],[0.58,1.10]]);
        D.ell(g, -0.53, 1.76, 0.067, 0.067);
      }, blue);
      P.layer(g => D.rect(g, -0.82, 0.04, 1.64, 0.66, 0.08), C.wall);
      P.layer(g => D.poly(g, [[-0.78,0.67],[0.78,0.67],[0,0.23]]), C.stone);
      P.layer(g => D.ell(g, 0, 0.28, 0.13, 0.13), ink);
    },
  });
  bird.name = 'Waybill pigeon No. 17';
  bird.position.set(0, 0.12, -1.08);
  post.userData.top.add(bird);
  const wing = makeCard([[0,0],[-0.29,-0.13],[-0.68,-0.06],[-1.09,0.28],[-1.21,0.56],
    [-0.96,0.48],[-1.02,0.70],[-0.75,0.54],[-0.76,0.73],[-0.34,0.50],[0,0.26]], {
    ...stock, seed: 18736, back: 'mirror', folds: ['right'], paint(P) {
      P.fill(ink);
      P.layer(g => D.poly(g, [[-1.10,0.49],[-0.28,0.29],[-0.10,0.12],[-0.38,0.11],[-0.86,0.30]]), C.stone);
      P.layer(g => D.poly(g, [[-0.75,0.61],[-0.33,0.40],[-0.03,0.24],[-0.24,0.23],[-0.55,0.36]]), C.wall);
      P.layer(g => D.ell(g, -0.22, 0.15, 0.11, 0.11), blue);
    },
  });
  wing.position.set(0.22, 1.18, stock.thickness + 0.008);
  bird.add(wing);

  const delivery = new FlapSpring({ size: 0.40 });
  function pose(p) {
    const up = H.THREE.MathUtils.smoothstep(p, 0.58, 1);
    const lift = up * delivery.p;
    bird.rotation.x = Math.PI / 2 - 1.76 * lift;
    wing.rotation.y = 0.56 * lift;
  }
  const figure = seat.pivot.children[0], foldCatalogue = figure.userData.follow;
  figure.userData.follow = p => { foldCatalogue(p); post.userData.follow(p); pose(p); };
  figure.userData.follow(seat.p);
  function refresh() { pose(seat.p); H.renderer.shadowMap.needsUpdate = true; }
  return {
    post,
    get issued() { return Boolean(delivery.target); },
    show(issued, instant) {
      if (instant) delivery.reset(Number(issued)); else delivery.set(Number(issued));
      refresh();
    },
    step(dt) { if (!delivery.atRest) { delivery.step(dt); refresh(); } },
  };
}
