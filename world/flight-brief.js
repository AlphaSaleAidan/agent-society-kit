import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

function letter(P, words, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addFlightBrief(H, C, teal, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.065, edgeWidth: 0.04, pxPerUnit: 76 };
  const binding = mix(teal, C.ink, 0.65), sky = mix(teal, C.path, 0.68);
  const half = 1.68;
  const outline = [[-half,0],[half,0],[half,3.27],[1.50,3.45],[0.94,3.45],
    [0.71,3.91],[-0.71,3.91],[-0.94,3.45],[-1.50,3.45],[-half,3.27]];
  const grip = [[-0.53,3.48],[-0.47,3.71],[0.47,3.71],[0.53,3.48]];

  function cover(P) {
    P.fill(teal);
    P.layer(g => D.rect(g, -1.49, 0.24, 2.98, 2.95, 0.10), binding);
    P.layer(g => D.poly(g, [[-1.31,0.56],[1.31,0.56],[1.31,2.69],
      [1.07,2.93],[-1.31,2.93]]), C.path);
    P.layer(g => D.poly(g, [[-0.27,3.05],[0.27,3.05],[0.27,2.66],[0,2.49],[-0.27,2.66]]), C.gold);
    letter(P, 'FILM BRIEF', 2.18, 33, binding);
    letter(P, 'A dove leaves', 1.66, 32, C.ink);
    letter(P, 'the loft', 1.24, 32, C.ink);
    letter(P, '2 frames / sec', 0.81, 27, binding);
  }

  function frame(P, airborne) {
    P.fill(teal);
    P.layer(g => D.rect(g, -1.55, 0.19, 3.10, 3.12, 0.11), binding);
    P.layer(g => g.fillRect(-1.40, 0.87, 2.80, 2.22), sky);
    P.layer(g => {
      D.ell(g, 0.97, 2.67, 0.23, 0.23);
      D.poly(g, [[-1.40,0.87],[-1.40,1.35],[-0.81,1.54],[-0.18,1.29],
        [0.49,1.50],[1.01,1.34],[1.40,1.44],[1.40,0.87]]);
    }, C.wall);
    P.layer(g => g.fillRect(-1.22, 0.87, 1.05, 1.16), teal);
    P.layer(g => D.poly(g, [[-1.39,1.99],[-0.70,2.56],[0,1.99]]), binding);
    P.layer(g => D.ell(g, -0.70, 1.73, 0.24, 0.27), binding);
    P.layer(g => g.fillRect(-0.71, 1.35, 0.94, 0.13), C.timber);

    const x = airborne ? 0.76 : -0.10, y = airborne ? 2.16 : 1.64;
    const cut = (g, pts) => D.poly(g, pts.map(([u,v]) => [x+u,y+v]));
    P.layer(g => {
      cut(g, [[-0.52,0.16],[-0.16,0.08],[0.07,0.22],[0.25,0.19],[0.30,0.06],
        [0.16,-0.09],[-0.05,-0.16],[-0.23,-0.12]]);
      D.ell(g, x + 0.18, y + 0.14, 0.16, 0.16);
    }, C.path);
    P.layer(g => cut(g, airborne
      ? [[-0.27,0.04],[-0.48,0.57],[-0.23,0.45],[0.10,0.08],[-0.02,-0.06]]
      : [[-0.35,0.13],[-0.07,0.11],[0.07,0],[-0.08,-0.05]]), C.gold);
    P.layer(g => {
      cut(g, [[0.31,0.18],[0.47,0.13],[0.32,0.09]]);
      D.ell(g, x + 0.23, y + 0.19, 0.043, 0.043);
    }, binding);
    letter(P, airborne ? '0.5 s   In flight' : '0.0 s   On the sill', 0.54, 31, C.path);
  }

  const spine = new H.THREE.Group();
  spine.name = 'Studio flight portfolio';
  spine.position.x = 4.4;
  seat.pivot.add(spine);
  const leaves = [-1, 1].map((side, i) => {
    const hinge = new H.THREE.Group();
    const leaf = makeCard(outline, { ...stock, seed: 6411 + i * 3,
      folds: [side < 0 ? 'right' : 'left'], holes: [grip], backRes: 1,
      paint: P => frame(P, i === 1), back: cover });
    leaf.position.x = side * half;
    hinge.position.z = i * stock.thickness * 1.2;
    hinge.add(leaf);
    spine.add(hinge);
    return hinge;
  });
  let target = 1, progress = 1;
  const smooth = H.THREE.MathUtils.smoothstep;
  function pose(p) {
    const rise = smooth(p, 0.34, 0.96);
    leaves[0].rotation.y = 0.23 * rise;
    leaves[1].rotation.y = leaves[0].rotation.y - Math.PI
      + (Math.PI - 0.50) * rise * smooth(progress, 0, 1);
  }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) { progress = target; pose(seat.p); }
      H.renderer.shadowMap.needsUpdate = true;
      return target ? 'At 0.0 s the dove perches on the sill. Half a second later it clears the loft.'
        : 'Sample film brief · Show the dove leaving its loft. Take two reference frames per second.';
    },
    step(dt) {
      if (progress === target) return;
      progress += Math.sign(target - progress) * Math.min(dt / 0.52, Math.abs(target - progress));
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
