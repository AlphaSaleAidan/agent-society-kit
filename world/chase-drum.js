import { draw2 as D, mix } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

export function addChaseDrum(H, C, green, seat) {
  const booth = seat.pivot.getObjectByName('Park and chase timer booth');
  const stock = { ...H.cardOpts(seat.x, seat.z), thickness: 0.035, edgeWidth: 0.024, pxPerUnit: 105 };
  const binding = mix(green, C.ink, 0.62);
  const drum = new H.THREE.Group();
  drum.name = 'Third-party reply drum';
  drum.position.set(0, 1.12, 0.58);
  booth.add(drum);

  const bearing = makeCard([[-0.73,-0.42],[-0.46,-0.42],[0.12,-0.26],[0.25,-0.12],
    [0.25,0.13],[0.10,0.29],[-0.73,0.43]], { ...stock, seed: 9120, back: 'mirror', folds: ['left'],
    paint(P) {
      P.fill(binding);
      P.layer(g => D.poly(g, [[-0.69,-0.30],[0.03,-0.15],[0.12,0.12],[-0.69,0.31]]), green);
      P.layer(g => D.ell(g, 0, 0, 0.16, 0.16), C.gold);
      P.layer(g => D.ell(g, 0, 0, 0.066, 0.066), C.ink);
    },
  });
  const brackets = [-1, 1].map(side => {
    const score = new H.THREE.Group();
    score.position.set(side * 1.64, drum.position.y, 0.05);
    const cheek = side === -1 ? bearing : bearing.clone();
    cheek.position.x = 0.53;
    score.add(cheek);
    booth.add(score);
    return score;
  });

  // Three scored panels make an equilateral sleeve. Each reading faces slightly up toward the town camera.
  const pitch = 2 * Math.PI / 3, tilt = -0.56, radius = 0.29;
  const half = Math.sqrt(3) * radius;
  const faces = [
    ['NO BOARD', C.stone, C.timber],
    ['ALL CLEAR', C.path, green],
    ['AWAIT REPLY', C.gold, binding],
  ];
  const panels = faces.map(([label, paper, band], i) => {
    const face = makeCard([[-1.62,-half],[1.62,-half],[1.62,half],[-1.62,half]], {
      ...stock, seed: 9121 + i, folds: ['bottom', 'top'], paint(P) {
        P.fill(band);
        P.layer(g => D.poly(g, [[-1.53,-0.39],[1.37,-0.39],[1.53,-0.23],[1.53,0.39],
          [-1.37,0.39],[-1.53,0.23]]), paper);
        P.draw(g => {
          g.save();
          g.scale(0.01, -0.01);
          g.fillStyle = C.ink;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = 'bold 39px Georgia, serif';
          g.fillText(label, 0, 0, 263);
          g.restore();
        });
      },
    });
    face.name = label;
    drum.add(face);
    return face;
  });

  let angle = tilt, target = tilt, orders = null, lastRead = null;
  const figure = seat.pivot.children[0], followClock = figure.userData.follow;
  function pose(p) {
    const open = H.THREE.MathUtils.smoothstep(p, 0.35, 0.96);
    brackets.forEach((bracket, i) => {
      bracket.rotation.y = -Math.PI / 2 + (i ? -1 : 1) * Math.PI / 2 * (1 - open);
    });
    drum.position.z = 0.13 + 0.45 * open;
    drum.rotation.x = open === 1 ? angle : Math.atan2(Math.sin(angle), Math.cos(angle)) * open;
    panels[0].position.z = radius * open;
    for (const i of [1, 2]) {
      const sign = i === 1 ? 1 : -1;
      const a = sign * (Math.PI - open * (Math.PI - pitch));
      const panel = panels[i];
      panel.rotation.x = a;
      panel.position.y = -sign * half * (1 + Math.cos(a));
      panel.position.z = radius * open - sign * half * Math.sin(a) - i * stock.thickness * (1 - open);
    }
  }
  figure.userData.follow = p => { followClock(p); pose(p); };
  figure.userData.follow(seat.p);
  return {
    update(board, reduced) {
      const live = board?.source === 'live' && Array.isArray(board.events);
      const waiting = new Set();
      if (live) for (const e of board.events) {
        if (e?.type !== 'order.state' || !e.order || !e.to) continue;
        if (e.to === 'waiting-3p') waiting.add(e.order);
        else waiting.delete(e.order);
      }
      const instant = reduced || orders === null || !live;
      orders = live ? [...waiting] : null;
      if (!waiting.has(lastRead)) lastRead = null;
      const face = live ? (waiting.size ? 2 : 1) : 0;
      const delta = tilt - face * pitch - angle;
      target = angle + Math.atan2(Math.sin(delta), Math.cos(delta));
      if (instant && Math.abs(angle - target) > 1e-8) {
        angle = target;
        pose(seat.p);
        H.renderer.shadowMap.needsUpdate = true;
      }
    },
    step(dt) {
      if (Math.abs(angle - target) < 1e-8) return;
      angle = Math.abs(angle - target) < 0.002 ? target : H.THREE.MathUtils.damp(angle, target, 12, dt);
      pose(seat.p);
      H.renderer.shadowMap.needsUpdate = true;
    },
    read() {
      if (!orders) return 'The chase clock is waiting for the live board.';
      if (!orders.length) return 'No orders on the recent board await a third-party reply.';
      const i = (orders.indexOf(lastRead) + 1) % orders.length;
      lastRead = orders[i];
      const page = orders.length > 1 ? ' (' + (i + 1) + ' of ' + orders.length + '). Tap for the next order.' : '.';
      return 'Awaiting a third-party reply for ' + lastRead + page + ' The timer keeps watch while other work goes on.';
    },
  };
}
