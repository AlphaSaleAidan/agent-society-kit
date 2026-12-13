import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

export function addReceiptCarbon(H, C, guilds, seat, counter) {
  const carbon = mix(guilds.crafts.color, C.ink, 0.55);
  const stamp = guilds.studio.color;
  function type(g, words, y, size) {
    g.save();
    g.translate(0, y);
    g.scale(0.01, -0.01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.fillText(words, 0, 0, 180);
    g.restore();
  }

  // The rear crease and the three punched windows register with A17 on the abacus lid.
  const holes = [0, 1, 2].map(i => {
    const x = -0.73 + 0.50 * i;
    return [[x - 0.07,0.30],[x + 0.25,0.30],[x + 0.25,1.01],[x - 0.07,1.01]];
  });
  const height = 2.24;
  const leaf = makeCard([[-0.48,0],[0.48,0],[0.63,0.18],[1.08,0.18],[1.08,1.95],
    [0.79,height],[-1.08,height],[-1.08,0.18],[-0.63,0.18]], {
    ...H.cardOpts(seat.x, seat.z), thickness: 0.035, edgeWidth: 0.023,
    pxPerUnit: 96, backRes: 1, seed: 13820, folds: ['top'], holes,
    paint(P) {
      P.fill(carbon);
      P.layer(g => D.rect(g,-0.98,1.11,1.96,0.92,0.09), C.wall);
      P.layer(g => type(g,'A17',1.45,62), carbon);
      P.layer(g => type(g,'LIFT COPY',1.85,24), carbon);
      P.layer(g => D.rect(g,-0.91,0.23,1.69,0.86,0.10), stamp);
      P.layer(g => D.rect(g,-0.39,0.06,0.78,0.13,0.05), C.gold);
    },
    back(P) {
      P.fill(C.wall);
      P.layer(g => D.rect(g,-0.98,1.13,1.96,0.94,0.12), carbon);
      P.layer(g => {
        // The reverse is read with the free edge uppermost.
        g.save();
        g.translate(0,1.59);
        g.rotate(Math.PI);
        type(g,'A17',0.13,48);
        type(g,'SAME RECEIPT',-0.25,20);
        g.restore();
      }, C.path);
      P.layer(g => D.rect(g,-0.77,0.23,1.69,0.85,0.10), stamp);
      P.layer(g => D.rect(g,-0.39,0.06,0.78,0.13,0.05), C.gold);
    },
  });
  leaf.name = 'A17 punched carbon copy';
  leaf.position.y = -height;
  const crease = new H.THREE.Group();
  crease.position.set(-1.32, 0.045, 1.45 - 2.22);
  crease.add(leaf);
  counter.userData.top.add(crease);

  const spring = new FlapSpring({ size: 0.29 });
  function pose(p) {
    crease.rotation.x = -Math.PI / 2 - 1.35 * spring.p * H.THREE.MathUtils.smoothstep(p, 0.80, 1);
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(p); };
  pose(seat.p);
  function refresh() {
    pose(seat.p);
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    leaf,
    flip(reduced) {
      const open = 1 - spring.target;
      if (reduced) spring.reset(open);
      else spring.set(open);
      refresh();
      return open ? 'Both slips say A17. Count its three marks once. B04 adds two, so the total stays five.'
        : 'Three marks show through the copy. Lift its gold tab to find their source.';
    },
    step(dt) {
      if (spring.atRest) return;
      spring.step(dt);
      refresh();
    },
    reset() { spring.reset(0); refresh(); },
  };
}
