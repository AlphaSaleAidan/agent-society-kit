import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addAskTypewriter(H, C, guilds, seat) {
  const brass = guilds.leader.color, ribbon = guilds.grader.color;
  const enamel = mix(guilds.sheriff.color, C.ink, 0.28);
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.055, pxPerUnit: 58 };
  function imprint(P, words, x, y, size, ink) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px monospace';
      g.textAlign = 'center';
      g.fillText(words, 0, 0);
      g.restore();
    }, ink);
  }
  function caseEdge(P) {
    P.fill(enamel);
    P.layer(g => g.fillRect(0, 0.06, P.box.w, 0.18), C.ink);
    P.layer(g => g.fillRect(0, 0.94, P.box.w, 0.13), brass);
  }
  const footprint = [[-2, 0], [2, 0], [2.45, -0.45], [2.45, -3.17],
    [-2.45, -3.17], [-2.45, -0.45]];
  const machine = prismFold(footprint, {
    ...stock, print: stock, h: 1.14, seed: 2661,
    paints: {
      wall: [P => {
        caseEdge(P);
        P.layer(g => D.rect(g, 0.86, 0.32, 2.28, 0.53, 0.16), brass);
        imprint(P, 'OWNER', 2, 0.41, 44, C.ink);
      }, ...Array(5).fill(caseEdge)],
      roof(P) {
        P.fill(enamel);
        P.layer(g => D.rect(g, -2.14, 0.19, 4.28, 1.69, 0.22), C.ink);
        const rows = ['ZXCVBNM', 'ASDFGHJK', 'QWERTYU'];
        const keyX = (row, i) => (i - (rows[row].length - 1) / 2) * 0.49;
        const keyY = row => 0.75 + row * 0.43;
        P.layer(g => {
          rows.forEach((keys, row) => {
            for (let i = 0; i < keys.length; i++) D.ell(g, keyX(row, i), keyY(row), 0.185, 0.159);
          });
          D.rect(g, -1.06, 0.32, 2.12, 0.19, 0.09);
        }, C.wall);
        P.layer(g => {
          g.save();
          g.scale(0.01, -0.01);
          g.textAlign = 'center';
          g.font = 'bold 22px monospace';
          rows.forEach((keys, row) => {
            for (let i = 0; i < keys.length; i++) g.fillText(keys[i], 100 * keyX(row, i), -100 * keyY(row) + 8);
          });
          g.restore();
        }, C.ink);
        P.layer(g => {
          for (const x of [-1.57, 1.57]) D.ell(g, x, 2.48, 0.49, 0.48);
        }, C.ink);
        P.layer(g => D.poly(g, [[-1.58, 2.60], [0, 2.18], [1.58, 2.60],
          [1.58, 2.40], [0, 1.97], [-1.58, 2.40]]), ribbon);
        P.layer(g => {
          for (const x of [-1.57, 1.57]) D.ell(g, x, 2.48, 0.16, 0.16);
        }, brass);
      },
    },
  });
  machine.name = 'Owner’s typewriter';
  machine.position.x = 3.65;
  seat.group.rotation.y = 0;
  seat.pivot.add(machine);

  // The return lever and both roller knobs share the carriage card's bottom crease.
  const carriage = makeCard([[-2.04, 0], [2.04, 0], [2.04, 0.29], [2.40, 0.29],
    [2.40, 0.66], [2.04, 0.66], [2.04, 0.81], [-1.91, 0.81], [-2.31, 1.03],
    [-2.33, 1.37], [-2.67, 1.37], [-2.67, 0.92], [-2.23, 0.63],
    [-2.41, 0.63], [-2.41, 0.29], [-2.04, 0.29]], {
    ...stock, back: 'mirror', seed: 2761, paint(P) {
      P.fill(brass);
      P.layer(g => D.rect(g, -2.07, 0.07, 4.14, 0.67, 0.13), C.ink);
      P.layer(g => g.fillRect(-1.89, 0.20, 3.78, 0.13), ribbon);
      P.layer(g => {
        for (const x of [-1.50, 1.35]) g.fillRect(x, 0.18, 0.15, 0.51);
      }, C.wall);
    },
  });
  const top = machine.userData.top;
  carriage.position.set(0, 0.025, -1.57);
  top.add(carriage);
  const letter = makeCard([[-1.57, 0], [1.57, 0], [1.57, 2.33], [1.13, 2.77],
    [-1.57, 2.77]], {
    ...stock, seed: 2763, paint(P) {
      P.fill(C.wall);
      P.layer(g => g.fillRect(-1.38, 0.21, 0.10, 2.35), ribbon);
      P.layer(g => D.poly(g, [[1.13, 2.77], [1.57, 2.33], [1.13, 2.33]]), brass);
      imprint(P, 'To Intake', -0.05, 1.87, 39, C.ink);
      P.layer(g => {
        g.fillRect(-1.08, 1.47, 2.14, 0.12);
        g.fillRect(-1.08, 1.16, 1.34, 0.12);
      }, C.timber);
    },
  });
  letter.position.set(0, 0.15, -0.14);
  carriage.add(letter);
  const follow = p => {
    machine.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.58, 0.99);
    carriage.rotation.x = (1 - open) * Math.PI / 2;
    letter.rotation.x = -0.20 * open;
  };
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);
}
