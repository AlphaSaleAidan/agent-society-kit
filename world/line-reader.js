import { draw2 as D, mix, shape } from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';

export function addLineReader(H, C, blue, seat) {
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.048, edgeWidth: 0.032, pxPerUnit: 80 };
  const ink = mix(blue, C.ink, 0.72);
  const words = ['oak', 'ash', 'elm'];
  function type(P, word, x, y, size, color, angle = 0) {
    P.layer(g => {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.scale(0.01, -0.01);
      g.font = 'bold ' + size + 'px monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(word, 0, 0);
      g.restore();
    }, color);
  }
  function binding(P) {
    P.fill(blue);
    P.layer(g => g.fillRect(0, 0.10, P.box.w, 0.22), ink);
    P.layer(g => g.fillRect(0, 1.35, P.box.w, 0.10), C.gold);
  }

  const body = prismFold([[0,0], [5,0], [5,-2.5], [0,-2.5]], {
    ...stock, seed: 4410, print: stock, h: 1.53, paints: {
      wall: [P => {
        binding(P);
        P.layer(g => D.rect(g, 0.42, 0.34, 4.16, 0.86, 0.13), C.wall);
        type(P, '$ wc -l', 2.5, 0.77, 69, ink);
      }, binding, binding, binding],
      roof(P) {
        P.fill(blue);
        P.layer(g => D.rect(g, -2.38, 0.66, 2.46, 1.38, 0.14), C.wall);
        P.layer(g => D.rect(g, -2.29, 1.23, 2.28, 0.40, 0.11), ink);
        P.layer(g => D.poly(g, [[-1.48,0.77],[-0.82,0.77],[-1.15,1.09]]), C.gold);
        P.layer(g => D.rect(g, 0.25, 0.22, 2.03, 0.69, 0.08), ink);
        type(P, 'LINES', 1.26, 0.57, 43, C.wall);
      },
    },
  });
  body.name = 'CLI Guild line reader';
  body.position.x = 3.32;
  seat.group.rotation.y = -0.12;
  seat.pivot.add(body);

  const top = body.userData.top;
  const bandHeight = 1.09;
  const perforations = [-0.88, 0.88].flatMap(x => [0.27, 0.78].map(y =>
    [[x-0.09,y-0.10],[x+0.09,y-0.10],[x+0.09,y+0.10],[x-0.09,y+0.10]]));
  const tape = [];
  for (let i = 0; i < words.length; i++) {
    const last = i === words.length - 1;
    const band = makeCard(last
      ? [[-1.07,0],[1.07,0],[1.07,0.90],[0.88,bandHeight],[-1.07,bandHeight]]
      : shape.rect(2.14, bandHeight), {
      ...stock, holes: perforations, folds: last ? ['bottom'] : ['bottom','top'], seed: 4420 + i,
      paint(P) {
        P.fill(i === 1 ? C.wall : C.path);
        P.layer(g => {
          for (const x of [-1.04, 0.74]) g.fillRect(x, 0, 0.30, bandHeight);
        }, C.gold);
        P.layer(g => g.fillRect(-0.62, 0.14, 1.24, 0.07), C.stone);
        type(P, words[words.length - 1 - i], 0, 0.57, 58, ink);
      },
    });
    if (i) {
      tape[i - 1].add(band);
      band.position.y = bandHeight;
    } else {
      top.add(band);
      band.position.set(-1.15, 0.02, -0.18);
    }
    tape.push(band);
  }

  const dial = new H.THREE.Group();
  top.add(dial);
  dial.position.set(1.25, 0.035, -0.1);
  const wheel = makeCard(Array.from({ length: 32 }, (_, i) => {
    const a = i * Math.PI / 16;
    return [0.98 * Math.cos(a), 0.98 * Math.sin(a)];
  }), { ...stock, folds: [], seed: 4424, paint(P) {
    P.fill(C.gold);
    P.layer(g => D.ell(g, 0, 0, 0.88, 0.88), C.path);
    type(P, '?', 0, 0.48, 66, ink);
    type(P, String(words.length), 0, -0.48, 66, ink, Math.PI);
  } });
  wheel.position.y = 1.03;
  dial.add(wheel);
  const sleeve = makeCard([[-1.07,0],[1.07,0],[1.07,1.90],[0.76,2.18],
    [-0.76,2.18],[-1.07,1.90]], { ...stock, seed: 4425,
    holes: [[[-0.52,1.17],[0.52,1.17],[0.52,1.86],[-0.52,1.86]]],
    paint(P) {
      P.fill(ink);
      P.layer(g => D.rect(g, -0.73, 1.05, 1.46, 0.93, 0.11), C.gold);
      P.layer(g => D.rect(g, -0.87, 0.16, 1.74, 0.61, 0.11), blue);
      type(P, 'RUN', 0, 0.46, 46, C.path);
      P.layer(g => D.ell(g, 0, 0.96, 0.10, 0.10), C.wall);
    },
  });
  sleeve.position.z = 0.075;
  dial.add(sleeve);

  let target = 0, turn = 0;
  function follow(p) {
    body.userData.follow(p);
    const open = H.THREE.MathUtils.smoothstep(p, 0.42, 0.98);
    tape[0].rotation.x = -Math.PI / 2 + open * 1.24;
    tape[1].rotation.x = open * 0.51;
    tape[2].rotation.x = -open * 0.76;
    dial.rotation.x = -Math.PI / 2 + open * 1.17;
  }
  seat.pivot.children[0].userData.follow = follow;
  follow(seat.p);

  function setTurn(value) {
    turn = value;
    wheel.rotation.z = Math.PI * turn;
    H.renderer.shadowMap.needsUpdate = true;
  }
  return {
    flip(reduced) {
      target = 1 - target;
      if (reduced) setTurn(target);
      return target ? 'wc -l counts three line endings on the tape.' : 'How many lines? Tap the reader to run wc -l.';
    },
    step(dt) {
      if (turn === target) return;
      const next = H.THREE.MathUtils.damp(turn, target, 9, dt);
      setTurn(Math.abs(target - next) < 0.002 ? target : next);
    },
  };
}
