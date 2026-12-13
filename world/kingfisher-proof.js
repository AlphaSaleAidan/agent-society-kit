import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addKingfisherProof(H, C, guilds, seat, table) {
  const inks = [
    ['Website Guild', guilds.website.color], ['Town gold', C.gold], ['Studio Guild', guilds.studio.color],
    ['Tools Guild', guilds.tools.color], ['Craft Guilds', guilds.crafts.color],
  ];
  const fan = table.userData.deck.children.find(card => card.children.length === inks.length);
  const stock = { ...H.cardOpts(seat.x, seat.z), pxPerUnit: 100, thickness: 0.044, edgeWidth: 0.028 };
  const teal = guilds.studio.color, copper = guilds.website.color, dark = mix(teal, C.ink, 0.64);
  const cx = -0.25, cy = 1.95, rad = Math.PI / 180;
  const point = (r, a) => [r * Math.cos(a * rad), r * Math.sin(a * rad)];
  const slot = angle => [[0.17,0],[0.34,-8],[0.74,-7],[0.90,-2],[0.76,6],[0.34,8]].map(([r, d]) => {
    const [x,y] = point(r, angle + d);
    return [cx+x, cy+y];
  });
  const outline = [[-1.36,0],[1.01,0],[1.1,0.16],[1.1,0.45],[0.74,0.52],[0.5,0.72],
    [0.22,0.74],[0.20,0.95],[0.57,1.13],[0.79,1.45],[0.90,1.88],[0.88,2.26],
    [1.02,2.44],[1.03,2.66],[2.04,2.85],[2.15,2.94],[1.01,3.01],[0.84,3.26],
    [0.50,3.40],[0.06,3.39],[-0.24,3.27],[-0.62,3.26],[-0.44,3.09],[-0.72,3.04],
    [-0.50,2.90],[-0.90,2.75],[-1.18,2.46],[-1.34,2.08],[-1.38,1.71],[-1.78,1.26],
    [-1.68,1.21],[-1.82,0.99],[-1.18,1.09],[-0.91,1.19],[-0.59,1.01],[-0.18,0.92],
    [-0.20,0.72],[-0.95,0.66],[-1.38,0.49]];
  const bird = makeCard(outline, { ...stock, seed: 17220, holes: [182, 202, 222].map(slot), paint(P) {
    P.fill(teal);
    P.layer(g => D.poly(g, [[-1.85,0.98],[-1.33,1.76],[-0.77,2.36],[-0.31,2.53],
      [0.10,2.42],[0.15,2.03],[-0.31,1.50],[-1.15,1.09]]), dark);
    P.layer(g => D.poly(g, [[-0.90,1.19],[-0.38,1.39],[0.13,1.84],[0.42,2.38],
      [0.88,2.52],[1.05,2.41],[0.99,1.10],[0.25,0.89],[-0.34,0.90]]), copper);
    P.layer(g => D.poly(g, [[0.09,2.79],[0.47,2.86],[0.79,2.72],[1.05,2.78],
      [1.04,2.42],[0.66,2.23],[0.40,2.33],[0.50,2.56]]), C.plaza);
    P.layer(g => D.poly(g, [[0.85,2.96],[1.02,3.01],[2.17,2.94],[1.96,2.83],[1,2.66]]), dark);
    P.layer(g => {
      for (const [x,y] of [[-0.30,3.11],[-0.07,3.18],[0.17,3.22],[0.41,3.21]]) {
        D.poly(g, [[x-0.09,y-0.06],[x,y+0.05],[x+0.11,y+0.04],[x+0.07,y-0.04]]);
      }
      D.ell(g, 0.68, 2.99, 0.139, 0.139);
    }, C.path);
    P.layer(g => D.ell(g, 0.70, 3.00, 0.093, 0.093), C.ink);
    P.layer(g => {
      D.ell(g, cx, cy, 0.104, 0.104);
      g.fillRect(-0.26, 0.62, 0.14, 0.34);
      g.fillRect(0.07, 0.64, 0.14, 0.32);
    }, C.gold);
    P.layer(g => D.poly(g, [[-1.41,0.50],[-0.95,0.69],[0.76,0.80],[1.14,0.48],
      [1.14,0],[-1.41,0]]), C.timber);
    P.layer(g => D.rect(g,-1.22,0.12,2.14,0.38,0.07), C.path);
    P.layer(g => {
      g.save(); g.translate(-0.15, 0.30); g.scale(0.01,-0.01);
      g.font = 'bold 30px Georgia, serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
      g.fillText('Try an ink',0,0); g.restore();
    }, C.ink);
  } });
  bird.name = 'Kingfisher ink proof';
  bird.position.set(-2.78, 0, 0.80);
  seat.pivot.add(bird);

  const stride = 360 / inks.length;
  const wheel = makeCard(Array.from({length: 80}, (_, i) => point(0.98, i * 4.5)), {
    ...stock, seed: 17222, folds: [], paint(P) {
      P.fill(C.wall);
      inks.forEach(([, color], i) => {
        const center = 202 + stride * i;
        const arc = Array.from({length: 17}, (_, j) => point(0.99, center + stride * (j/16 - 0.5)));
        P.layer(g => D.poly(g, [[0,0], ...arc]), color);
      });
    },
  });
  wheel.name = 'Five-ink wheel';
  wheel.position.set(cx, cy, -0.064);
  bird.add(wheel);

  const foot = makeCard([[0,0],[0.82,0],[0.82,0.13],[0.30,0.50],[0,0.51]], {
    ...stock, seed: 17224, folds: ['left'], paint(P) {
      P.fill(C.timber);
      P.layer(g => D.poly(g, [[0.05,0.08],[0.63,0.08],[0.24,0.34],[0.05,0.35]]), C.gold);
    },
  });
  foot.position.set(0.10, 0, -0.055);
  bird.add(foot);
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => {
    follow(p);
    foot.rotation.y = Math.PI / 2 * H.THREE.MathUtils.smoothstep(p, 0.18, 0.90);
  };
  figure.userData.follow(seat.p);

  let selected, target;
  function reset() {
    selected = 2;
    target = -selected * stride * rad;
    wheel.rotation.z = target;
  }
  reset();
  return {
    bird, fan,
    select(mesh, reduced) {
      const blade = fan?.children.indexOf(mesh) ?? -1;
      selected = blade < 0 ? (selected + 1) % inks.length : blade;
      const turn = -selected * stride * rad - wheel.rotation.z;
      target = wheel.rotation.z + Math.atan2(Math.sin(turn), Math.cos(turn));
      if (reduced) wheel.rotation.z = target;
      return inks[selected][0] + ' · ' + inks[selected][1] + ' shows through the three cut feathers. Touch another swatch to compare.';
    },
    step(dt) {
      if (wheel.rotation.z === target) return;
      wheel.rotation.z = H.THREE.MathUtils.damp(wheel.rotation.z, target, 12, dt);
      if (Math.abs(wheel.rotation.z - target) < 0.001) wheel.rotation.z = target;
    },
    reset,
  };
}
