import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { FlapSpring } from 'papercraft/lib/paper-motion.js';

const examples = [
  { model: 'Vision model', method: 'Compare frames', task: 'To check a filmed cut, compare the frames on either side.' },
  { model: 'Code model', method: 'Run a test', task: 'To check a parser, run it against a saved input and compare the result.' },
];

function type(g, words, y, size) {
  g.save();
  g.translate(0, y);
  g.scale(0.01, -0.01);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold ' + size + 'px Georgia, serif';
  g.fillText(words, 0, 0);
  g.restore();
}

export function addPairingWheel(H, C, guilds, seat) {
  const brass = guilds.leader.color, red = guilds.grader.color;
  const binding = mix(guilds.sheriff.color, C.ink, 0.35);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.045, edgeWidth: 0.027, pxPerUnit: 92 };
  const cabinet = boxFold({ ...stock, print: stock, w: 3.65, d: 1.85, wallH: 1.22, roofH: 0.46,
    overhang: 0.09, seed: 9970, paints: {
      front(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -1.68, 0.17, 3.36, 0.90, 0.18), brass);
        P.layer(g => D.rect(g, -1.57, 0.25, 3.14, 0.73, 0.14), C.wall);
        P.layer(g => type(g, 'Specialist', 0.61, 48), binding);
      },
      gable(P) {
        const x = P.box.x0 + P.box.w / 2;
        P.fill(red);
        P.layer(g => D.poly(g, [[x-0.63,0.69],[x,0.21],[x+0.63,0.69],[x,1.17]]), brass);
        P.layer(g => D.ell(g, x, 0.69, 0.22, 0.22), binding);
      },
      roof(P) {
        P.fill(binding);
        P.layer(g => D.rect(g, -1.81, 0.04, 3.62, 0.93, 0.11), brass);
        P.layer(g => {
          for (let n = -5; n <= 5; n++) g.fillRect(n * 0.30 - 0.04, 0.08, 0.08, n % 2 ? 0.18 : 0.33);
        }, binding);
      },
    },
  });
  cabinet.name = 'Specialist’s pairing cabinet';
  cabinet.position.set(2.90, 0, 0.30);
  seat.group.rotation.y = 0;
  seat.pivot.add(cabinet);

  const radius = 1.56, axleY = 1.55;
  const rim = Array.from({ length: 80 }, (_, i) => {
    const angle = i * Math.PI / 40, r = i % 4 < 2 ? radius : radius - 0.085;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });
  const wheel = makeCard(rim, { ...stock, folds: [], seed: 9981, paint(P) {
    P.fill(brass);
    P.layer(g => D.ell(g, 0, 0, 1.42, 1.42), binding);
    for (const [i, example] of examples.entries()) {
      P.layer(g => {
        g.save();
        g.rotate(i * Math.PI);
        D.rect(g, -1.13, 0.16, 2.26, 0.94, 0.14);
        g.restore();
      }, C.path);
      P.layer(g => {
        g.save();
        g.rotate(i * Math.PI);
        type(g, example.model, 0.88, 30);
        type(g, example.method, 0.41, 29);
        g.restore();
      }, binding);
    }
  } });
  wheel.name = 'Model and method wheel';
  wheel.position.set(0, axleY, 0);
  const mount = cabinet.userData.ridge;
  mount.add(wheel);

  const windowCut = (y, half) => [[-half,y], [half,y], [half,y+0.36], [-half,y+0.36]];
  const face = makeCard([[-0.95,0],[0.95,0],[0.86,0.36],[1.24,0.78],[1.44,1.24],
    [1.44,1.95],[1.28,2.35],[1.03,2.67],[0.62,2.94],[0,3.04],
    [-0.62,2.94],[-1.03,2.67],[-1.28,2.35],[-1.44,1.95],[-1.44,1.24],[-1.24,0.78],[-0.86,0.36]], {
    ...stock, seed: 9982, holes: [windowCut(axleY+0.70, 0.95), windowCut(axleY+0.23, 1.13)],
    paint(P) {
      P.fill(binding);
      P.layer(g => {
        D.rect(g, -1.02, axleY+0.64, 2.04, 0.48, 0.10);
        D.rect(g, -1.20, axleY+0.17, 2.40, 0.48, 0.10);
        D.ell(g, 0, axleY-0.05, 0.17, 0.17);
      }, brass);
      P.layer(g => D.ell(g, -0.03, axleY-0.02, 0.07, 0.07), C.path);
      P.layer(g => D.poly(g, [[-1.08,1.20],[1.08,1.20],[0.85,0.92],[1.01,0.65],[-1.01,0.65],[-0.85,0.92]]), red);
      P.layer(g => type(g, 'Turn to pair', 0.93, 30), C.path);
    },
  });
  face.name = 'Twin reading windows';
  face.position.z = 0.095;
  mount.add(face);
  const turn = new FlapSpring({ size: 0.48 });
  function pose() {
    wheel.rotation.z = Math.PI * turn.p;
    H.renderer.shadowMap.needsUpdate = true;
  }
  seat.pivot.children[0].userData.follow = cabinet.userData.follow;
  cabinet.userData.follow(seat.p);
  return {
    flip(reduced) {
      const next = 1 - turn.target;
      if (reduced) turn.reset(next);
      else turn.set(next);
      pose();
      const example = examples[next];
      return 'Practice pairing · ' + example.model + '. ' + example.task;
    },
    step(dt) { if (!turn.atRest) { turn.step(dt); pose(); } },
    reset() { turn.reset(0); pose(); },
  };
}
