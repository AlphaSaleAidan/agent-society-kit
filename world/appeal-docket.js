import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

function letter(g, words, x, y, size, width) {
  g.save();
  g.translate(x, y);
  g.scale(0.01, -0.01);
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  g.fillText(words, 0, 0, width * 100);
  g.restore();
}

export function addAppealDocket(H, C, guilds, seat, counter) {
  const blue = guilds.sheriff.color, red = guilds.grader.color;
  const binding = mix(blue, C.ink, 0.57);
  const stock = { paper: H.paper, thickness: 0.055, edgeWidth: 0.032, pxPerUnit: 108 };
  const mount = new H.THREE.Group();
  mount.name = 'Exhibit A appeal docket';
  mount.position.set(0, 2.62, -0.08);
  counter.add(mount);

  for (const side of [-1, 1]) {
    const ear = makeCard([[-0.26,0],[0.26,0],[0.19,1.96],[0.26,2.28],
      [0.16,2.53],[-0.12,2.56],[-0.26,2.36],[-0.18,2.03]], {
      ...stock, seed: 16400 + side, paint(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -0.12, 0.21, 0.24, 1.88, 0.08), blue);
        P.layer(g => D.ell(g, 0, 2.29, 0.155, 0.155), C.gold);
        P.layer(g => D.ell(g, 0, 2.29, 0.067, 0.067), binding);
      },
    });
    ear.position.x = side * 1.99;
    mount.add(ear);
  }

  // Two narrow tabs turn in the ears. Only the tabs reach beyond the clear span.
  const edge = [[-2.04,-0.07],[-1.73,-0.07],[-1.73,-0.76],[-1.54,-0.95],
    [1.54,-0.95],[1.73,-0.76],[1.73,-0.07],[2.04,-0.07],[2.04,0.07],
    [1.73,0.07],[1.73,0.76],[1.54,0.95],[-1.54,0.95],[-1.73,0.76],
    [-1.73,0.07],[-2.04,0.07]];
  const face = makeCard(edge, { ...stock, seed: 16405, folds: [], backRes: 1,
    paint(P) {
      P.fill(blue);
      P.layer(g => D.rect(g, -1.61, -0.82, 3.22, 1.64, 0.14), C.gold);
      P.layer(g => D.rect(g, -1.53, -0.74, 3.06, 1.48, 0.10), C.path);
      P.layer(g => letter(g, 'EXHIBIT A', 0, 0.47, 26, 2.5), binding);
      P.layer(g => letter(g, '“It says passed.”', 0, 0.02, 39, 2.92), C.ink);
      P.layer(g => letter(g, 'Turn for the log', 0, -0.49, 27, 2.52), binding);
    },
    // The reverse is read after an end-over-end turn.
    back(P) {
      P.fill(red);
      P.layer(g => D.rect(g, -1.60, -0.81, 3.20, 1.62, 0.13), C.path);
      P.layer(g => {
        g.rotate(Math.PI);
        letter(g, 'RUN LOG', 0, 0.51, 26, 2.4);
        letter(g, '0 runs', 0, 0.03, 54, 2.56);
      }, binding);
      P.layer(g => D.rect(g, -1.31, 0.32, 2.62, 0.41, 0.08), binding);
      P.layer(g => { g.rotate(Math.PI); letter(g, 'Charge upheld', 0, -0.53, 28, 2.44); }, C.path);
    },
  });
  face.name = 'Turning appeal slip';
  face.position.set(0, 2.29, 0.06);
  mount.add(face);

  const spring = new FlapSpring({ size: 0.32 });
  function pose(p) {
    face.rotation.x = -(0.29 + Math.PI * spring.p) * H.THREE.MathUtils.smoothstep(p, 0.5, 0.98);
  }
  const figure = seat.pivot.children[0], follow = figure.userData.follow;
  figure.userData.follow = p => { follow(p); pose(p); };
  pose(seat.p);
  function refresh() { pose(seat.p); H.renderer.shadowMap.needsUpdate = true; }
  return {
    mount,
    flip(reduced) {
      const next = 1 - spring.target;
      if (reduced) spring.reset(next); else spring.set(next);
      refresh();
      return next ? 'Exhibit A · The log shows zero test runs. The Judge upholds the Sheriff’s practice charge.'
        : 'Exhibit A · The appeal points to a slip marked “Passed.” Turn it to read the run log.';
    },
    step(dt) { if (!spring.atRest) { spring.step(dt); refresh(); } },
    reset() { spring.reset(0); refresh(); },
  };
}
