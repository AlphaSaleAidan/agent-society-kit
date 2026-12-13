import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function lettering(P, text, x, y, size, ink) {
  P.draw(g => {
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = 'bold ' + size + 'px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = ink;
    g.fillText(text, 0, 0, 141);
  });
}

export function addBellWitness(H, C, red, seat, ticket) {
  const binding = mix(red, C.ink, 0.66);
  const flap = makeCard([[-0.76,0.18],[-0.57,0],[0.92,0],[0.92,1.42],[-0.57,1.42],
    [-0.76,1.22],[-0.76,1.01],[-0.92,0.90],[-0.92,0.53],[-0.76,0.42]], {
    ...H.cardOpts(seat.x, seat.z), thickness: 0.035, edgeWidth: 0.025,
    folds: ['right'], pxPerUnit: 112, backRes: 1, seed: 13980,
    paint(P) {
      P.fill(binding);
      P.layer(g => D.rect(g,-0.66,0.10,1.44,1.22,0.15), red);
      P.layer(g => {
        D.poly(g,[[-0.29,0.76],[-0.17,0.91],[-0.12,1.13],[-0.03,1.22],
          [0.11,1.22],[0.21,1.13],[0.26,0.91],[0.38,0.76]]);
        D.ell(g,0.04,0.71,0.10,0.09);
        D.rect(g,-0.91,0.59,0.21,0.26,0.04);
      }, C.gold);
      lettering(P,'Lift',0.04,0.37,42,C.path);
    },
    back(P) {
      P.fill(C.wall);
      P.layer(g => D.rect(g,-0.82,0.90,1.44,0.43,0.06), binding);
      lettering(P,'Pull 3',-0.10,1.11,34,C.path);
      lettering(P,'Bell due',-0.09,0.68,31,C.ink);
      lettering(P,'Silent',-0.09,0.30,35,binding);
      P.layer(g => D.ell(g,0.79,0.72,0.08,0.08), C.gold);
    },
  });
  flap.name = 'Third-pull witness statement';
  const crease = new H.THREE.Group();
  crease.position.set(2.24,0.45,0.061);
  flap.position.x = -0.92;
  crease.add(flap);
  ticket.add(crease);

  const turn = new FlapSpring({ size: 0.24 });
  function pose() {
    const rise = H.THREE.MathUtils.smoothstep(seat.p, 0.60, 0.96);
    const angle = Math.min(Math.PI, Math.max(0, turn.p) * 2.80) * rise;
    if (crease.rotation.y === angle) return;
    crease.rotation.y = angle;
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    ticket,
    read(reduced) {
      const open = 1 - turn.target;
      if (reduced) turn.reset(open);
      else turn.set(open);
      pose();
      return open ? 'Run 07 · The third pull should ring the bell. The witness hears silence. Only two tests pass.'
        : 'Run 07 · The claim says “All pass.” Lift the bell tab to read the witness statement.';
    },
    step(dt) {
      if (!turn.atRest) turn.step(dt);
      pose();
    },
    reset() { turn.reset(); pose(); },
  };
}
