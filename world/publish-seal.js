import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

function letter(P, words, x, y, size, ink) {
  P.layer(g => {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(words, 0, 0);
    g.restore();
  }, ink);
}

export function addPublishSeal(H, C, guilds, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, edgeWidth: 0.035, pxPerUnit: 72 };
  const blue = guilds.tools.color, rust = guilds.grader.color, slate = guilds.sheriff.color;
  const ink = mix(blue, C.ink, 0.68);
  function binding(P) {
    P.fill(blue);
    P.layer(g => {
      g.fillRect(0, 0.12, P.box.w, 0.18);
      g.fillRect(0, 1.25, P.box.w, 0.12);
    }, ink);
  }
  const desk = prismFold([[0,0],[4.8,0],[4.8,-2.85],[0,-2.85]], {
    ...stock, print: stock, h: 1.47, seed: 4140,
    paints: { wall: [P => {
      binding(P);
      P.layer(g => D.rect(g, 0.21, 0.31, 4.38, 0.82, 0.16), C.gold);
      P.layer(g => D.rect(g, 0.34, 0.39, 4.12, 0.66, 0.10), C.wall);
      letter(P, 'Publish gate', 2.4, 0.52, 50, ink);
    }, binding, binding, binding], roof(P) {
      P.fill(ink);
      P.layer(g => D.rect(g, -2.27, 0.15, 4.54, 2.55, 0.13), blue);
      P.layer(g => D.rect(g, -1.35, 0.20, 2.70, 0.63, 0.10), C.path);
      letter(P, 'Tap to seal', 0, 0.35, 37, ink);
    } },
  });
  desk.name = 'Publish gate seal desk';
  desk.position.x = 3.65;
  seat.group.rotation.y = -0.12;
  seat.pivot.add(desk);

  const width = 2, height = 2.95;
  const backing = makeCard([[-width,0],[width,0],[width,2.62],[1.68,height],
    [-1.68,height],[-width,2.62]], { ...stock, seed: 4150, paint(P) {
    P.fill(ink);
    P.layer(g => D.rect(g, -1.84, 0.16, 3.68, 2.50, 0.20), C.wall);
    P.layer(g => D.ell(g, 0, 1.47, 1.09, 1.09), C.stone);
    P.layer(g => D.ell(g, 0, 1.47, 0.91, 0.91), C.path);
    letter(P, 'Hold', 0, 1.32, 54, ink);
  } });
  backing.position.z = -1.02;
  desk.userData.top.add(backing);

  // The two doors share a drawing in the backing's coordinates. Only closed doors register the seal.
  const leaves = [-1, 1].map(side => {
    const left = side < 0, color = left ? rust : slate;
    const crown = left ? [[width,height],[0.32,height],[0,2.62]]
      : [[width,2.62],[width-0.32,height],[0,height]];
    const leaf = makeCard([[0,0],[width,0],...crown], { ...stock, seed: left ? 4151 : 4152,
      folds: left ? ['left'] : ['right'], paint(P) {
        P.fill(color);
        const cx = left ? width : 0;
        P.layer(g => g.fillRect(left ? 0.13 : width - 0.25, 0.13, 0.12, 2.47), C.gold);
        P.layer(g => D.poly(g, Array.from({ length: 32 }, (_, i) => {
          const a = i * Math.PI / 16, r = i % 2 ? 1.03 : 1.16;
          return [cx + r * Math.cos(a), 1.67 + r * Math.sin(a)];
        })), C.gold);
        P.layer(g => D.ell(g, cx, 1.67, 0.87, 0.87), C.path);
        P.layer(g => D.poly(g, [[cx-0.64,1.68],[cx-0.46,1.85],[cx-0.15,1.55],
          [cx+0.48,2.08],[cx+0.65,1.89],[cx-0.16,1.20]]), ink);
        letter(P, left ? 'Examiner' : 'Sheriff', width / 2, 0.20, 36, C.path);
      },
    });
    const joint = new H.THREE.Group();
    joint.position.set(side * width, 0, stock.thickness * 1.2);
    leaf.position.x = left ? 0 : -width;
    joint.add(leaf);
    backing.add(joint);
    return joint;
  });

  let stage = 0;
  const openAngle = 1.02;
  const angles = [openAngle, -openAngle];
  function pose(p) {
    desk.userData.follow(p);
    const up = H.THREE.MathUtils.smoothstep(p, 0.52, 0.98);
    backing.rotation.x = (1 - up) * Math.PI / 2;
    leaves.forEach((leaf, i) => { leaf.rotation.y = -up * angles[i]; });
  }
  function target(i) { return stage > i ? 0 : (i === 0 ? openAngle : -openAngle); }
  seat.pivot.children[0].userData.follow = pose;
  pose(seat.p);
  return {
    flip(reduced) {
      stage = (stage + 1) % 3;
      if (reduced) {
        angles.forEach((_, i) => { angles[i] = target(i); });
        pose(seat.p);
        H.renderer.shadowMap.needsUpdate = true;
      }
      return ['A fresh tool waits for both checks.', 'The Examiner proves a clean run. The Sheriff’s half is still open.',
        'The Sheriff checks for secrets and private data. Both halves meet. Ready to publish.'][stage];
    },
    step(dt) {
      if (angles.every((v, i) => v === target(i))) return;
      angles.forEach((v, i) => {
        const goal = target(i);
        angles[i] = Math.abs(v - goal) < 0.005 ? goal : H.THREE.MathUtils.damp(v, goal, 9, dt);
      });
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
  };
}
